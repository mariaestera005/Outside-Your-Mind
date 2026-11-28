import os
import sqlite3

# Căile fișierelor, relative la folderul backend (să meargă de oriunde pornești serverul)
FOLDER = os.path.dirname(os.path.abspath(__file__))
DB_FILE = os.path.join(FOLDER, "books.db")
SQL_FILE = os.path.join(FOLDER, "books.sql")


def create_database():
    # Dacă books.db nu există încă, îl creăm rulând books.sql (tabel + cele 58 de cărți)
    if os.path.exists(DB_FILE):
        return
    connection = sqlite3.connect(DB_FILE)
    with open(SQL_FILE, encoding="utf-8") as file:
        connection.executescript(file.read())
    connection.close()


def get_all_books():
    create_database()
    connection = sqlite3.connect(DB_FILE)
    connection.row_factory = sqlite3.Row  # ca să putem transforma fiecare rând în dicționar
    rows = connection.execute("SELECT * FROM books ORDER BY id").fetchall()
    connection.close()
    return [dict(row) for row in rows]


# ---------- Podcasturi ----------
# Bază de date separată (podcasts.db), creată automat din podcasts.sql, ca la cărți
PODCASTS_DB_FILE = os.path.join(FOLDER, "podcasts.db")
PODCASTS_SQL_FILE = os.path.join(FOLDER, "podcasts.sql")


def create_podcasts_database():
    if os.path.exists(PODCASTS_DB_FILE):
        return
    connection = sqlite3.connect(PODCASTS_DB_FILE)
    with open(PODCASTS_SQL_FILE, encoding="utf-8") as file:
        connection.executescript(file.read())
    connection.close()


def get_all_podcasts():
    create_podcasts_database()
    connection = sqlite3.connect(PODCASTS_DB_FILE)
    connection.row_factory = sqlite3.Row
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
        connection = sqlite3.connect(PODCASTS_DB_FILE)
    else:
        create_database()
        connection = sqlite3.connect(DB_FILE)
    connection.row_factory = sqlite3.Row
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
