"""Un singur loc pentru conexiunea la baza de date.

- Dacă DATABASE_URL e setat (Neon, Supabase, Render Postgres...) folosim PostgreSQL.
- Altfel folosim fișiere SQLite lângă cod, ca până acum (dezvoltare locală, teste).

Restul codului scrie SQL în stilul SQLite (`?`, `lastrowid`); pentru Postgres îl traducem aici."""
import os
import re
import sqlite3

from dotenv import load_dotenv

load_dotenv(os.path.join(os.path.dirname(os.path.abspath(__file__)), ".env"))

DATABASE_URL = os.getenv("DATABASE_URL", "").strip()
if DATABASE_URL.startswith("postgres://"):
    DATABASE_URL = "postgresql://" + DATABASE_URL[len("postgres://"):]
USE_PG = bool(DATABASE_URL)

if USE_PG:
    import psycopg
    from psycopg.rows import dict_row

    IntegrityError = (sqlite3.IntegrityError, psycopg.errors.IntegrityError)
else:
    IntegrityError = sqlite3.IntegrityError

_ready = set()  # schemele deja create în acest proces (Postgres)
SCHEMA_LOCK = 7283  # împiedică două porniri simultane să creeze tabelele în același timp

# tabele cu coloana `id` generată automat: după INSERT cerem id-ul înapoi (echivalentul lui lastrowid)
ID_TABLES = {"users", "messages", "journal_notebooks", "journal_entries", "books", "podcasts", "events"}

_LITERAL = re.compile(r"'(?:[^']|'')*'")


def _code(part, has_params):
    part = re.sub(r"integer\s+primary\s+key\s+autoincrement", "serial primary key", part, flags=re.I)
    part = re.sub(r"\bLIKE\b", "ILIKE", part, flags=re.I)  # în SQLite LIKE nu ține cont de majuscule
    part = re.sub(r'(?<!")\buser\b(?!")', '"user"', part, flags=re.I)  # `user` e cuvânt rezervat în Postgres
    if has_params:
        part = part.replace("%", "%%").replace("?", "%s")
    return part


def translate(sql, has_params=True):
    sql = re.sub(
        r"datetime\('now'\)", "to_char(now() at time zone 'utc', 'YYYY-MM-DD HH24:MI:SS')", sql, flags=re.I
    )
    out, pos = [], 0
    for match in _LITERAL.finditer(sql):  # textele dintre apostrofuri rămân neatinse
        out.append(_code(sql[pos:match.start()], has_params))
        out.append(match.group(0))
        pos = match.end()
    out.append(_code(sql[pos:], has_params))
    sql = "".join(out)
    if re.match(r"\s*insert\s+or\s+ignore\s+into", sql, flags=re.I):
        sql = re.sub(r"insert\s+or\s+ignore", "insert", sql, count=1, flags=re.I).rstrip().rstrip(";")
        sql += " on conflict do nothing"
    return sql


class _Result:
    def __init__(self, cursor, lastrowid=None):
        self._cursor = cursor
        self.lastrowid = lastrowid
        self.rowcount = cursor.rowcount

    def fetchone(self):
        return self._cursor.fetchone() if self._cursor.description else None

    def fetchall(self):
        return self._cursor.fetchall() if self._cursor.description else []

    def __iter__(self):
        return iter(self.fetchall())


class PgConnection:
    """Aceeași interfață ca sqlite3.Connection pentru ce folosim noi."""

    def __init__(self):
        self._conn = psycopg.connect(DATABASE_URL, row_factory=dict_row, prepare_threshold=None, connect_timeout=10)

    def execute(self, sql, params=None):
        sql = translate(sql, params is not None)
        match = re.match(r"\s*insert\s+into\s+(\w+)", sql, flags=re.I)
        returning = bool(match) and match.group(1).lower() in ID_TABLES
        if returning:
            sql = sql.rstrip().rstrip(";") + " returning id"
        cursor = self._conn.execute(sql, params) if params is not None else self._conn.execute(sql)
        lastrowid = cursor.fetchone()["id"] if returning else None
        return _Result(cursor, lastrowid)

    def executemany(self, sql, rows):
        cursor = self._conn.cursor()
        cursor.executemany(translate(sql, True), rows)
        return _Result(cursor)

    def executescript(self, script):
        self._conn.execute(translate(script, False))

    def commit(self):
        self._conn.commit()

    def rollback(self):
        self._conn.rollback()

    def close(self):
        self._conn.close()


def open_db(sqlite_file):
    """Conexiune nouă: Postgres dacă există DATABASE_URL, altfel fișierul SQLite dat."""
    if USE_PG:
        return PgConnection()
    connection = sqlite3.connect(sqlite_file, check_same_thread=False)
    connection.row_factory = sqlite3.Row
    return connection


def schema_ready(key):
    return key in _ready


def schema_done(key):
    _ready.add(key)


def schema_lock(connection):
    connection.execute("select pg_advisory_xact_lock(?)", (SCHEMA_LOCK,))
