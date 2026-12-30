// Logica Sudoku: generare, verificare. Tabla e un vector de 81 de numere (0 = căsuță goală).

export const LEVELS = [
  { id: 'easy', label: 'Ușor', clues: 42 },
  { id: 'medium', label: 'Mediu', clues: 34 },
  { id: 'hard', label: 'Greu', clues: 28 },
]

function shuffle(list) {
  const copy = [...list]
  for (let i = copy.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1))
    ;[copy[i], copy[j]] = [copy[j], copy[i]]
  }
  return copy
}

// true dacă cele două căsuțe sunt pe același rând, coloană sau pătrat 3x3
export function sees(a, b) {
  const ra = Math.floor(a / 9), ca = a % 9
  const rb = Math.floor(b / 9), cb = b % 9
  return a !== b && (ra === rb || ca === cb || (Math.floor(ra / 3) === Math.floor(rb / 3) && Math.floor(ca / 3) === Math.floor(cb / 3)))
}

const PEERS = Array.from({ length: 81 }, (_, a) => Array.from({ length: 81 }, (_, b) => b).filter((b) => sees(a, b)))

function candidates(grid, i) {
  const used = new Set(PEERS[i].map((p) => grid[p]))
  return [1, 2, 3, 4, 5, 6, 7, 8, 9].filter((n) => !used.has(n))
}

// Căsuța goală cu cele mai puține variante (face căutarea rapidă)
function nextCell(grid) {
  let best = null
  for (let i = 0; i < 81; i++) {
    if (grid[i]) continue
    const options = candidates(grid, i)
    if (!best || options.length < best.options.length) best = { i, options }
    if (options.length < 2) break
  }
  return best
}

function fill(grid) {
  const cell = nextCell(grid)
  if (!cell) return true
  for (const n of shuffle(cell.options)) {
    grid[cell.i] = n
    if (fill(grid)) return true
  }
  grid[cell.i] = 0
  return false
}

// Numără soluțiile, dar se oprește la `limit`
export function countSolutions(grid, limit = 2) {
  const cell = nextCell(grid)
  if (!cell) return 1
  let total = 0
  for (const n of cell.options) {
    grid[cell.i] = n
    total += countSolutions(grid, limit - total)
    if (total >= limit) break
  }
  grid[cell.i] = 0
  return total
}

// Pornește de la o tablă completă și scoate numere cât timp soluția rămâne unică
export function generate(clues) {
  const solution = Array(81).fill(0)
  fill(solution)
  const puzzle = [...solution]
  let filled = 81
  for (const i of shuffle([...puzzle.keys()])) {
    if (filled <= clues) break
    const value = puzzle[i]
    puzzle[i] = 0
    if (countSolutions([...puzzle]) === 1) filled--
    else puzzle[i] = value
  }
  return { puzzle, solution }
}
