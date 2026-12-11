// Logica jocului "Pian magic" (fără desen, ca să fie ușor de înțeles și de testat).
// Ideea: plăci care cad pe 4 coloane. Apeși mereu pe placa cea mai de jos.
// Dacă apeși greșit sau lași o placă să cadă, pierzi o viață.

export const COLS = 4        // numărul de coloane
export const W = 320         // lățimea tablei (în pixeli logici)
export const H = 480         // înălțimea tablei
export const TILE_H = 120    // înălțimea unei plăci
export const LIVES = 3

// Starea unui joc nou
// speed = cât de repede cad plăcile față de normal (1 = normal; vine din categoria melodiei)
export function newGame(speed = 1) {
  return { tiles: [], score: 0, lives: LIVES, speed }
}

// Cât de repede cad plăcile (pixeli pe secundă): încep lent și accelerează puțin, până la o limită
export function speedFor(score) {
  return Math.min(140 + score * 4, 380)
}

// Placa pe care trebuie s-o apeși acum: cea mai de jos care nu a fost nici apăsată, nici ratată
export function lowestTile(game) {
  let best = null
  for (const t of game.tiles) {
    if (t.state === 'new' && (best === null || t.y > best.y)) best = t
  }
  return best
}

// Un pas de joc: mută plăcile în jos, adaugă plăci noi sus și numără plăcile ratate
export function step(game, dt, rand = Math.random) {
  const speed = speedFor(game.score) * game.speed
  for (const t of game.tiles) t.y += speed * dt

  // placă nouă când ultima a intrat complet pe tablă
  const last = game.tiles[game.tiles.length - 1]
  if (!last || last.y >= 0) {
    game.tiles.push({ col: Math.floor(rand() * COLS), y: -TILE_H, state: 'new' })
  }

  // placa a ieșit jos fără să fie apăsată => ratată
  let missed = 0
  for (const t of game.tiles) {
    if (t.state === 'new' && t.y >= H) {
      t.state = 'missed'
      game.lives--
      missed++
    }
  }
  // curățăm plăcile care au ieșit din tablă
  game.tiles = game.tiles.filter((t) => t.y < H + TILE_H)
  return missed
}

// Apăsare pe o coloană. Întoarce 'hit' sau 'wrong'
export function tap(game, col) {
  const t = lowestTile(game)
  if (!t || t.col !== col) {
    game.lives--
    return 'wrong'
  }
  t.state = 'hit'
  game.score++
  return 'hit'
}

export const isOver = (game) => game.lives <= 0
