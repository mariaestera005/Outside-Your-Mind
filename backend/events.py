"""Evenimente și workshopuri: oricine le vede, doar adminul le adaugă, modifică și șterge.
Utilizatorii autentificați se pot înscrie și retrage; lista numelor o vede doar adminul."""
import os
from datetime import datetime, timezone

from fastapi import APIRouter, Depends, HTTPException
from pydantic import BaseModel

from auth import optional_user, require_admin, require_user
from db import USE_PG, open_db, schema_done, schema_lock, schema_ready
from paths import DATA_DIR

DB_FILE = os.path.join(DATA_DIR, "events.db")
FIELDS = ("title", "event_date", "event_time", "location", "description")

SCHEMA = (
    "create table if not exists events ("
    " id integer primary key autoincrement,"
    " title text not null,"
    " event_date text not null,"
    " event_time text not null,"
    " location text not null,"
    " description text not null default '')"
)

# O înscriere = o pereche (eveniment, utilizator); cheia comună oprește înscrierile duble
REGISTRATIONS = (
    "create table if not exists event_registrations ("
    " event_id integer not null,"
    " user_id integer not null,"
    " username text not null,"
    " primary key (event_id, user_id))"
)

# Exemple ipotetice, puse o singură dată când se creează tabelul. Adminul le poate șterge din site.
EXAMPLES = [
    ("[Exemplu] Atelier de pictură relaxantă", "2027-01-16", "11:00", "Cărturești Carusel, Str. Lipscani 55",
     "Pictăm în ritmul nostru, fără să fie nevoie de experiență."),
    ("[Exemplu] Plimbare în grup prin parc", "2027-01-23", "12:00", "Parcul Herăstrău, intrarea Charles de Gaulle",
     "O oră de mers liniștit și povești. Îmbracă-te gros."),
    ("[Exemplu] Club de lectură", "2027-01-28", "18:30", "Biblioteca Metropolitană București, Str. Tache Ionescu 4",
     "Discutăm o carte despre emoții, într-un grup mic."),
    ("[Exemplu] Vizită în serele Grădinii Botanice", "2027-02-06", "10:30", "Grădina Botanică „D. Brândză”, Șos. Cotroceni 32",
     "O dimineață între plante, la cald, cu exerciții scurte de respirație."),
    ("[Exemplu] Seară de jocuri de societate", "2027-02-12", "18:00", "Facultatea de Matematică și Informatică, Str. Academiei 14",
     "Jocuri, ceai și oameni noi. Poți veni și singur(ă)."),
    ("[Exemplu] Workshop de modelaj în lut", "2027-02-20", "14:00", "Muzeul Național al Țăranului Român, Șos. Kiseleff 3",
     "Lucrăm cu mâinile și ne deconectăm de ecrane."),
]

router = APIRouter(prefix="/events")


def _connect():
    connection = open_db(DB_FILE)
    if schema_ready("events"):
        return connection
    if USE_PG:
        schema_lock(connection)
        exists = connection.execute(
            "select 1 from information_schema.tables where table_schema = current_schema() and table_name = ?",
            ("events",),
        ).fetchone()
    else:
        exists = connection.execute("select 1 from sqlite_master where type = 'table' and name = ?", ("events",)).fetchone()
    if not exists:
        connection.execute(SCHEMA)
        for example in EXAMPLES:
            connection.execute(f"insert into events ({', '.join(FIELDS)}) values (?, ?, ?, ?, ?)", example)
    connection.execute(REGISTRATIONS)
    connection.commit()
    if USE_PG:
        schema_done("events")
    return connection


class EventBody(BaseModel):
    title: str = ""
    event_date: str = ""  # AAAA-LL-ZZ
    event_time: str = ""  # OO:MM
    location: str = ""
    description: str = ""


def _clean(body):
    values = {name: getattr(body, name).strip() for name in FIELDS}
    for name in ("title", "event_date", "event_time", "location"):
        if not values[name]:
            raise HTTPException(status_code=400, detail="Titlul, data, ora și locația sunt obligatorii.")
    if len(values["title"]) > 300 or len(values["location"]) > 300 or len(values["description"]) > 2000:
        raise HTTPException(status_code=400, detail="Textul este prea lung.")
    try:
        datetime.strptime(f"{values['event_date']} {values['event_time']}", "%Y-%m-%d %H:%M")
    except ValueError:
        raise HTTPException(status_code=400, detail="Data sau ora nu este validă.")
    return [values[name] for name in FIELDS]


@router.get("")
def list_events(user=Depends(optional_user)):
    connection = _connect()
    try:
        events = [dict(row) for row in connection.execute("select * from events order by event_date, event_time, id").fetchall()]
        registrations = connection.execute("select * from event_registrations order by username").fetchall()
        for event in events:
            rows = [r for r in registrations if r["event_id"] == event["id"]]
            event["participants"] = len(rows)
            event["registered"] = bool(user) and any(r["user_id"] == user["id"] for r in rows)
            if user and user["role"] == "admin":
                event["names"] = [r["username"] for r in rows]
        return events
    finally:
        connection.close()


def _save(body, event_id=None):
    values = _clean(body)
    connection = _connect()
    try:
        if event_id is None:
            event_id = connection.execute(f"insert into events ({', '.join(FIELDS)}) values (?, ?, ?, ?, ?)", values).lastrowid
        elif connection.execute(f"update events set {', '.join(f + ' = ?' for f in FIELDS)} where id = ?", values + [event_id]).rowcount == 0:
            raise HTTPException(status_code=404, detail="Evenimentul nu există.")
        connection.commit()
        return dict(connection.execute("select * from events where id = ?", (event_id,)).fetchone())
    finally:
        connection.close()


@router.post("")
def add_event(body: EventBody, admin=Depends(require_admin)):
    return _save(body)


@router.put("/{event_id}")
def edit_event(event_id: int, body: EventBody, admin=Depends(require_admin)):
    return _save(body, event_id)


@router.delete("/{event_id}")
def remove_event(event_id: int, admin=Depends(require_admin)):
    connection = _connect()
    try:
        if connection.execute("delete from events where id = ?", (event_id,)).rowcount == 0:
            raise HTTPException(status_code=404, detail="Evenimentul nu există.")
        connection.execute("delete from event_registrations where event_id = ?", (event_id,))
        connection.commit()
        return {"ok": True}
    finally:
        connection.close()


@router.post("/{event_id}/register")
def register(event_id: int, user=Depends(require_user)):
    if user["role"] != "user":
        raise HTTPException(status_code=403, detail="Înscrierea este doar pentru conturile de utilizator.")
    connection = _connect()
    try:
        event = connection.execute("select event_date from events where id = ?", (event_id,)).fetchone()
        if event is None:
            raise HTTPException(status_code=404, detail="Evenimentul nu există.")
        if event["event_date"] < datetime.now(timezone.utc).date().isoformat():
            raise HTTPException(status_code=400, detail="Evenimentul a avut deja loc.")
        connection.execute(
            "insert or ignore into event_registrations (event_id, user_id, username) values (?, ?, ?)",
            (event_id, user["id"], user["username"]),
        )
        connection.commit()
        return {"ok": True}
    finally:
        connection.close()


@router.delete("/{event_id}/register")
def unregister(event_id: int, user=Depends(require_user)):
    connection = _connect()
    try:
        connection.execute("delete from event_registrations where event_id = ? and user_id = ?", (event_id, user["id"]))
        connection.commit()
        return {"ok": True}
    finally:
        connection.close()
