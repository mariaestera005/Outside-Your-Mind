// Melodiile pentru "Pian magic", grupate pe stări.
// O melodie e o listă de numere = câte semitonuri sunt față de nota Do din mijlocul pianului (0 = Do, 2 = Re, 4 = Mi, 7 = Sol, 12 = Do octava următoare).
// Poți adăuga ușor propriile melodii originale: doar scrii o listă nouă de numere.
// Melodiile "Domeniu public" sunt vechi (compozitori clasici / cântece tradiționale), deci pot fi folosite liber.
// "Original" = compuse pentru acest proiect, în stil pop. Melodiile sunt simplificate.
// speed = cât de repede cad plăcile (1 = normal).

export const CATEGORIES = [
  {
    id: 'relax', label: 'Relaxante', emoji: '🌙', speed: 0.8,
    songs: [
      { id: 'brahms', title: 'Cântec de leagăn', by: 'Brahms · domeniu public', notes: [4, 4, 7, 4, 4, 7, 4, 7, 12, 11, 9, 9, 7, 2, 4, 5, 2, 2, 4, 5, 2, 5, 11, 9, 7, 12] },
      { id: 'greensleeves', title: 'Greensleeves', by: 'Tradițional · domeniu public', notes: [9, 12, 14, 16, 17, 16, 14, 11, 7, 9, 11, 12, 9, 9, 8, 9, 11, 8, 4] },
      { id: 'elise', title: 'Pentru Elise', by: 'Beethoven · domeniu public', notes: [16, 15, 16, 15, 16, 11, 14, 12, 9, 0, 4, 9, 11, 4, 8, 11, 12] },
      { id: 'seara', title: 'Lumină de seară', by: 'Original', notes: [4, 7, 9, 7, 4, 2, 0, 2, 4, 7, 4, 2, 0, -3, 0, 2, 4, 7, 9, 12, 9, 7, 4, 7, 4, 2, 0] },
    ],
  },
  {
    id: 'mood', label: 'Mood lifting', emoji: '🌅', speed: 1,
    songs: [
      { id: 'oda', title: 'Oda bucuriei', by: 'Beethoven · domeniu public', notes: [4, 4, 5, 7, 7, 5, 4, 2, 0, 0, 2, 4, 4, 2, 2, 4, 4, 5, 7, 7, 5, 4, 2, 0, 0, 2, 4, 2, 0, 0] },
      { id: 'canon', title: 'Canon în Re', by: 'Pachelbel · domeniu public', notes: [16, 14, 12, 11, 9, 7, 9, 11, 12, 11, 9, 7, 5, 4, 5, 2] },
      { id: 'rasarit', title: 'Răsărit', by: 'Original', notes: [0, 2, 4, 7, 9, 7, 4, 7, 9, 12, 9, 7, 4, 2, 4, 7, 5, 7, 9, 12, 14, 12, 9, 7] },
    ],
  },
  {
    id: 'happy', label: 'Fericite', emoji: '☀️', speed: 1,
    songs: [
      { id: 'jingle', title: 'Jingle Bells', by: 'Pierpont · domeniu public', notes: [4, 4, 4, 4, 4, 4, 4, 7, 0, 2, 4, 5, 5, 5, 5, 5, 4, 4, 4, 4, 2, 2, 4, 2, 7] },
      { id: 'saints', title: 'Când sfinții pornesc la drum', by: 'Tradițional · domeniu public', notes: [0, 4, 5, 7, 0, 4, 5, 7, 0, 4, 5, 7, 4, 0, 4, 2] },
      { id: 'zambet', title: 'Zâmbet', by: 'Original', notes: [0, 4, 4, 7, 4, 0, 2, 5, 5, 9, 5, 2, 4, 7, 7, 11, 7, 4, 5, 9, 12, 9, 7, 4, 2, 0] },
    ],
  },
  {
    id: 'energy', label: 'Energizante', emoji: '⚡', speed: 1.25,
    songs: [
      { id: 'nachtmusik', title: 'Mica serenadă nocturnă', by: 'Mozart · domeniu public', notes: [7, 2, 7, 2, 7, 2, 7, 11, 14, 12, 9, 12, 9, 12, 9, 6, 9, 2] },
      { id: 'beethoven5', title: 'Simfonia a 5-a (motivul)', by: 'Beethoven · domeniu public', notes: [7, 7, 7, 3, 5, 5, 5, 2, 7, 7, 7, 3, 5, 5, 5, 2] },
      { id: 'pas', title: 'Pas în față', by: 'Original', notes: [0, 4, 7, 12, 7, 4, 0, 4, 7, 12, 14, 12, 7, 9, 5, 9, 12, 17, 12, 9, 5, 7, 4, 7, 11, 14, 11, 7] },
    ],
  },
]
