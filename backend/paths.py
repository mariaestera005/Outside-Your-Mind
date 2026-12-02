"""Unde stau fișierele .db. Pe Vercel codul e read-only, singurul loc scriibil e /tmp
(datele de acolo se pierd la repornire). Local rămân lângă cod; DATA_DIR poate suprascrie."""
import os

CODE_DIR = os.path.dirname(os.path.abspath(__file__))
DATA_DIR = os.getenv("DATA_DIR") or ("/tmp" if os.getenv("VERCEL") else CODE_DIR)
os.makedirs(DATA_DIR, exist_ok=True)
