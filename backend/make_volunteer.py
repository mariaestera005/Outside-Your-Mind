# Conturile de voluntar și admin nu se creează din site (oricine ar putea deveni voluntar), ci de echipă, cu acest script.
# Rulează din folderul backend:
#
#   python make_volunteer.py create NUME_UTILIZATOR parola-de-minim-8-caractere            -> cont nou de voluntar
#   python make_volunteer.py create NUME_UTILIZATOR parola-de-minim-8-caractere admin      -> cont nou de admin
#   python make_volunteer.py role NUME_UTILIZATOR volunteer                                -> schimbă rolul unui cont existent
#   python make_volunteer.py role NUME_UTILIZATOR admin                                    (volunteer / admin / user)
#
# Voluntarii și adminii intră în site din „Login voluntari" (nu pot intra din „Login" pentru utilizatori).
# Adminul e și voluntar (are inbox) și poate în plus să editeze cărțile și podcasturile.
import sys

from auth import ROLES, create_staff, set_role

args = sys.argv[1:]
USAGE = """Folosire (din folderul backend):
  python make_volunteer.py create NUME_UTILIZATOR parola-de-minim-8-caractere            -> cont nou de voluntar
  python make_volunteer.py create NUME_UTILIZATOR parola-de-minim-8-caractere admin      -> cont nou de admin
  python make_volunteer.py role NUME_UTILIZATOR volunteer|admin|user                     -> schimbă rolul unui cont existent"""

if len(args) < 3 or args[0] not in ("create", "role"):
    sys.exit(USAGE)

if args[0] == "create":
    username, password = args[1], args[2]
    role = args[3] if len(args) > 3 else "volunteer"
    try:
        user = create_staff(username, password, role)
    except ValueError as error:
        sys.exit(f"Contul nu a putut fi creat: {error}")
    print(f"Gata: contul „{user['username']}” a fost creat cu rolul '{role}'. Intră din „Login voluntari”.")
else:
    username, role = args[1], args[2]
    if role not in ROLES:
        sys.exit("Rolul trebuie să fie 'volunteer', 'admin' sau 'user'.")
    if set_role(username, role):
        print(f"Gata: „{username}” are acum rolul '{role}'. Dacă era logat(ă), trebuie să se delogheze și să intre din nou.")
    else:
        print(f"Nu există niciun cont cu numele „{username}”. Ca să creezi unul nou: python make_volunteer.py create NUME PAROLA")
