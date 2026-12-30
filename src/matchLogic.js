// Logica jocului „Pietricele": tabla, potrivirile și mutările posibile.
// E separată de ecran ca să poată fi testată fără browser.

export const ROWS = 8
export const COLS = 8
export const TYPES = 6

let nextId = 1
export const newId = () => nextId++
export const randomType = () => Math.floor(Math.random() * TYPES)

// Din lista de pietricele face o matrice [rând][coloană]; ignoră cele care dispar sau sunt deasupra tablei
export function toGrid(tiles) {
  const grid = Array.from({ length: ROWS }, () => Array(COLS).fill(null))
  for (const t of tiles) {
    if (!t.clearing && t.r >= 0 && t.r < ROWS && t.c >= 0 && t.c < COLS) grid[t.r][t.c] = t
  }
  return grid
}

// Id-urile tuturor pietricelelor aflate în linii de cel puțin 3 la fel (orizontal sau vertical)
export function findMatches(grid) {
  const found = new Set()
  for (let r = 0; r < ROWS; r++) {
    let run = 1
    for (let c = 1; c <= COLS; c++) {
      const same = c < COLS && grid[r][c] && grid[r][c - 1] && grid[r][c].type === grid[r][c - 1].type
      if (same) run++
      else {
        if (run >= 3) for (let k = 1; k <= run; k++) found.add(grid[r][c - k].id)
        run = 1
      }
    }
  }
  for (let c = 0; c < COLS; c++) {
    let run = 1
    for (let r = 1; r <= ROWS; r++) {
      const same = r < ROWS && grid[r][c] && grid[r - 1][c] && grid[r][c].type === grid[r - 1][c].type
      if (same) run++
      else {
        if (run >= 3) for (let k = 1; k <= run; k++) found.add(grid[r - k][c].id)
        run = 1
      }
    }
  }
  return found
}

// Toate mutările (schimbul a două pietricele vecine) care produc o potrivire
export function findMoves(grid) {
  const moves = []
  const test = (r1, c1, r2, c2) => {
    const a = grid[r1][c1]
    const b = grid[r2][c2]
    if (!a || !b || a.type === b.type) return
    const copy = grid.map((row) => row.slice())
    copy[r1][c1] = { ...b }
    copy[r2][c2] = { ...a }
    if (findMatches(copy).size > 0) moves.push([a.id, b.id])
  }
  for (let r = 0; r < ROWS; r++) {
    for (let c = 0; c < COLS; c++) {
      if (c + 1 < COLS) test(r, c, r, c + 1)
      if (r + 1 < ROWS) test(r, c, r + 1, c)
    }
  }
  return moves
}

// Tablă nouă: fără potriviri de la început și cu cel puțin o mutare posibilă
export function makeBoard() {
  for (let attempt = 0; attempt < 100; attempt++) {
    const grid = Array.from({ length: ROWS }, () => Array(COLS).fill(null))
    for (let r = 0; r < ROWS; r++) {
      for (let c = 0; c < COLS; c++) {
        let type
        do {
          type = randomType()
        } while (
          (c >= 2 && grid[r][c - 1].type === type && grid[r][c - 2].type === type) ||
          (r >= 2 && grid[r - 1][c].type === type && grid[r - 2][c].type === type)
        )
        grid[r][c] = { id: newId(), type, r, c }
      }
    }
    if (findMoves(grid).length > 0) return grid.flat()
  }
  throw new Error('Nu am putut genera tabla')
}

// După ce dispar pietricelele: cele de deasupra cad, iar locurile rămase libere primesc pietricele noi,
// care pornesc de deasupra tablei. Întoarce { dropped, spawned }: pozițiile finale și cele de start.
export function settle(tiles) {
  const dropped = []
  const spawned = []
  for (let c = 0; c < COLS; c++) {
    const column = tiles.filter((t) => t.c === c).sort((a, b) => b.r - a.r) // de jos în sus
    let row = ROWS - 1
    for (const t of column) dropped.push({ ...t, r: row-- })
    const missing = row + 1
    for (let k = 0; k < missing; k++) {
      const finalRow = row - k
      spawned.push({ id: newId(), type: randomType(), c, r: finalRow - missing, finalRow })
    }
  }
  return { dropped, spawned }
}
