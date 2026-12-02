import os
from db import USE_PG, open_db, schema_done, schema_lock, schema_ready

# Căile fișierelor, relative la folderul backend (să meargă de oriunde pornești serverul)
FOLDER = os.path.dirname(os.path.abspath(__file__))
from paths import DATA_DIR
DB_FILE = os.path.join(DATA_DIR, "books.db")
SQL_FILE = os.path.join(FOLDER, "books.sql")


def _seed(db_file, sql_file, table):
    """Creează tabelul și datele inițiale din fișierul .sql, o singură dată."""
    if USE_PG:
        if schema_ready(table):
            return
        connection = open_db(db_file)
        try:
            schema_lock(connection)
            exists = connection.execute(
                "select 1 from information_schema.tables where table_schema = current_schema() and table_name = ?",
                (table,),
            ).fetchone()
            if not exists:
                with open(sql_file, encoding="utf-8") as file:
                    connection.executescript(file.read())
            connection.commit()
        finally:
            connection.close()
        schema_done(table)
        return
    if os.path.exists(db_file):
        return
    connection = open_db(db_file)
    with open(sql_file, encoding="utf-8") as file:
        connection.executescript(file.read())
    connection.close()


def create_database():
    # Dacă tabelul de cărți nu există încă, îl creăm rulând books.sql (tabel + cele 58 de cărți)
    _seed(DB_FILE, SQL_FILE, "books")


def get_all_books():
    create_database()
    connection = open_db(DB_FILE)
    rows = connection.execute("SELECT * FROM books ORDER BY id").fetchall()
    connection.close()
    return [dict(row) for row in rows]


# ---------- Podcasturi ----------
# Bază de date separată (podcasts.db), creată automat din podcasts.sql, ca la cărți
PODCASTS_DB_FILE = os.path.join(DATA_DIR, "podcasts.db")
PODCASTS_SQL_FILE = os.path.join(FOLDER, "podcasts.sql")


def create_podcasts_database():
    _seed(PODCASTS_DB_FILE, PODCASTS_SQL_FILE, "podcasts")


def get_all_podcasts():
    create_podcasts_database()
    connection = open_db(PODCASTS_DB_FILE)
    rows = connection.execute("SELECT * FROM podcasts ORDER BY id").fetchall()
    connection.close()
    return [dict(row) for row in rows]


# ---------- Editare (doar admin) ----------
MAX_FIELD = 300
MAX_DESCRIPTION = 2000

BOOK_FIELDS = ("title", "author", "category", "description")
PODCAST_FIELDS = ("title", "author", "category", "description", "link", "youtube_link", "voxa_link")
LINK_FIELDS = ("link", "youtube_link", "voxa_link")  # linkurile de ascultat; doar http/https
# tabel -> (câmpuri, câmpuri obligatorii). Numele tabelului vine doar din codul nostru, niciodată de la utilizator.
TABLES = {
    "books": (BOOK_FIELDS, BOOK_FIELDS),
    "podcasts": (PODCAST_FIELDS, ("title", "author", "category")),
}


def _connect(table):
    """Cărțile stau în books.db, podcasturile în podcasts.db (creată din podcasts.sql)."""
    if table == "podcasts":
        create_podcasts_database()
        connection = open_db(PODCASTS_DB_FILE)
    else:
        create_database()
        connection = open_db(DB_FILE)
    return connection


def _clean(values, fields, required):
    """Curăță câmpurile (spații, lungime). Ridică ValueError cu mesajul pentru utilizator."""
    clean = {}
    for name in fields:
        raw = str(values.get(name) or "")
        text = raw.strip() if name == "description" else " ".join(raw.split())
        limit = MAX_DESCRIPTION if name == "description" else MAX_FIELD
        if len(text) > limit:
            raise ValueError(f"Câmpul „{name}” poate avea maximum {limit} de caractere.")
        if name in required and not text:
            raise ValueError(f"Câmpul „{name}” este obligatoriu.")
        clean[name] = text
    for name in LINK_FIELDS:
        if clean.get(name) and not clean[name].lower().startswith(("http://", "https://")):
            raise ValueError("Linkurile trebuie să înceapă cu http:// sau https://")
    return clean


def save_item(table, values, item_id=None):
    """Adaugă (item_id=None) sau modifică un element. Returnează elementul salvat sau None dacă id-ul nu există."""
    fields, required = TABLES[table]
    clean = _clean(values, fields, required)
    connection = _connect(table)
    try:
        if item_id is None:
            cursor = connection.execute(
                f"insert into {table} ({', '.join(fields)}) values ({', '.join('?' * len(fields))})",
                [clean[f] for f in fields],
            )
            item_id = cursor.lastrowid
        else:
            cursor = connection.execute(
                f"update {table} set {', '.join(f + ' = ?' for f in fields)} where id = ?",
                [clean[f] for f in fields] + [item_id],
            )
            if cursor.rowcount == 0:
                return None
        connection.commit()
        return dict(connection.execute(f"select * from {table} where id = ?", (item_id,)).fetchone())
    finally:
        connection.close()


def delete_item(table, item_id):
    connection = _connect(table)
    try:
        cursor = connection.execute(f"delete from {table} where id = ?", (item_id,))
        connection.commit()
        return cursor.rowcount > 0
    finally:
        connection.close()
