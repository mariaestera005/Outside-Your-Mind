# Conturi, parole și sesiuni. Datele stau în users.db (se creează singur).
# Un cont are un nume de utilizator unic (username) și o parolă. Emailul e opțional și folosit DOAR ca să primești
# o notificare când un voluntar îți răspunde (nu se folosește pentru login).
# Parolele NU se salvează niciodată în clar: doar un hash PBKDF2 cu "sare" aleasă la întâmplare pentru fiecare cont.
# La login primești un token (o cheie lungă la întâmplare), pe care site-ul îl trimite la fiecare cerere.
# Pe server se păstrează doar hash-ul tokenului, deci un scurs din users.db nu dă acces în conturi.
import hashlib
import hmac
import os
import re
import secrets
import time
from contextlib import closing

from fastapi import Header, HTTPException

FOLDER = os.path.dirname(os.path.abspath(__file__))
from db import IntegrityError, USE_PG, open_db, schema_done, schema_lock, schema_ready
from paths import DATA_DIR
USERS_FILE = os.path.join(DATA_DIR, "users.db")

ITERATIONS = 200_000
SESSION_SECONDS = 30 * 24 * 3600  # sesiunea ține 30 de zile
EMAIL_RE = re.compile(r"^[^@\s]{1,64}@[^@\s]{1,255}\.[^@\s]{2,}$")
USERNAME_RE = re.compile(r"^[a-z0-9_.-]{3,20}$")  # se verifică pe varianta cu litere mici
ROLES = ("user", "volunteer", "admin")
STAFF_ROLES = ("volunteer", "admin")  # au acces la inbox; adminul poate în plus să editeze cărțile și podcasturile

MAX_FAILS = 5  # greșeli de parolă permise...
FAIL_WINDOW = 15 * 60  # ...în 15 minute, apoi contul se blochează temporar
_fails = {}

USERS_TABLE = (
    "create table {exists} {name} ("
    " id integer primary key autoincrement,"
    " username text not null unique,"  # cu litere mici; e numele cu care intri în cont
    " name text not null,"  # cum apare numele (cu majusculele alese de utilizator)
    " password_hash text not null,"
    " role text not null default 'user' check (role in ('user', 'volunteer', 'admin')),"
    " notify_email text,"  # opțional: aici trimitem notificarea „ai primit un răspuns”
    " created_at text not null default (datetime('now')))"
)

LEGACY_TABLE = (
    "create table if not exists legacy_journal_keys ("
    " old_key text primary key,"
    " username text not null,"
    " applied integer not null default 0)"
)


def migrate_users(connection):
    """Un users.db mai vechi folosea emailul ca nume de cont. Îl rescriem o singură dată: fiecare cont primește un username
    (din numele lui, făcut unic), iar emailul vechi NU mai e păstrat. Parolele, rolurile și sesiunile rămân neschimbate.
    Jurnalul era legat de email, așa că păstrăm o tabelă cu corespondența, pe care journal.py o aplică o singură dată."""
    columns = [row["name"] for row in connection.execute("pragma table_info(users)")]
    if not columns or "username" in columns:
        return
    old = connection.execute("select id, email, name, password_hash, role, created_at from users order by id").fetchall()
    taken, rows, mapping = set(), [], []
    for row in old:
        base = re.sub(r"[^a-z0-9_.-]+", "_", row["name"].lower()).strip("_.-")[:20]
        if len(base) < 3:
            base = (base + "user")[:20]
        username, suffix = base, row["id"]
        while username in taken:
            username = f"{base[:14]}_{suffix}"
            suffix += 1
        taken.add(username)
        rows.append((row["id"], username, row["name"], row["password_hash"], row["role"], row["created_at"]))
        mapping.append((row["email"], username))
    connection.commit()
    previous = connection.isolation_level
    connection.isolation_level = None  # control manual: totul se face într-o singură tranzacție
    try:
        connection.execute("begin")
        connection.execute("drop table if exists users_new")
        connection.execute(USERS_TABLE.format(name="users_new", exists=""))
        connection.executemany(
            "insert into users_new (id, username, name, password_hash, role, created_at) values (?, ?, ?, ?, ?, ?)", rows
        )
        connection.execute(LEGACY_TABLE)
        connection.executemany("insert or replace into legacy_journal_keys (old_key, username) values (?, ?)", mapping)
        connection.execute("drop table users")
        connection.execute("alter table users_new rename to users")
        connection.execute("commit")
    except Exception:
        connection.execute("rollback")
        raise
    finally:
        connection.isolation_level = previous


def _create_tables(connection):
    connection.execute(USERS_TABLE.format(name="users", exists="if not exists"))
    connection.execute(LEGACY_TABLE)
    connection.execute(
        "create table if not exists sessions ("
        " token_hash text primary key,"
        " user_id integer not null references users(id),"
        " expires_at bigint not null)"
    )


def connect():
    connection = open_db(USERS_FILE)
    if USE_PG:  # baza e nouă sau deja în formatul curent: nu există nimic de migrat
        if not schema_ready("auth"):
            schema_lock(connection)
            _create_tables(connection)
            connection.commit()
            schema_done("auth")
        return connection
    connection.execute(USERS_TABLE.format(name="users", exists="if not exists"))
    migrate_users(connection)
    connection.execute(LEGACY_TABLE)
    connection.execute(
        "create table if not exists sessions ("
        " token_hash text primary key,"
        " user_id integer not null references users(id),"
        " expires_at bigint not null)"
    )
    return connection


def pending_journal_keys():
    """Perechi (email vechi, username) pentru care jurnalul trebuie încă mutat pe username."""
    with closing(connect()) as connection:
        return [(r["old_key"], r["username"]) for r in connection.execute(
            "select old_key, username from legacy_journal_keys where applied = 0")]


def mark_journal_keys_applied():
    with closing(connect()) as connection:
        connection.execute("update legacy_journal_keys set applied = 1 where applied = 0")
        connection.commit()


# ---------- Parole ----------
def hash_password(password, salt=None):
    salt = salt or os.urandom(16)
    digest = hashlib.pbkdf2_hmac("sha256", password.encode("utf-8"), salt, ITERATIONS)
    return f"pbkdf2${ITERATIONS}${salt.hex()}${digest.hex()}"


def verify_password(password, stored):
    try:
        _, iterations, salt_hex, digest_hex = stored.split("$")
        digest = hashlib.pbkdf2_hmac("sha256", password.encode("utf-8"), bytes.fromhex(salt_hex), int(iterations))
        return hmac.compare_digest(digest.hex(), digest_hex)
    except Exception:
        return False


def public(row):
    return {"id": row["id"], "name": row["name"], "username": row["username"], "role": row["role"],
            "notify_email": row["notify_email"]}


def clean_email(email):
    """Emailul pentru notificări e opțional: gol = fără notificări. La o adresă invalidă ridică ValueError."""
    email = (email or "").strip().lower()
    if email == "":
        return None
    if not EMAIL_RE.match(email):
        raise ValueError("Adresa de email nu este validă.")
    return email


# ---------- Cont nou ----------
def register_user(username, password, notify_email=None):
    """Creează un cont de utilizator. La date invalide sau username deja folosit ridică ValueError cu mesajul pentru utilizator."""
    name = (username or "").strip()
    key = name.lower()
    if not USERNAME_RE.match(key):
        raise ValueError("Numele de utilizator trebuie să aibă între 3 și 20 de caractere: litere, cifre, _ . sau -")
    if not 8 <= len(password) <= 128:
        raise ValueError("Parola trebuie să aibă între 8 și 128 de caractere.")
    notify_email = clean_email(notify_email)
    with closing(connect()) as connection:
        try:
            cursor = connection.execute(
                "insert into users (username, name, password_hash, notify_email) values (?, ?, ?, ?)",
                (key, name, hash_password(password), notify_email),
            )
        except IntegrityError:
            raise ValueError("Acest nume de utilizator este deja folosit.")
        connection.commit()
        row = connection.execute("select * from users where id = ?", (cursor.lastrowid,)).fetchone()
    return public(row)


# ---------- Autentificare ----------
def check_throttle(key):
    """Blochează temporar încercările repetate de ghicire a parolei."""
    recent = [t for t in _fails.get(key, []) if time.time() - t < FAIL_WINDOW]
    _fails[key] = recent
    if len(recent) >= MAX_FAILS:
        raise HTTPException(status_code=429, detail="Prea multe încercări greșite. Încearcă din nou peste 15 minute.")


def authenticate(username, password):
    """Returnează utilizatorul dacă username-ul și parola sunt corecte, altfel None."""
    key = (username or "").strip().lower()
    check_throttle(key)
    with closing(connect()) as connection:
        row = connection.execute("select * from users where username = ?", (key,)).fetchone()
    if row is None:
        verify_password(password, "pbkdf2$1$00$00")  # același timp de răspuns, ca să nu se afle ce nume există
    if row is None or not verify_password(password, row["password_hash"]):
        _fails.setdefault(key, []).append(time.time())
        return None
    _fails.pop(key, None)
    return public(row)


def _hash_token(token):
    return hashlib.sha256(token.encode("utf-8")).hexdigest()


def create_session(user_id):
    token = secrets.token_urlsafe(32)
    with closing(connect()) as connection:
        connection.execute("delete from sessions where expires_at < ?", (int(time.time()),))
        connection.execute(
            "insert into sessions (token_hash, user_id, expires_at) values (?, ?, ?)",
            (_hash_token(token), user_id, int(time.time()) + SESSION_SECONDS),
        )
        connection.commit()
    return token


def user_from_token(token):
    if not token:
        return None
    with closing(connect()) as connection:
        row = connection.execute(
            "select u.* from sessions s join users u on u.id = s.user_id where s.token_hash = ? and s.expires_at > ?",
            (_hash_token(token), int(time.time())),
        ).fetchone()
    return public(row) if row else None


def delete_session(token):
    with closing(connect()) as connection:
        connection.execute("delete from sessions where token_hash = ?", (_hash_token(token or ""),))
        connection.commit()


def set_role(username, role):
    """Folosit de make_volunteer.py. Returnează False dacă nu există contul."""
    if role not in ROLES:
        raise ValueError("Rol invalid.")
    with closing(connect()) as connection:
        cursor = connection.execute("update users set role = ? where username = ?", (role, (username or "").strip().lower()))
        connection.commit()
        return cursor.rowcount > 0


def create_staff(username, password, role="volunteer"):
    """Folosit de make_volunteer.py: creează un cont și îi dă direct rolul."""
    if role not in STAFF_ROLES:
        raise ValueError("Rolul trebuie să fie 'volunteer' sau 'admin'.")
    user = register_user(username, password)
    set_role(username, role)
    return {**user, "role": role}


def set_notify_email(user_id, email):
    """Schimbă (sau șterge, cu gol) emailul pentru notificări. Returnează valoarea salvată."""
    email = clean_email(email)
    with closing(connect()) as connection:
        connection.execute("update users set notify_email = ? where id = ?", (email, user_id))
        connection.commit()
    return email


def get_notify_email(user_id):
    with closing(connect()) as connection:
        row = connection.execute("select notify_email from users where id = ?", (user_id,)).fetchone()
    return row["notify_email"] if row else None


def names_for(user_ids):
    ids = [i for i in set(user_ids) if i is not None]
    if not ids:
        return {}
    with closing(connect()) as connection:
        rows = connection.execute(
            f"select id, name from users where id in ({','.join('?' * len(ids))})", ids
        ).fetchall()
    return {r["id"]: r["name"] for r in rows}


# ---------- Dependențe pentru rutele FastAPI ----------
def bearer_token(authorization):
    if authorization and authorization.lower().startswith("bearer "):
        return authorization[7:].strip()
    return None


def optional_user(authorization: str | None = Header(default=None)):
    """Utilizatorul logat sau None (pentru rutele deschise)."""
    return user_from_token(bearer_token(authorization))


def require_user(authorization: str | None = Header(default=None)):
    user = user_from_token(bearer_token(authorization))
    if user is None:
        raise HTTPException(status_code=401, detail="Trebuie să fii autentificat(ă).")
    return user


def require_volunteer(authorization: str | None = Header(default=None)):
    """Voluntar sau admin (adminul poate face tot ce face un voluntar)."""
    user = require_user(authorization)
    if user["role"] not in STAFF_ROLES:
        raise HTTPException(status_code=403, detail="Această zonă este doar pentru voluntari.")
    return user


def require_admin(authorization: str | None = Header(default=None)):
    user = require_user(authorization)
    if user["role"] != "admin":
        raise HTTPException(status_code=403, detail="Această acțiune este doar pentru administratori.")
    return user
