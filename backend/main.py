import os
# Serverul (backend-ul). Se pornește cu:  python -m uvicorn main:app --reload
import re

from fastapi import BackgroundTasks, Depends, FastAPI, Header, HTTPException
from fastapi.middleware.cors import CORSMiddleware
from pydantic import BaseModel

from auth import (
    STAFF_ROLES, authenticate, bearer_token, create_session, delete_session, get_notify_email, names_for,
    register_user, require_admin, require_user, require_volunteer, set_notify_email,
)
from chat_db import (
    add_message, delete_thread, get_inbox, get_thread_messages, get_thread_owner,
    get_user_threads, mark_read, purge_anonymous, set_title,
)
from database import delete_item, get_all_books, get_all_podcasts, save_item
from events import router as events_router
from journal import router as journal_router
from notifications import notify_reply

app = FastAPI()


@app.on_event("startup")
def bootstrap_admin():
    """Pe hosting gratuit nu ai terminal: dacă ADMIN_USERNAME și ADMIN_PASSWORD sunt setate
    și contul nu există încă, îl creează ca admin."""
    username = os.getenv("ADMIN_USERNAME", "").strip()
    password = os.getenv("ADMIN_PASSWORD", "")
    if not username or not password:
        return
    try:
        from auth import create_staff
        create_staff(username, password, "admin")
    except Exception:
        pass  # există deja sau date invalide

# Site-ul React rulează pe portul 5173, iar serverul pe 8000.
# Fără linia asta, browserul ar bloca cererile dintre ele.
app.add_middleware(
    CORSMiddleware,
    allow_origins=["http://localhost:5173", "http://127.0.0.1:5173"]
    + [o.strip() for o in os.getenv("CORS_ORIGINS", "").split(",") if o.strip()],
    allow_methods=["*"],
    allow_headers=["*"],
)

# Jurnalul (caiete + pagini personalizabile) trăiește în journal.py
app.include_router(journal_router)
app.include_router(events_router)

MAX_LENGTH = 2000
MAX_SUBJECT = 80
ANONYMOUS_HOURS = 24  # conversațiile utilizatorilor neautentificați se șterg după atâtea ore fără activitate


class NewMessage(BaseModel):
    thread_id: str
    text: str
    subject: str | None = None  # obligatoriu la primul mesaj dintr-o conversație; scris de utilizator


class ResourceBody(BaseModel):
    """Carte sau podcast. Câmpurile în plus (id etc.) sunt ignorate; validarea o face database.py."""
    title: str = ""
    author: str = ""
    category: str = ""
    description: str = ""
    link: str = ""  # Spotify
    youtube_link: str = ""
    voxa_link: str = ""


class Reply(BaseModel):
    text: str


class RegisterBody(BaseModel):
    username: str
    password: str
    notify_email: str | None = None  # opțional: pentru notificarea „ai primit un răspuns”


class LoginBody(BaseModel):
    username: str
    password: str


class NotifyBody(BaseModel):
    email: str | None = None  # gol = fără notificări


def clean_text(text):
    text = text.strip()
    if text == "":
        raise HTTPException(status_code=400, detail="Mesajul este gol.")
    if len(text) > MAX_LENGTH:
        raise HTTPException(status_code=400, detail=f"Mesajul poate avea maximum {MAX_LENGTH} de caractere.")
    return text


def clean_subject(subject):
    subject = " ".join((subject or "").split())
    if subject == "":
        raise HTTPException(status_code=400, detail="Scrie un subiect pentru conversație.")
    if len(subject) > MAX_SUBJECT:
        raise HTTPException(status_code=400, detail=f"Subiectul poate avea maximum {MAX_SUBJECT} de caractere.")
    return subject


def check_thread_id(thread_id):
    if not re.fullmatch(r"[A-Za-z0-9-]{8,64}", thread_id):
        raise HTTPException(status_code=400, detail="Identificator de conversație invalid.")


def check_owner(thread_id, user):
    """O conversație poate fi citită, continuată sau ștearsă doar de contul care a început-o."""
    exists, owner_id = get_thread_owner(thread_id)
    if exists and user["id"] != owner_id:
        raise HTTPException(status_code=403, detail="Această conversație aparține altui cont.")


# ---------- Conturi ----------
@app.post("/register")
def register(body: RegisterBody):
    """Creează un cont și îl autentifică imediat."""
    try:
        user = register_user(body.username, body.password, body.notify_email)
    except ValueError as error:
        raise HTTPException(status_code=400, detail=str(error))
    return {**user, "token": create_session(user["id"])}


@app.post("/login")
def login(body: LoginBody):
    """Login pentru utilizatori. Conturile de voluntar intră doar prin /volunteer/login."""
    user = authenticate(body.username, body.password)
    if user is None:
        raise HTTPException(status_code=401, detail="Nume de utilizator sau parolă greșite.")
    if user["role"] in STAFF_ROLES:
        raise HTTPException(status_code=403, detail="Acesta este un cont de voluntar sau de admin. Intră din secțiunea „Login voluntari”.")
    return {**user, "token": create_session(user["id"])}


@app.post("/volunteer/login")
def volunteer_login(body: LoginBody):
    """Login separat pentru voluntari. Conturile de voluntar nu se creează din site, ci de echipă (make_volunteer.py)."""
    user = authenticate(body.username, body.password)
    if user is None:
        raise HTTPException(status_code=401, detail="Nume de utilizator sau parolă greșite.")
    if user["role"] not in STAFF_ROLES:
        raise HTTPException(status_code=403, detail="Acest cont nu este de voluntar. Folosește „Login” pentru utilizatori.")
    return {**user, "token": create_session(user["id"])}


@app.post("/logout")
def logout(authorization: str | None = Header(default=None)):
    delete_session(bearer_token(authorization))
    return {"ok": True}


@app.get("/me")
def me(user=Depends(require_user)):
    """Cine e logat cu tokenul acesta; site-ul îl folosește ca să te țină logat(ă) după refresh."""
    return user


@app.put("/me/notifications")
def update_notifications(body: NotifyBody, user=Depends(require_user)):
    """Utilizatorul își adaugă, schimbă sau șterge emailul pentru notificări (opțional)."""
    try:
        return {"notify_email": set_notify_email(user["id"], body.email)}
    except ValueError as error:
        raise HTTPException(status_code=400, detail=str(error))


# ---------- Cărți ----------
@app.get("/books")
def read_books():
    """Adresa http://localhost:8000/books returnează lista de cărți."""
    return get_all_books()


# ---------- Podcasturi ----------
@app.get("/podcasts")
def read_podcasts():
    """Adresa http://localhost:8000/podcasts returnează lista de podcasturi."""
    return get_all_podcasts()


# ---------- Cărți și podcasturi: editare (doar admin) ----------
def save_or_fail(table, body, item_id=None):
    try:
        saved = save_item(table, body.model_dump(), item_id)
    except ValueError as error:
        raise HTTPException(status_code=400, detail=str(error))
    if saved is None:
        raise HTTPException(status_code=404, detail="Elementul nu există.")
    return saved


def delete_or_fail(table, item_id):
    if not delete_item(table, item_id):
        raise HTTPException(status_code=404, detail="Elementul nu există.")
    return {"ok": True}


@app.post("/books")
def add_book(body: ResourceBody, admin=Depends(require_admin)):
    return save_or_fail("books", body)


@app.put("/books/{item_id}")
def edit_book(item_id: int, body: ResourceBody, admin=Depends(require_admin)):
    return save_or_fail("books", body, item_id)


@app.delete("/books/{item_id}")
def remove_book(item_id: int, admin=Depends(require_admin)):
    return delete_or_fail("books", item_id)


@app.post("/podcasts")
def add_podcast(body: ResourceBody, admin=Depends(require_admin)):
    return save_or_fail("podcasts", body)


@app.put("/podcasts/{item_id}")
def edit_podcast(item_id: int, body: ResourceBody, admin=Depends(require_admin)):
    return save_or_fail("podcasts", body, item_id)


@app.delete("/podcasts/{item_id}")
def remove_podcast(item_id: int, admin=Depends(require_admin)):
    return delete_or_fail("podcasts", item_id)


# ---------- Chat (utilizator) ----------
@app.post("/chat")
def send_chat_message(body: NewMessage, user=Depends(require_user)):
    """Doar cu cont. Utilizatorul trimite un mesaj; apare în inbox-ul voluntarilor. La primul mesaj, subiectul scris de el devine titlul conversației."""
    check_thread_id(body.thread_id)
    check_owner(body.thread_id, user)
    purge_anonymous(ANONYMOUS_HOURS)
    text = clean_text(body.text)
    exists, _ = get_thread_owner(body.thread_id)
    subject = None if exists else clean_subject(body.subject)  # subiectul se cere doar la începutul conversației
    message_id = add_message(body.thread_id, "user", text, user["id"])
    if subject:
        set_title(body.thread_id, subject)
    return {"id": message_id}


@app.get("/chat")
def my_chats(user=Depends(require_user)):
    """Istoricul conversațiilor contului logat."""
    return get_user_threads(user["id"])


@app.get("/chat/{thread_id}")
def read_chat(thread_id: str, user=Depends(require_user)):
    """Mesajele unei conversații (inclusiv răspunsurile voluntarilor), pentru chatul utilizatorului."""
    check_thread_id(thread_id)
    check_owner(thread_id, user)
    return get_thread_messages(thread_id)


@app.delete("/chat/{thread_id}")
def delete_chat_thread(thread_id: str, user=Depends(require_user)):
    """Utilizatorul își șterge conversația; dispare și din inbox-ul voluntarilor."""
    check_thread_id(thread_id)
    check_owner(thread_id, user)
    delete_thread(thread_id)
    return {"ok": True}


# ---------- Inbox (doar voluntari) ----------
@app.get("/inbox")
def read_inbox(volunteer=Depends(require_volunteer)):
    """Conversațiile pentru pagina de voluntar (fiecare cu subiectul scris de utilizator)."""
    purge_anonymous(ANONYMOUS_HOURS)
    inbox = get_inbox()
    names = names_for([item["user_id"] for item in inbox])
    for item in inbox:
        # Voluntarul vede numele ales la crearea contului; neautentificații apar ca "Anonim"
        item["from"] = names.get(item["user_id"]) or "Anonim " + item["id"][:4]
        del item["user_id"]
    return inbox


@app.post("/inbox/{thread_id}/reply")
def reply_to_thread(thread_id: str, body: Reply, background_tasks: BackgroundTasks, volunteer=Depends(require_volunteer)):
    """Voluntarul răspunde într-o conversație. Dacă utilizatorul și-a lăsat emailul, primește o notificare (fără textul răspunsului)."""
    check_thread_id(thread_id)
    message_id = add_message(thread_id, "volunteer", clean_text(body.text))
    if message_id is None:
        raise HTTPException(status_code=404, detail="Conversația nu există.")
    _, owner_id = get_thread_owner(thread_id)
    to_email = get_notify_email(owner_id) if owner_id is not None else None
    if to_email:
        background_tasks.add_task(notify_reply, thread_id, to_email)  # în fundal: un email lent nu întârzie răspunsul
    return {"id": message_id}


@app.post("/inbox/{thread_id}/read")
def mark_thread_read(thread_id: str, volunteer=Depends(require_volunteer)):
    check_thread_id(thread_id)
    mark_read(thread_id)
    return {"ok": True}


@app.delete("/inbox/{thread_id}")
def delete_inbox_thread(thread_id: str, volunteer=Depends(require_volunteer)):
    """Voluntarul șterge o conversație din inbox."""
    check_thread_id(thread_id)
    delete_thread(thread_id)
    return {"ok": True}
