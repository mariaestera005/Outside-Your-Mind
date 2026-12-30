// Generat automat din gen_cross.py. Fiecare grilă este verificată (toate cuvintele se încrucișează corect).
const puzzles = [
 {
  "id": "liniste",
  "title": "Liniște",
  "subtitle": "Cuvinte pentru o pauză bună",
  "theme": "calm",
  "category": "Bunăstare",
  "level": "Ușor",
  "rows": 11,
  "cols": 11,
  "entries": [
   {
    "text": "RESPIRAȚIE",
    "norm": "RESPIRATIE",
    "clue": "Intră pe nas, iese pe gură; o poți face oriunde pentru un moment de calm.",
    "fact": "Un expir mai lung decât inspirul ajută corpul să se liniștească.",
    "r": 3,
    "c": 1,
    "dir": "A",
    "n": 5
   },
   {
    "text": "PACE",
    "norm": "PACE",
    "clue": "Starea de împăcare cu tine și cu ce s-a întâmplat.",
    "fact": "Pacea interioară se construiește treptat, nu dintr-odată.",
    "r": 5,
    "c": 1,
    "dir": "A",
    "n": 6
   },
   {
    "text": "SOARE",
    "norm": "SOARE",
    "clue": "Ne încălzește fața dimineața și ne ajută să ne simțim mai bine.",
    "fact": "Lumina naturală de dimineață ajută ceasul intern al corpului.",
    "r": 7,
    "c": 0,
    "dir": "A",
    "n": 7
   },
   {
    "text": "PAUZĂ",
    "norm": "PAUZA",
    "clue": "Un mic răgaz între două sarcini; nu e leneveală, e necesară.",
    "fact": "Pauzele scurte ajută atenția să rămână proaspătă.",
    "r": 7,
    "c": 6,
    "dir": "A",
    "n": 8
   },
   {
    "text": "LINIȘTE",
    "norm": "LINISTE",
    "clue": "Ce vrei când zgomotul din jur și din cap se oprește.",
    "fact": "Chiar câteva minute de liniște pe zi pot ajuta mintea să se odihnească.",
    "r": 10,
    "c": 4,
    "dir": "A",
    "n": 9
   },
   {
    "text": "CEAI",
    "norm": "CEAI",
    "clue": "Băutură caldă, bună de ținut în mâini într-o seară rece.",
    "fact": "Ritualurile mici, ca ceaiul de seară, dau un sentiment de siguranță.",
    "r": 0,
    "c": 5,
    "dir": "D",
    "n": 1
   },
   {
    "text": "RELAXARE",
    "norm": "RELAXARE",
    "clue": "Opusul încordării; mușchii se înmoaie și umerii coboară.",
    "fact": "Relaxarea musculară progresivă se învață și se exersează.",
    "r": 2,
    "c": 2,
    "dir": "D",
    "n": 2
   },
   {
    "text": "NATURĂ",
    "norm": "NATURA",
    "clue": "Pădurea, marea și parcul fac parte din ea; o plimbare printre copaci te destinde.",
    "fact": "Timpul petrecut în natură este asociat cu o stare de spirit mai bună.",
    "r": 2,
    "c": 7,
    "dir": "D",
    "n": 3
   },
   {
    "text": "MEDITAȚIE",
    "norm": "MEDITATIE",
    "clue": "Stai, observi gândurile și le lași să treacă, fără să te cerți cu ele.",
    "fact": "La început e normal să-ți fugă mintea; asta e parte din exercițiu.",
    "r": 2,
    "c": 10,
    "dir": "D",
    "n": 4
   },
   {
    "text": "SOMN",
    "norm": "SOMN",
    "clue": "Îl faci noaptea, iar mintea își pune lucrurile în ordine în timpul lui.",
    "fact": "Somnul ajută la consolidarea amintirilor și la reglarea emoțiilor.",
    "r": 7,
    "c": 0,
    "dir": "D",
    "n": 7
   }
  ]
 },
 {
  "id": "emotii",
  "title": "Emoții",
  "subtitle": "Să le numim ca să le înțelegem",
  "theme": "emotions",
  "category": "Bunăstare",
  "level": "Mediu",
  "rows": 12,
  "cols": 12,
  "entries": [
   {
    "text": "CURAJ",
    "norm": "CURAJ",
    "clue": "Nu înseamnă lipsa fricii, ci să mergi înainte cu ea alături.",
    "fact": "Curajul poate fi și să ceri ajutor.",
    "r": 2,
    "c": 0,
    "dir": "A",
    "n": 4
   },
   {
    "text": "RECUNOȘTINȚĂ",
    "norm": "RECUNOSTINTA",
    "clue": "Simți că ai de ce să mulțumești; o poți nota seara în jurnal.",
    "fact": "Notarea lucrurilor pentru care ești recunoscător(oare) este un exercițiu simplu.",
    "r": 4,
    "c": 0,
    "dir": "A",
    "n": 6
   },
   {
    "text": "RUȘINE",
    "norm": "RUSINE",
    "clue": "Senzația că ceva nu e în regulă cu tine; vorbită, își pierde din putere.",
    "fact": "Rușinea scade când o împărtășim cu o persoană de încredere.",
    "r": 6,
    "c": 4,
    "dir": "A",
    "n": 8
   },
   {
    "text": "RĂBDARE",
    "norm": "RABDARE",
    "clue": "Virtutea celui care știe să aștepte fără să se enerveze.",
    "fact": "Răbdarea se exersează ca un mușchi.",
    "r": 9,
    "c": 1,
    "dir": "A",
    "n": 9
   },
   {
    "text": "EMPATIE",
    "norm": "EMPATIE",
    "clue": "Te pui în locul celuilalt și încerci să-i simți povara.",
    "fact": "Empatia ne apropie de ceilalți.",
    "r": 11,
    "c": 1,
    "dir": "A",
    "n": 10
   },
   {
    "text": "BUCURIE",
    "norm": "BUCURIE",
    "clue": "Apare când se întâmplă ceva bun și îți vine să zâmbești.",
    "fact": "Bucuria se simte mai intens când o împărtășești cu cineva.",
    "r": 0,
    "c": 0,
    "dir": "D",
    "n": 1
   },
   {
    "text": "SPERANȚĂ",
    "norm": "SPERANTA",
    "clue": "Credința că lucrurile se pot îmbunătăți, chiar dacă acum e greu.",
    "fact": "Speranța se hrănește din pași mici.",
    "r": 0,
    "c": 11,
    "dir": "D",
    "n": 2
   },
   {
    "text": "FRICĂ",
    "norm": "FRICA",
    "clue": "Te avertizează de un pericol, dar uneori se aprinde degeaba.",
    "fact": "Frica e o alarmă utilă; problemele apar când sună prea des.",
    "r": 1,
    "c": 2,
    "dir": "D",
    "n": 3
   },
   {
    "text": "MÂNIE",
    "norm": "MANIE",
    "clue": "Se aprinde repede și arată că ceva ți-a depășit limitele.",
    "fact": "Mânia dă informații despre limitele tale; contează cum o exprimi.",
    "r": 2,
    "c": 9,
    "dir": "D",
    "n": 5
   },
   {
    "text": "TRISTEȚE",
    "norm": "TRISTETE",
    "clue": "Emoție firească după o pierdere sau o dezamăgire; nu trebuie grăbită.",
    "fact": "A fi trist uneori este normal și face parte din viață.",
    "r": 4,
    "c": 7,
    "dir": "D",
    "n": 7
   }
  ]
 },
 {
  "id": "grija",
  "title": "Grija de sine",
  "subtitle": "Obiceiuri mici, efect mare",
  "theme": "care",
  "category": "Bunăstare",
  "level": "Mediu",
  "rows": 12,
  "cols": 12,
  "entries": [
   {
    "text": "JURNAL",
    "norm": "JURNAL",
    "clue": "Caietul în care îți scrii gândurile fără să le judeci.",
    "fact": "Scrisul ajută la ordonarea gândurilor.",
    "r": 1,
    "c": 6,
    "dir": "A",
    "n": 2
   },
   {
    "text": "MIȘCARE",
    "norm": "MISCARE",
    "clue": "O plimbare sau un dans în sufragerie; corpul se simte mai bine după ea.",
    "fact": "Chiar și activitatea ușoară poate îmbunătăți starea de spirit.",
    "r": 3,
    "c": 2,
    "dir": "A",
    "n": 4
   },
   {
    "text": "ASCULTARE",
    "norm": "ASCULTARE",
    "clue": "A fi prezent când cineva vorbește, fără să-i răspunzi imediat.",
    "fact": "A fi ascultat este uneori mai important decât a primi sfaturi.",
    "r": 5,
    "c": 0,
    "dir": "A",
    "n": 6
   },
   {
    "text": "ODIHNĂ",
    "norm": "ODIHNA",
    "clue": "Nu o câștigi, ți se cuvine; te ajută să o iei de la capăt.",
    "fact": "Odihna face parte din productivitate, nu e opusul ei.",
    "r": 7,
    "c": 6,
    "dir": "A",
    "n": 9
   },
   {
    "text": "PRIETENI",
    "norm": "PRIETENI",
    "clue": "Oamenii cu care râzi și pe care te poți baza.",
    "fact": "Relațiile apropiate sunt printre cei mai buni sprijini pentru bunăstare.",
    "r": 0,
    "c": 8,
    "dir": "D",
    "n": 1
   },
   {
    "text": "TERAPIE",
    "norm": "TERAPIE",
    "clue": "Spațiul unde un specialist te ascultă și te ajută să te înțelegi.",
    "fact": "A cere ajutor profesionist e un semn de grijă, nu de slăbiciune.",
    "r": 2,
    "c": 0,
    "dir": "D",
    "n": 3
   },
   {
    "text": "APĂ",
    "norm": "APA",
    "clue": "Un pahar în plus pe zi; creierul tău o apreciază.",
    "fact": "Hidratarea ajută concentrarea și energia.",
    "r": 3,
    "c": 6,
    "dir": "D",
    "n": 5
   },
   {
    "text": "LIMITE",
    "norm": "LIMITE",
    "clue": "Ceea ce accepți și ceea ce refuzi; îți protejează energia.",
    "fact": "Să spui nu poate fi un act de grijă față de tine.",
    "r": 5,
    "c": 4,
    "dir": "D",
    "n": 7
   },
   {
    "text": "ZÂMBET",
    "norm": "ZAMBET",
    "clue": "Cel sincer relaxează fața și poate fi molipsitor.",
    "fact": "Un zâmbet mic poate schimba atmosfera dintr-o cameră.",
    "r": 6,
    "c": 11,
    "dir": "D",
    "n": 8
   },
   {
    "text": "HOBBY",
    "norm": "HOBBY",
    "clue": "Ocupația pe care o faci doar pentru plăcerea ta.",
    "fact": "Timpul pentru pasiuni reîncarcă bateriile.",
    "r": 7,
    "c": 9,
    "dir": "D",
    "n": 10
   }
  ]
 },
 {
  "id": "romaneasca",
  "title": "Pe masa românească",
  "subtitle": "Gusturi de acasă",
  "theme": "kitchen",
  "category": "Bucătărie",
  "level": "Ușor",
  "rows": 12,
  "cols": 12,
  "entries": [
   {
    "text": "USTUROI",
    "norm": "USTUROI",
    "clue": "Vampirii îl evită, iar mujdeiul nu poate exista fără el.",
    "fact": "Mujdeiul se face din usturoi pisat, sare și apă sau ulei.",
    "r": 0,
    "c": 0,
    "dir": "A",
    "n": 1
   },
   {
    "text": "MICI",
    "norm": "MICI",
    "clue": "Mărunți la mărime, dar foarte populari la grătar; se mănâncă cu muștar.",
    "fact": "Li se mai spune și mititei.",
    "r": 1,
    "c": 8,
    "dir": "A",
    "n": 3
   },
   {
    "text": "PAPANAȘI",
    "norm": "PAPANASI",
    "clue": "Gogoși cu gaură, acoperite cu smântână și dulceață.",
    "fact": "Se pot prăji în ulei sau coace, după rețetă.",
    "r": 4,
    "c": 0,
    "dir": "A",
    "n": 5
   },
   {
    "text": "MĂMĂLIGĂ",
    "norm": "MAMALIGA",
    "clue": "Făină de porumb, apă fierbinte și multă învârtit în ceaun.",
    "fact": "Se servește cu brânză, smântână sau lângă sarmale.",
    "r": 6,
    "c": 3,
    "dir": "A",
    "n": 8
   },
   {
    "text": "MURĂTURI",
    "norm": "MURATURI",
    "clue": "Castraveți, gogonele și varză care iernează în borcane.",
    "fact": "Se păstrează într-o saramură, adică apă cu sare.",
    "r": 8,
    "c": 2,
    "dir": "A",
    "n": 9
   },
   {
    "text": "PLĂCINTĂ",
    "norm": "PLACINTA",
    "clue": "Foi subțiri umplute cu brânză, dovleac sau mere.",
    "fact": "Numele vine din latinescul „placenta”, un fel de prăjitură.",
    "r": 10,
    "c": 1,
    "dir": "A",
    "n": 10
   },
   {
    "text": "SARMALE",
    "norm": "SARMALE",
    "clue": "Foi de varză sau de viță care ascund un secret bun; apar mereu pe masa de sărbători.",
    "fact": "Numele vine din turcă, de la „sarma”, adică „înfășurat”.",
    "r": 0,
    "c": 1,
    "dir": "D",
    "n": 2
   },
   {
    "text": "COZONAC",
    "norm": "COZONAC",
    "clue": "Pâine dulce cu nucă și cacao; nu lipsește de Paște și de Crăciun.",
    "fact": "Aluatul crește mai bine într-un loc căldicel, ferit de curent.",
    "r": 1,
    "c": 10,
    "dir": "D",
    "n": 4
   },
   {
    "text": "SMÂNTÂNĂ",
    "norm": "SMANTANA",
    "clue": "Alb și gras, ajunge pe sarmale, în ciorbă și pe papanași.",
    "fact": "Se obține din partea grasă a laptelui.",
    "r": 4,
    "c": 6,
    "dir": "D",
    "n": 6
   },
   {
    "text": "CIORBĂ",
    "norm": "CIORBA",
    "clue": "Supa care se acrește cu borș, lămâie sau oțet.",
    "fact": "Borșul tradițional se face din tărâțe de grâu fermentate.",
    "r": 5,
    "c": 8,
    "dir": "D",
    "n": 7
   }
  ]
 },
 {
  "id": "cafea",
  "title": "Pauza de cafea",
  "subtitle": "Dulce, cald și bun",
  "theme": "kitchen",
  "category": "Bucătărie",
  "level": "Ușor",
  "rows": 12,
  "cols": 12,
  "entries": [
   {
    "text": "COFETĂRIE",
    "norm": "COFETARIE",
    "clue": "Magazin cu vitrina plină de prăjituri; rar ieși doar cu o bucată.",
    "fact": "Multe cofetării își fac dulciurile în aceeași zi.",
    "r": 3,
    "c": 1,
    "dir": "A",
    "n": 4
   },
   {
    "text": "ESPRESSO",
    "norm": "ESPRESSO",
    "clue": "Cafea scurtă și tare, băută în doar câteva înghițituri.",
    "fact": "Cuvântul italian „espresso” înseamnă „scos cu presiune”.",
    "r": 7,
    "c": 4,
    "dir": "A",
    "n": 8
   },
   {
    "text": "PRĂJITURĂ",
    "norm": "PRAJITURA",
    "clue": "Se taie în felii egale, cel puțin în teorie.",
    "fact": "Un desert simplu poate însemna o mică sărbătoare.",
    "r": 9,
    "c": 0,
    "dir": "A",
    "n": 9
   },
   {
    "text": "CROASANT",
    "norm": "CROASANT",
    "clue": "Patiserie în formă de semilună, bună lângă cafeaua de dimineață.",
    "fact": "Numele francez „croissant” înseamnă „semilună”.",
    "r": 11,
    "c": 3,
    "dir": "A",
    "n": 10
   },
   {
    "text": "ZAHĂR",
    "norm": "ZAHAR",
    "clue": "Alb și dulce, face ceaiul mai prietenos.",
    "fact": "Un cub sau o lingură, fiecare are măsura lui.",
    "r": 0,
    "c": 6,
    "dir": "D",
    "n": 1
   },
   {
    "text": "CIOCOLATĂ",
    "norm": "CIOCOLATA",
    "clue": "Se topește în gură și îți ridică moralul.",
    "fact": "Se face din semințele pomului de cacao.",
    "r": 1,
    "c": 2,
    "dir": "D",
    "n": 2
   },
   {
    "text": "MIERE",
    "norm": "MIERE",
    "clue": "O fac albinele, iar cine o mănâncă pe pâine se simte ca la bunici.",
    "fact": "Mierea păstrată bine nu se strică ușor.",
    "r": 1,
    "c": 4,
    "dir": "D",
    "n": 3
   },
   {
    "text": "ÎNGHEȚATĂ",
    "norm": "INGHETATA",
    "clue": "Ai nevoie de o lingură, de vară și, des, de un șervețel.",
    "fact": "Merge bine și iarna, nu doar vara.",
    "r": 3,
    "c": 8,
    "dir": "D",
    "n": 5
   },
   {
    "text": "BISCUIT",
    "norm": "BISCUIT",
    "clue": "Se înmoaie în lapte sau ceai, dar nu prea mult, ca să nu cadă.",
    "fact": "Înmuierea îl face mai ușor de mâncat și mai aromat.",
    "r": 5,
    "c": 10,
    "dir": "D",
    "n": 6
   },
   {
    "text": "LAPTE",
    "norm": "LAPTE",
    "clue": "Cu el, cafeaua devine latte.",
    "fact": "Cuvântul italian „latte” înseamnă chiar „lapte”.",
    "r": 7,
    "c": 0,
    "dir": "D",
    "n": 7
   }
  ]
 },
 {
  "id": "animale",
  "title": "Prietenii cu blană și pene",
  "subtitle": "Mici și mari, de prin curte și pădure",
  "theme": "animals",
  "category": "Animale",
  "level": "Ușor",
  "rows": 11,
  "cols": 11,
  "entries": [
   {
    "text": "PISICĂ",
    "norm": "PISICA",
    "clue": "Doarme multe ore pe zi și se crede stăpâna casei.",
    "fact": "Pisicile pot dormi mult mai multe ore pe zi decât noi.",
    "r": 0,
    "c": 3,
    "dir": "A",
    "n": 1
   },
   {
    "text": "FLUTURE",
    "norm": "FLUTURE",
    "clue": "Pornește ca omidă și ajunge o aripă colorată.",
    "fact": "Transformarea are patru etape: ou, larvă, pupă, adult.",
    "r": 3,
    "c": 2,
    "dir": "A",
    "n": 6
   },
   {
    "text": "CÂINE",
    "norm": "CAINE",
    "clue": "Dă din coadă când e fericit și te așteaptă la ușă.",
    "fact": "Plimbările zilnice fac bine și stăpânului.",
    "r": 5,
    "c": 0,
    "dir": "A",
    "n": 8
   },
   {
    "text": "CĂPRIOARĂ",
    "norm": "CAPRIOARA",
    "clue": "Timidă, trăiește în pădure și fuge la cel mai mic zgomot.",
    "fact": "Mișcă urechile ca să audă din mai multe direcții.",
    "r": 9,
    "c": 2,
    "dir": "A",
    "n": 10
   },
   {
    "text": "IEPURE",
    "norm": "IEPURE",
    "clue": "Urechi lungi, sărituri mari; apare pe felicitări de Paște.",
    "fact": "Dinții lui cresc toată viața, de aceea ronțăie des.",
    "r": 0,
    "c": 4,
    "dir": "D",
    "n": 2
   },
   {
    "text": "BUFNIȚĂ",
    "norm": "BUFNITA",
    "clue": "Vede bine noaptea și e simbolul înțelepciunii.",
    "fact": "Își poate roti capul mult mai mult decât noi.",
    "r": 1,
    "c": 2,
    "dir": "D",
    "n": 3
   },
   {
    "text": "ARICI",
    "norm": "ARICI",
    "clue": "Mic și țepos; are nevoie de spațiu personal.",
    "fact": "Se face ghem când se simte în pericol.",
    "r": 2,
    "c": 0,
    "dir": "D",
    "n": 4
   },
   {
    "text": "VEVERIȚĂ",
    "norm": "VEVERITA",
    "clue": "Își ascunde alunele și uneori uită unde.",
    "fact": "Semințele uitate de veverițe pot încolți și deveni copaci.",
    "r": 2,
    "c": 8,
    "dir": "D",
    "n": 5
   },
   {
    "text": "BROASCĂ",
    "norm": "BROASCA",
    "clue": "Cântă seara lângă baltă și sare mai sus decât crezi.",
    "fact": "Poate respira și prin piele.",
    "r": 3,
    "c": 10,
    "dir": "D",
    "n": 7
   },
   {
    "text": "DELFIN",
    "norm": "DELFIN",
    "clue": "Mamifer jucăuș din mare, care comunică prin sunete.",
    "fact": "Delfinii sunt mamifere, nu pești.",
    "r": 5,
    "c": 6,
    "dir": "D",
    "n": 9
   }
  ]
 },
 {
  "id": "romania",
  "title": "Drum prin România",
  "subtitle": "Orașe, munți și ape",
  "theme": "geo",
  "category": "Geografie",
  "level": "Mediu",
  "rows": 14,
  "cols": 14,
  "entries": [
   {
    "text": "CLUJ",
    "norm": "CLUJ",
    "clue": "Oraș cu multe universități și cu Piața Unirii în centru.",
    "fact": "Se numește oficial Cluj-Napoca.",
    "r": 0,
    "c": 8,
    "dir": "A",
    "n": 1
   },
   {
    "text": "SIBIU",
    "norm": "SIBIU",
    "clue": "Oraș transilvănean, Capitală Europeană a Culturii în 2007.",
    "fact": "A împărțit titlul din 2007 cu Luxemburgul.",
    "r": 3,
    "c": 8,
    "dir": "A",
    "n": 4
   },
   {
    "text": "TRANSFĂGĂRĂȘAN",
    "norm": "TRANSFAGARASAN",
    "clue": "Șosea de munte cu serpentine, vestită printre drumeți și șoferi.",
    "fact": "Urcă la peste două mii de metri altitudine.",
    "r": 5,
    "c": 0,
    "dir": "A",
    "n": 7
   },
   {
    "text": "DELTA",
    "norm": "DELTA",
    "clue": "Tărâmul pescarilor, al pelicanilor și al brațelor de apă.",
    "fact": "Delta Dunării este în patrimoniul UNESCO.",
    "r": 8,
    "c": 2,
    "dir": "A",
    "n": 8
   },
   {
    "text": "CONSTANȚA",
    "norm": "CONSTANTA",
    "clue": "Port la Marea Neagră, cu un cazinou celebru pe faleză.",
    "fact": "E cel mai mare port al țării la Marea Neagră.",
    "r": 0,
    "c": 8,
    "dir": "D",
    "n": 1
   },
   {
    "text": "DUNĂRE",
    "norm": "DUNARE",
    "clue": "Fluviu lung care trece prin mai multe țări și se varsă în Marea Neagră.",
    "fact": "Se varsă în mare printr-o deltă.",
    "r": 2,
    "c": 12,
    "dir": "D",
    "n": 2
   },
   {
    "text": "IAȘI",
    "norm": "IASI",
    "clue": "A fost capitala Moldovei și are un faimos Palat al Culturii.",
    "fact": "E cunoscut ca un oraș al universităților și al culturii.",
    "r": 3,
    "c": 4,
    "dir": "D",
    "n": 3
   },
   {
    "text": "BRAȘOV",
    "norm": "BRASOV",
    "clue": "Oraș la poalele Tâmpei, cu Piața Sfatului.",
    "fact": "Este înconjurat de munți și are un centru vechi foarte vizitat.",
    "r": 3,
    "c": 10,
    "dir": "D",
    "n": 5
   },
   {
    "text": "CARPAȚI",
    "norm": "CARPATI",
    "clue": "Lanț de munți care formează un arc în mijlocul țării.",
    "fact": "Se întind și în alte țări din Europa Centrală.",
    "r": 4,
    "c": 6,
    "dir": "D",
    "n": 6
   },
   {
    "text": "TIMIȘOARA",
    "norm": "TIMISOARA",
    "clue": "Orașul din vest, Capitală Europeană a Culturii în 2023.",
    "fact": "Este cunoscut și pentru florile din centru.",
    "r": 5,
    "c": 0,
    "dir": "D",
    "n": 7
   }
  ]
 },
 {
  "id": "student",
  "title": "Viața de student",
  "subtitle": "Cu zâmbetul pe buze (și cafea în mână)",
  "theme": "fun",
  "category": "Amuzante",
  "level": "Mediu",
  "rows": 11,
  "cols": 11,
  "entries": [
   {
    "text": "SESIUNE",
    "norm": "SESIUNE",
    "clue": "Perioada în care somnul devine un moft, iar cafeaua o necesitate.",
    "fact": "Un somn bun înainte de examen ajută mai mult decât o noapte albă.",
    "r": 1,
    "c": 4,
    "dir": "A",
    "n": 2
   },
   {
    "text": "CURS",
    "norm": "CURS",
    "clue": "Se ține dimineața devreme, iar entuziasmul e, uneori, încă acasă.",
    "fact": "Notițele luate de mână se țin minte mai ușor.",
    "r": 3,
    "c": 7,
    "dir": "A",
    "n": 4
   },
   {
    "text": "PREZENȚĂ",
    "norm": "PREZENTA",
    "clue": "O bifezi pe o foaie care circulă prin sală.",
    "fact": "Prezența la curs ajută chiar și când ești obosit.",
    "r": 4,
    "c": 0,
    "dir": "A",
    "n": 5
   },
   {
    "text": "PROIECT",
    "norm": "PROIECT",
    "clue": "Începe cu mult entuziasm și se termină în noaptea dinaintea predării.",
    "fact": "Împărțit în pași mici, pare mult mai ușor.",
    "r": 6,
    "c": 4,
    "dir": "A",
    "n": 6
   },
   {
    "text": "CANTINĂ",
    "norm": "CANTINA",
    "clue": "Meniu fix, prețuri mici și fidelitate pe viață.",
    "fact": "O masă regulată ajută concentrarea.",
    "r": 8,
    "c": 0,
    "dir": "A",
    "n": 8
   },
   {
    "text": "DEADLINE",
    "norm": "DEADLINE",
    "clue": "Termen limită: momentul în care panica devine productivă.",
    "fact": "Un termen propriu, cu o zi înainte, salvează multe nopți.",
    "r": 10,
    "c": 0,
    "dir": "A",
    "n": 9
   },
   {
    "text": "SEMINAR",
    "norm": "SEMINAR",
    "clue": "Aici trebuie să și vorbești, nu doar să asculți.",
    "fact": "A pune întrebări te ajută să înveți mai bine.",
    "r": 0,
    "c": 5,
    "dir": "D",
    "n": 1
   },
   {
    "text": "RESTANȚĂ",
    "norm": "RESTANTA",
    "clue": "Ai uitat de ea? Ea nu te-a uitat pe tine.",
    "fact": "Se poate recupera, cu un plan simplu și puțin răbdare.",
    "r": 3,
    "c": 2,
    "dir": "D",
    "n": 3
   },
   {
    "text": "CĂMIN",
    "norm": "CAMIN",
    "clue": "Acasă numărul doi, unde cineva gătește mereu la miezul nopții.",
    "fact": "Mulți își fac aici prietenii pe viață.",
    "r": 3,
    "c": 7,
    "dir": "D",
    "n": 4
   },
   {
    "text": "CAFEA",
    "norm": "CAFEA",
    "clue": "Combustibilul oficial al studenților.",
    "fact": "Prea multă seara poate strica somnul.",
    "r": 6,
    "c": 9,
    "dir": "D",
    "n": 7
   }
  ]
 },
 {
  "id": "lenes",
  "title": "Modul leneș",
  "subtitle": "Pentru zilele în care nu ieșim din casă",
  "theme": "fun",
  "category": "Amuzante",
  "level": "Ușor",
  "rows": 10,
  "cols": 10,
  "entries": [
   {
    "text": "PIZZA",
    "norm": "PIZZA",
    "clue": "Răspunsul la „ce mâncăm?”, când nu vrea nimeni să gătească.",
    "fact": "Cea napoletană a fost recunoscută de UNESCO ca tradiție culinară.",
    "r": 0,
    "c": 4,
    "dir": "A",
    "n": 1
   },
   {
    "text": "LUNI",
    "norm": "LUNI",
    "clue": "Ziua din săptămână pe care o iubesc foarte puțini.",
    "fact": "Un mic ritual plăcut o poate face mai blândă.",
    "r": 1,
    "c": 1,
    "dir": "A",
    "n": 2
   },
   {
    "text": "PĂTURĂ",
    "norm": "PATURA",
    "clue": "Cea mai bună prietenă pe vreme rece, cu ceai și o carte.",
    "fact": "Greutatea și căldura dau un sentiment de siguranță.",
    "r": 3,
    "c": 3,
    "dir": "A",
    "n": 5
   },
   {
    "text": "PERNĂ",
    "norm": "PERNA",
    "clue": "Își ia forma capului tău și te ascultă fără să te judece.",
    "fact": "Se schimbă la câțiva ani, ca să-ți fie bine la somn.",
    "r": 5,
    "c": 0,
    "dir": "A",
    "n": 7
   },
   {
    "text": "TELEVIZOR",
    "norm": "TELEVIZOR",
    "clue": "Aparatul în fața căruia spui „încă un episod” de zece ori.",
    "fact": "Pauzele de la ecran fac bine ochilor.",
    "r": 7,
    "c": 1,
    "dir": "A",
    "n": 8
   },
   {
    "text": "CANAPEA",
    "norm": "CANAPEA",
    "clue": "Ai pornit un singur episod și ai terminat sezonul.",
    "fact": "Câteva minute de mișcare după serialul de seară fac bine.",
    "r": 9,
    "c": 3,
    "dir": "A",
    "n": 9
   },
   {
    "text": "PIJAMA",
    "norm": "PIJAMA",
    "clue": "Haina oficială a zilelor în care nu ieși din casă.",
    "fact": "Merită schimbată din când în când, nu doar spălată.",
    "r": 0,
    "c": 4,
    "dir": "D",
    "n": 1
   },
   {
    "text": "DUMINICĂ",
    "norm": "DUMINICA",
    "clue": "Zi de odihnă, dar cu o mică tristețe spre seară.",
    "fact": "Se numește uneori „frica de duminică seara”.",
    "r": 2,
    "c": 6,
    "dir": "D",
    "n": 3
   },
   {
    "text": "SIESTĂ",
    "norm": "SIESTA",
    "clue": "Somn scurt după masă, specific țărilor calde.",
    "fact": "Un pui de somn de 20 de minute poate ajuta la energie.",
    "r": 3,
    "c": 1,
    "dir": "D",
    "n": 4
   },
   {
    "text": "ALARMĂ",
    "norm": "ALARMA",
    "clue": "Sună dimineața, iar prima ta reacție este s-o amâni.",
    "fact": "Trezitul la aceeași oră în fiecare zi ajută somnul.",
    "r": 4,
    "c": 9,
    "dir": "D",
    "n": 6
   }
  ]
 },
 {
  "id": "cinema",
  "title": "La cinema",
  "subtitle": "Luminile se sting, începe filmul",
  "theme": "cinema",
  "category": "Filme și muzică",
  "level": "Ușor",
  "rows": 11,
  "cols": 11,
  "entries": [
   {
    "text": "BILET",
    "norm": "BILET",
    "clue": "Hârtia sau codul de pe telefon fără de care nu intri în sală.",
    "fact": "Multe cinematografe oferă reduceri în anumite zile.",
    "r": 0,
    "c": 3,
    "dir": "A",
    "n": 1
   },
   {
    "text": "SUBTITRARE",
    "norm": "SUBTITRARE",
    "clue": "Textul de pe ecran, atunci când actorii vorbesc altă limbă.",
    "fact": "În România, filmele străine sunt de obicei subtitrate, nu dublate.",
    "r": 2,
    "c": 0,
    "dir": "A",
    "n": 3
   },
   {
    "text": "COMEDIE",
    "norm": "COMEDIE",
    "clue": "Gen de film după care ieși cu burta ușor dureroasă de râs.",
    "fact": "Râsul poate reduce tensiunea.",
    "r": 5,
    "c": 4,
    "dir": "A",
    "n": 6
   },
   {
    "text": "ACTOR",
    "norm": "ACTOR",
    "clue": "Interpretează un personaj și te face să crezi povestea.",
    "fact": "Un actor poate juca mii de ore pe parcursul carierei.",
    "r": 8,
    "c": 2,
    "dir": "A",
    "n": 8
   },
   {
    "text": "ECRAN",
    "norm": "ECRAN",
    "clue": "Pe el se vede tot; cel de la cinema e imens.",
    "fact": "Cinematografele au ecrane mult mai mari decât televizoarele.",
    "r": 10,
    "c": 1,
    "dir": "A",
    "n": 9
   },
   {
    "text": "TRAILER",
    "norm": "TRAILER",
    "clue": "Scurt film care îți arată cele mai bune scene, uneori pe toate.",
    "fact": "Se difuzează înaintea lansării filmului.",
    "r": 0,
    "c": 7,
    "dir": "D",
    "n": 2
   },
   {
    "text": "SCENARIU",
    "norm": "SCENARIU",
    "clue": "Textul din care pornește tot filmul, cu replici și acțiune.",
    "fact": "Un scenariu bun se rescrie de multe ori.",
    "r": 2,
    "c": 0,
    "dir": "D",
    "n": 3
   },
   {
    "text": "POPCORN",
    "norm": "POPCORN",
    "clue": "Se aude mai tare decât filmul când sala e liniștită.",
    "fact": "E făcut din boabe de porumb special.",
    "r": 4,
    "c": 5,
    "dir": "D",
    "n": 4
   },
   {
    "text": "REGIZOR",
    "norm": "REGIZOR",
    "clue": "Spune „motor!” și hotărăște cum arată scena.",
    "fact": "Este șeful creativ al echipei de pe platou.",
    "r": 4,
    "c": 10,
    "dir": "D",
    "n": 5
   },
   {
    "text": "OSCAR",
    "norm": "OSCAR",
    "clue": "Statueta aurie la care visează toți cei din Hollywood.",
    "fact": "Primele premii Oscar s-au acordat în 1929.",
    "r": 6,
    "c": 3,
    "dir": "D",
    "n": 7
   }
  ]
 },
 {
  "id": "muzica",
  "title": "Pe note",
  "subtitle": "Pentru cei care cântă în duș",
  "theme": "cinema",
  "category": "Filme și muzică",
  "level": "Mediu",
  "rows": 11,
  "cols": 11,
  "entries": [
   {
    "text": "MELODIE",
    "norm": "MELODIE",
    "clue": "Șirul de note pe care îl fredonezi.",
    "fact": "Poți recunoaște o melodie după doar câteva note.",
    "r": 0,
    "c": 3,
    "dir": "A",
    "n": 1
   },
   {
    "text": "ORCHESTRĂ",
    "norm": "ORCHESTRA",
    "clue": "Zeci de muzicieni care urmăresc o baghetă.",
    "fact": "Este condusă de un dirijor.",
    "r": 2,
    "c": 1,
    "dir": "A",
    "n": 2
   },
   {
    "text": "CONCERT",
    "norm": "CONCERT",
    "clue": "Ai bilet, vrei în față și te trezești dansând.",
    "fact": "Muzica live se simte altfel decât cea din căști.",
    "r": 4,
    "c": 2,
    "dir": "A",
    "n": 3
   },
   {
    "text": "PIAN",
    "norm": "PIAN",
    "clue": "Instrument cu clape albe și negre.",
    "fact": "Un pian obișnuit are 88 de clape.",
    "r": 7,
    "c": 0,
    "dir": "A",
    "n": 7
   },
   {
    "text": "REFREN",
    "norm": "REFREN",
    "clue": "Partea care îți rămâne în cap toată ziua.",
    "fact": "Se repetă de mai multe ori într-un cântec.",
    "r": 9,
    "c": 5,
    "dir": "A",
    "n": 8
   },
   {
    "text": "VIOARĂ",
    "norm": "VIOARA",
    "clue": "Mică, cu patru corzi și arcuș; Enescu o cânta de la vârste fragede.",
    "fact": "George Enescu a fost compozitor și violonist.",
    "r": 10,
    "c": 0,
    "dir": "A",
    "n": 9
   },
   {
    "text": "MICROFON",
    "norm": "MICROFON",
    "clue": "Mărește vocea; la karaoke e cel mai căutat obiect.",
    "fact": "Există microfoane și pentru podcasturi.",
    "r": 0,
    "c": 3,
    "dir": "D",
    "n": 1
   },
   {
    "text": "CHITARĂ",
    "norm": "CHITARA",
    "clue": "Are de obicei șase corzi și vine la foc de tabără.",
    "fact": "Se poate învăța și din tutoriale online.",
    "r": 4,
    "c": 5,
    "dir": "D",
    "n": 4
   },
   {
    "text": "RITM",
    "norm": "RITM",
    "clue": "Bătăile care te fac să dai din picior.",
    "fact": "Dansul pe ritmul preferat poate ridica moralul.",
    "r": 4,
    "c": 7,
    "dir": "D",
    "n": 5
   },
   {
    "text": "CÂNTEC",
    "norm": "CANTEC",
    "clue": "Se cântă singur sau la microfon; te poate face să zâmbești.",
    "fact": "Muzica preferată poate îmbunătăți starea de spirit.",
    "r": 5,
    "c": 9,
    "dir": "D",
    "n": 6
   }
  ]
 },
 {
  "id": "iarna",
  "title": "Magia iernii",
  "subtitle": "Cald înăuntru, ger afară",
  "theme": "winter",
  "category": "Sărbători și anotimpuri",
  "level": "Ușor",
  "rows": 11,
  "cols": 11,
  "entries": [
   {
    "text": "BRAD",
    "norm": "BRAD",
    "clue": "Verde și parfumat; în decembrie ajunge în sufragerie.",
    "fact": "Tradiția bradului împodobit vine din Europa Centrală.",
    "r": 1,
    "c": 4,
    "dir": "A",
    "n": 3
   },
   {
    "text": "CRĂCIUN",
    "norm": "CRACIUN",
    "clue": "Sărbătoare de iarnă, cu brad, cadouri și colinde.",
    "fact": "Se sărbătorește pe 25 decembrie.",
    "r": 4,
    "c": 4,
    "dir": "A",
    "n": 5
   },
   {
    "text": "GHIRLANDĂ",
    "norm": "GHIRLANDA",
    "clue": "Se pune pe ușă sau pe brad, cu beculețe sau crengi.",
    "fact": "Coroanele de ușă simbolizează bunăvenirea.",
    "r": 6,
    "c": 0,
    "dir": "A",
    "n": 7
   },
   {
    "text": "FULGI",
    "norm": "FULGI",
    "clue": "Se spune că nu sunt doi la fel; cad moale din cer.",
    "fact": "Au șase colțuri, de obicei.",
    "r": 8,
    "c": 6,
    "dir": "A",
    "n": 8
   },
   {
    "text": "ZĂPADĂ",
    "norm": "ZAPADA",
    "clue": "Cade în fulgi, scârțâie sub pași și face oamenii de zăpadă.",
    "fact": "Zăpada proaspătă conține mult aer.",
    "r": 9,
    "c": 0,
    "dir": "A",
    "n": 9
   },
   {
    "text": "GLOBURI",
    "norm": "GLOBURI",
    "clue": "Bile lucioase atârnate de crengile bradului.",
    "fact": "Cele mai vechi erau din sticlă suflată.",
    "r": 0,
    "c": 2,
    "dir": "D",
    "n": 1
   },
   {
    "text": "IARNĂ",
    "norm": "IARNA",
    "clue": "Anotimpul cu ceai fierbinte, fulgi și zile scurte.",
    "fact": "Lumina mai puțină iarna ne poate face mai obosiți.",
    "r": 0,
    "c": 6,
    "dir": "D",
    "n": 2
   },
   {
    "text": "SANIE",
    "norm": "SANIE",
    "clue": "Vehicul de iarnă; coboară dealul mult mai repede decât urci.",
    "fact": "Sania a fost mult timp un mijloc de transport.",
    "r": 2,
    "c": 10,
    "dir": "D",
    "n": 4
   },
   {
    "text": "COLINDE",
    "norm": "COLINDE",
    "clue": "Se cântă din ușă în ușă, înainte de Crăciun.",
    "fact": "Fiecare regiune are colindele ei.",
    "r": 4,
    "c": 4,
    "dir": "D",
    "n": 5
   },
   {
    "text": "CADOURI",
    "norm": "CADOURI",
    "clue": "Se ascund sub brad și se desfac cu entuziasm.",
    "fact": "Cadoul perfect e adesea cel făcut cu grijă, nu cel scump.",
    "r": 4,
    "c": 7,
    "dir": "D",
    "n": 6
   }
  ]
 },
 {
  "id": "spatiu",
  "title": "Spațiu și stele",
  "subtitle": "Priviri spre cer",
  "theme": "space",
  "category": "Știință și sport",
  "level": "Mediu",
  "rows": 12,
  "cols": 12,
  "entries": [
   {
    "text": "SATELIT",
    "norm": "SATELIT",
    "clue": "Orbitează în jurul unei planete; Luna e unul natural.",
    "fact": "Sateliții ne ajută la hărți și prognoza meteo.",
    "r": 0,
    "c": 5,
    "dir": "A",
    "n": 1
   },
   {
    "text": "PLANETĂ",
    "norm": "PLANETA",
    "clue": "Pământul e a treia de la Soare.",
    "fact": "Sistemul nostru solar are opt planete.",
    "r": 3,
    "c": 3,
    "dir": "A",
    "n": 5
   },
   {
    "text": "ASTRONAUT",
    "norm": "ASTRONAUT",
    "clue": "Poartă costum special și plutește în stația spațială.",
    "fact": "Stau câteva luni în spațiu.",
    "r": 6,
    "c": 3,
    "dir": "A",
    "n": 8
   },
   {
    "text": "GALAXIE",
    "norm": "GALAXIE",
    "clue": "Calea Lactee este cea în care trăim.",
    "fact": "Universul are miliarde de galaxii.",
    "r": 11,
    "c": 0,
    "dir": "A",
    "n": 9
   },
   {
    "text": "STEA",
    "norm": "STEA",
    "clue": "Soarele este cea mai apropiată de noi.",
    "fact": "Stelele noaptea sunt Soare îndepărtate.",
    "r": 0,
    "c": 5,
    "dir": "D",
    "n": 1
   },
   {
    "text": "TELESCOP",
    "norm": "TELESCOP",
    "clue": "Apropie cerul; Galileo l-a îndreptat spre stele în 1609.",
    "fact": "Galileo a văzut cu el sateliții lui Jupiter.",
    "r": 0,
    "c": 7,
    "dir": "D",
    "n": 2
   },
   {
    "text": "LUNĂ",
    "norm": "LUNA",
    "clue": "Înconjoară Pământul și influențează mareele.",
    "fact": "Are mereu aceeași față spre noi.",
    "r": 0,
    "c": 9,
    "dir": "D",
    "n": 3
   },
   {
    "text": "ORBITĂ",
    "norm": "ORBITA",
    "clue": "Drumul pe care îl urmează un corp în jurul altuia.",
    "fact": "Pământul își face orbita în jurul Soarelui în aproximativ un an.",
    "r": 2,
    "c": 11,
    "dir": "D",
    "n": 4
   },
   {
    "text": "RACHETĂ",
    "norm": "RACHETA",
    "clue": "Pleacă de pe Pământ în urma unei numărători inverse.",
    "fact": "Lansarea ei începe cu o numărătoare de la zece.",
    "r": 5,
    "c": 3,
    "dir": "D",
    "n": 6
   },
   {
    "text": "COMETĂ",
    "norm": "COMETA",
    "clue": "Bulgăre de gheață și praf; când se apropie de Soare, i se face coadă.",
    "fact": "Cometa Halley se vede o dată la aproximativ 76 de ani.",
    "r": 6,
    "c": 1,
    "dir": "D",
    "n": 7
   }
  ]
 },
 {
  "id": "anotimpuri",
  "title": "Cele patru anotimpuri",
  "subtitle": "Cu ploaie, soare și frunze",
  "theme": "nature",
  "category": "Sărbători și anotimpuri",
  "level": "Ușor",
  "rows": 11,
  "cols": 11,
  "entries": [
   {
    "text": "VÂNT",
    "norm": "VANT",
    "clue": "Nu-l vezi, dar îți ciufulește părul.",
    "fact": "Poate fi folosit pentru a produce energie.",
    "r": 1,
    "c": 5,
    "dir": "A",
    "n": 3
   },
   {
    "text": "PRIMĂVARĂ",
    "norm": "PRIMAVARA",
    "clue": "Anotimpul în care natura se trezește, la fel și alergiile.",
    "fact": "Începe oficial în luna martie.",
    "r": 3,
    "c": 0,
    "dir": "A",
    "n": 6
   },
   {
    "text": "FRUNZE",
    "norm": "FRUNZE",
    "clue": "Cad în toamnă și foșnesc sub pași.",
    "fact": "Frunzele verzi captează lumina soarelui.",
    "r": 5,
    "c": 5,
    "dir": "A",
    "n": 7
   },
   {
    "text": "RÂU",
    "norm": "RAU",
    "clue": "Curge de la munte la mare, cu pietre și pești.",
    "fact": "Apa lui ajunge, în cele din urmă, la mare.",
    "r": 9,
    "c": 5,
    "dir": "A",
    "n": 8
   },
   {
    "text": "MUNTE",
    "norm": "MUNTE",
    "clue": "Se urcă pas cu pas, iar priveliștea merită efortul.",
    "fact": "Aerul de munte este mai rece și mai rarefiat.",
    "r": 10,
    "c": 1,
    "dir": "A",
    "n": 9
   },
   {
    "text": "PĂDURE",
    "norm": "PADURE",
    "clue": "Plină de copaci, ciuperci și liniște.",
    "fact": "O plimbare prin pădure poate relaxa.",
    "r": 0,
    "c": 10,
    "dir": "D",
    "n": 1
   },
   {
    "text": "CURCUBEU",
    "norm": "CURCUBEU",
    "clue": "Apare când ploaia întâlnește soarele, în șapte culori.",
    "fact": "Îl vezi cu soarele în spate.",
    "r": 1,
    "c": 1,
    "dir": "D",
    "n": 2
   },
   {
    "text": "TOAMNĂ",
    "norm": "TOAMNA",
    "clue": "Frunzele devin galbene, roșii și maro, iar ceaiul revine în program.",
    "fact": "Este anotimpul recoltelor.",
    "r": 1,
    "c": 8,
    "dir": "D",
    "n": 4
   },
   {
    "text": "UMBRELĂ",
    "norm": "UMBRELA",
    "clue": "O uiți acasă exact când plouă.",
    "fact": "A fost inventată inițial pentru soare.",
    "r": 2,
    "c": 3,
    "dir": "D",
    "n": 5
   },
   {
    "text": "FLOARE",
    "norm": "FLOARE",
    "clue": "Se deschide primăvara și atrage albinele.",
    "fact": "Albinele ajută la polenizare.",
    "r": 5,
    "c": 5,
    "dir": "D",
    "n": 7
   }
  ]
 },
 {
  "id": "sport",
  "title": "Mișcare și sport",
  "subtitle": "Pe teren sau în sufragerie",
  "theme": "sport",
  "category": "Știință și sport",
  "level": "Mediu",
  "rows": 12,
  "cols": 12,
  "entries": [
   {
    "text": "ARBITRU",
    "norm": "ARBITRU",
    "clue": "Are fluier și ultimul cuvânt, chiar dacă nu mulțumește pe toți.",
    "fact": "Fără el, un meci ar fi mult mai confuz.",
    "r": 1,
    "c": 4,
    "dir": "A",
    "n": 2
   },
   {
    "text": "TENIS",
    "norm": "TENIS",
    "clue": "Se joacă cu rachetă, minge și un fileu la mijloc.",
    "fact": "Meciurile pot dura câteva ore.",
    "r": 2,
    "c": 0,
    "dir": "A",
    "n": 4
   },
   {
    "text": "YOGA",
    "norm": "YOGA",
    "clue": "Respirație, echilibru și posturi pe covoraș.",
    "fact": "A apărut în India, acum mii de ani.",
    "r": 3,
    "c": 6,
    "dir": "A",
    "n": 5
   },
   {
    "text": "ANTRENOR",
    "norm": "ANTRENOR",
    "clue": "Îți spune ce să exersezi și când să te odihnești.",
    "fact": "Odihna face parte din antrenament.",
    "r": 6,
    "c": 2,
    "dir": "A",
    "n": 8
   },
   {
    "text": "BICICLETĂ",
    "norm": "BICICLETA",
    "clue": "Două roți, pedale și vânt în față.",
    "fact": "Pedalatul ușor e bun pentru inimă.",
    "r": 10,
    "c": 3,
    "dir": "A",
    "n": 10
   },
   {
    "text": "BASCHET",
    "norm": "BASCHET",
    "clue": "Mingea intră în coș, iar echipa sărbătorește.",
    "fact": "A fost inventat în 1891.",
    "r": 0,
    "c": 4,
    "dir": "D",
    "n": 1
   },
   {
    "text": "ÎNOT",
    "norm": "INOT",
    "clue": "Sport în apă; la bazin, mereu cu cască și ochelari.",
    "fact": "Este considerat un sport blând cu articulațiile.",
    "r": 1,
    "c": 7,
    "dir": "D",
    "n": 3
   },
   {
    "text": "ALERGARE",
    "norm": "ALERGARE",
    "clue": "Un pas după altul, de la plimbare ușoară la maraton.",
    "fact": "Mulți încep cu intervale scurte de alergare și mers.",
    "r": 3,
    "c": 9,
    "dir": "D",
    "n": 6
   },
   {
    "text": "MEDALIE",
    "norm": "MEDALIE",
    "clue": "Se primește pe podium, de aur, argint sau bronz.",
    "fact": "La Jocurile Olimpice se acordă trei medalii pe probă.",
    "r": 5,
    "c": 6,
    "dir": "D",
    "n": 7
   },
   {
    "text": "FOTBAL",
    "norm": "FOTBAL",
    "clue": "Cel mai popular sport din lume; se joacă cu un singur balon.",
    "fact": "Se joacă în peste 200 de țări.",
    "r": 6,
    "c": 11,
    "dir": "D",
    "n": 9
   }
  ]
 }
]

export default puzzles
