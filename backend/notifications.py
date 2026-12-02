# Notificarea prin email „ai primit un răspuns”, trimisă utilizatorului care și-a lăsat emailul (opțional).
# Folosește un cont de email obișnuit prin SMTP (de exemplu Gmail cu „parolă pentru aplicații”, gratuit).
# Setările se pun în backend/.env (vezi .env.example). Fără ele, aplicația merge normal, doar că nu trimite emailuri.
# Emailul NU conține textul răspunsului și nici subiectul conversației: sunt informații personale, iar emailul nu e un canal sigur.
import logging
import os
import smtplib
import ssl
import time
from email.message import EmailMessage

from dotenv import load_dotenv

load_dotenv(os.path.join(os.path.dirname(os.path.abspath(__file__)), ".env"))

MIN_GAP_SECONDS = 3600  # cel mult o notificare pe oră pentru aceeași conversație, ca să nu primești mesaje la fiecare răspuns
_last_sent = {}
log = logging.getLogger(__name__)


def settings():
    return {
        "host": os.environ.get("SMTP_HOST", ""),
        "port": int(os.environ.get("SMTP_PORT", "587") or 587),
        "user": os.environ.get("SMTP_USER", ""),
        "password": os.environ.get("SMTP_PASSWORD", ""),
        "sender": os.environ.get("SMTP_FROM", "") or os.environ.get("SMTP_USER", ""),
        "site": os.environ.get("SITE_URL", "http://localhost:5173"),
    }


def notify_reply(thread_id, to_email):
    """Trimite notificarea (în fundal). Nu ridică niciodată erori: un email nereușit nu trebuie să strice răspunsul."""
    cfg = settings()
    if not (to_email and cfg["host"] and cfg["user"] and cfg["password"]):
        return
    now = time.time()
    if now - _last_sent.get(thread_id, 0) < MIN_GAP_SECONDS:
        return
    message = EmailMessage()
    message["Subject"] = "Ai primit un răspuns pe Outside Your Mind"
    message["From"] = cfg["sender"]
    message["To"] = to_email
    message.set_content(
        "Salut!\n\nAi primit un răspuns la mesajul tău pe Outside Your Mind.\n"
        f"Intră în cont ca să-l citești: {cfg['site']}\n\n"
        "Primești acest email pentru că ți-ai lăsat adresa în contul tău. O poți șterge oricând din chat.\n"
    )
    try:
        if cfg["port"] == 465:
            server = smtplib.SMTP_SSL(cfg["host"], cfg["port"], timeout=15, context=ssl.create_default_context())
        else:
            server = smtplib.SMTP(cfg["host"], cfg["port"], timeout=15)
            server.starttls(context=ssl.create_default_context())
        with server:
            server.login(cfg["user"], cfg["password"])
            server.send_message(message)
        _last_sent[thread_id] = now
    except Exception as error:  # nu logăm adresa sau conținutul, doar tipul erorii
        log.warning("Notificarea prin email nu a putut fi trimisă (%s).", type(error).__name__)
