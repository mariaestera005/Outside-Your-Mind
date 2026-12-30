import { useState, useRef, useEffect } from 'react'
import { ROWS, COLS, TYPES, makeBoard, toGrid, findMatches, findMoves, settle } from './matchLogic.js'
import './games.css'

// Pietricele: potrivește 3 sau mai multe la fel. Fără timp, fără mutări limitate și fără „game over".
// Fiecare culoare are și o formă diferită, ca să se deosebească ușor.

const GEMS = [
  { name: 'perlă roz', c1: '#ffb3ba', c2: '#ff8fa0' },
  { name: 'cristal piersică', c1: '#ffd9b3', c2: '#ffb877' },
  { name: 'mentă', c1: '#bdf0d6', c2: '#7fd6ae' },
  { name: 'picătură albastră', c1: '#b5e4f7', c2: '#6cc3e6' },
  { name: 'stea liliachie', c1: '#d9c4f2', c2: '#b394e0' },
  { name: 'miere', c1: '#fff0a8', c2: '#ffd54f' },
]

const SHAPES = [
  <circle key="0" cx="20" cy="20" r="15" />,
  <path key="1" d="M20 4 L35 20 L20 36 L5 20 Z" />,
  <path key="2" d="M20 4 L33 12 L33 28 L20 36 L7 28 L7 12 Z" />,
  <path key="3" d="M20 4 C 30 17, 34 22, 34 26 A14 14 0 0 1 6 26 C 6 22, 10 17, 20 4 Z" />,
  <path key="4" d="M20 4 L24.6 14.6 L36 15.8 L27.4 23.4 L30 34.6 L20 28.8 L10 34.6 L12.6 23.4 L4 15.8 L15.4 14.6 Z" />,
  <rect key="5" x="6" y="6" width="28" height="28" rx="9" />,
]

const sleep = (ms) => new Promise((resolve) => setTimeout(resolve, ms))

const CALM_MESSAGES = [
  'Respiră adânc. Nu te grăbești nicăieri.',
  'Mută în ritmul tău. Nu există mutare greșită.',
  'Umerii jos, maxilarul relaxat.',
  'Fiecare potrivire e o mică pauză.',
]

function Gem({ type }) {
  const g = GEMS[type]
  const id = `gem-${type}`
  return (
    <svg viewBox="0 0 40 40" className="mg-gem" aria-hidden="true">
      <defs>
        <linearGradient id={id} x1="0" y1="0" x2="1" y2="1">
          <stop offset="0%" stopColor={g.c1} />
          <stop offset="100%" stopColor={g.c2} />
        </linearGradient>
      </defs>
      <g fill={`url(#${id})`} stroke="rgba(255,255,255,0.85)" strokeWidth="1.4" strokeLinejoin="round">{SHAPES[type]}</g>
      <ellipse cx="14.5" cy="13" rx="5.5" ry="2.8" fill="rgba(255,255,255,0.65)" transform="rotate(-30 14.5 13)" />
    </svg>
  )
}

function MatchGame() {
  const [tiles, setTilesState] = useState(() => makeBoard())
  const tilesRef = useRef(tiles)
  const busy = useRef(false)
  const alive = useRef(true)
  const boardRef = useRef(null)
  const press = useRef(null)
  const [selected, setSelected] = useState(null)
  const [hint, setHint] = useState([])
  const [collected, setCollected] = useState(() => Array(TYPES).fill(0))
  const [message, setMessage] = useState(CALM_MESSAGES[0])
  const [showInfo, setShowInfo] = useState(false)

  useEffect(() => () => { alive.current = false }, [])

  // Dacă pietricelele sugerate nu se văd pe ecran, derulăm până la ele
  useEffect(() => {
    if (hint.length) boardRef.current?.querySelector('.mg-tile.hint')?.scrollIntoView({ block: 'nearest', behavior: 'smooth' })
  }, [hint])

  function setTiles(next) {
    tilesRef.current = next
    setTilesState(next)
  }

  async function resolveAll() {
    let chain = 0
    while (alive.current) {
      const matches = findMatches(toGrid(tilesRef.current))
      if (matches.size === 0) break
      chain++
      const gone = tilesRef.current.filter((t) => matches.has(t.id))
      setCollected((prev) => {
        const next = prev.slice()
        for (const t of gone) next[t.type]++
        return next
      })
      setTiles(tilesRef.current.map((t) => (matches.has(t.id) ? { ...t, clearing: true } : t)))
      await sleep(340)
      const rest = tilesRef.current.filter((t) => !t.clearing)
      const { dropped, spawned } = settle(rest)
      // 1) cele rămase cad, cele noi stau deasupra tablei
      setTiles([...dropped, ...spawned.map(({ finalRow, ...t }) => t)])
      await sleep(40)
      // 2) cele noi coboară la locul lor
      setTiles([...dropped, ...spawned.map(({ finalRow, ...t }) => ({ ...t, r: finalRow }))])
      await sleep(420)
    }
    if (!alive.current) return
    if (chain >= 2) setMessage('Cascadă! Se așază singure, ca frunzele.')
    // Dacă nu mai există nicio mutare, amestecăm blând, ca să nu rămâi blocat(ă)
    if (findMoves(toGrid(tilesRef.current)).length === 0) {
      setMessage('Am amestecat pietricelele, ca să ai mutări noi.')
      setTiles(tilesRef.current.map((t) => ({ ...t, clearing: true })))
      await sleep(340)
      if (alive.current) setTiles(makeBoard())
    }
  }

  async function trySwap(a, b) {
    busy.current = true
    setSelected(null)
    setHint([])
    const swapped = tilesRef.current.map((t) => (t.id === a.id ? { ...t, r: b.r, c: b.c } : t.id === b.id ? { ...t, r: a.r, c: a.c } : t))
    setTiles(swapped)
    await sleep(240)
    if (findMatches(toGrid(swapped)).size === 0) {
      setTiles(swapped.map((t) => (t.id === a.id ? { ...t, r: a.r, c: a.c } : t.id === b.id ? { ...t, r: b.r, c: b.c } : t)))
      await sleep(240)
      if (alive.current) setMessage('Nu se potrivește. Încearcă altă mutare, fără grabă.')
    } else {
      setMessage(CALM_MESSAGES[Math.floor(Math.random() * CALM_MESSAGES.length)])
      await resolveAll()
    }
    busy.current = false
  }

  function clickTile(tile) {
    if (busy.current) return
    if (selected === null) return setSelected(tile.id)
    if (selected === tile.id) return setSelected(null)
    const first = tilesRef.current.find((t) => t.id === selected)
    if (first && Math.abs(first.r - tile.r) + Math.abs(first.c - tile.c) === 1) trySwap(first, tile)
    else setSelected(tile.id)
  }

  // Click sau glisare (swipe) pe pietricică, ca pe telefon
  function onPointerDown(e) {
    const el = e.target.closest('[data-tile]')
    press.current = el ? { id: Number(el.dataset.tile), x: e.clientX, y: e.clientY } : null
  }
  function onPointerUp(e) {
    const start = press.current
    press.current = null
    if (!start || busy.current) return
    const tile = tilesRef.current.find((t) => t.id === start.id)
    if (!tile) return
    const dx = e.clientX - start.x
    const dy = e.clientY - start.y
    if (Math.max(Math.abs(dx), Math.abs(dy)) < 22) return clickTile(tile)
    const horizontal = Math.abs(dx) > Math.abs(dy)
    const r = tile.r + (horizontal ? 0 : dy > 0 ? 1 : -1)
    const c = tile.c + (horizontal ? (dx > 0 ? 1 : -1) : 0)
    const other = toGrid(tilesRef.current)[r]?.[c]
    if (other) trySwap(tile, other)
  }

  function showHint() {
    if (busy.current) return
    const moves = findMoves(toGrid(tilesRef.current))
    if (moves.length === 0) return
    setSelected(null)
    setHint(moves[0]) // rămâne pe tablă până faci o mutare
    setMessage('Schimbă între ele cele două pietricele încercuite.')
  }

  function newGame() {
    if (busy.current) return
    setTiles(makeBoard())
    setSelected(null)
    setHint([])
    setCollected(Array(TYPES).fill(0))
    setMessage(CALM_MESSAGES[0])
  }

  const total = collected.reduce((a, b) => a + b, 0)

  return (
    <div className="mg game-wide">
      <div className="mg-top">
        <div>
          <p className="mg-sub">Potrivește 3 sau mai multe la fel. Fără timp, fără mutări limitate, fără „game over".</p>
        </div>
        <div className="mg-actions">
          <button className="ghost-btn" onClick={showHint}>Sugestie</button>
          <button className="ghost-btn" onClick={newGame}>Joc nou</button>
        </div>
      </div>

      <p className="mg-message" aria-live="polite">{message}</p>

      <div className="mg-layout">
        <div
          ref={boardRef}
          className="mg-board"
          style={{ '--cols': COLS, '--rows': ROWS }}
          onPointerDown={onPointerDown}
          onPointerUp={onPointerUp}
          onPointerCancel={() => { press.current = null }}
        >
          {tiles.map((t) => {
            const classes = ['mg-tile']
            if (t.clearing) classes.push('clearing')
            if (selected === t.id) classes.push('selected')
            if (hint.includes(t.id)) classes.push('hint')
            return (
              <div
                key={t.id}
                data-tile={t.id}
                className={classes.join(' ')}
                style={{ '--r': t.r, '--c': t.c }}
                role="button"
                aria-label={`${GEMS[t.type].name}, rând ${t.r + 1}, coloană ${t.c + 1}`}
              >
                <Gem type={t.type} />
              </div>
            )
          })}
        </div>

        <aside className="mg-side">
          <h4>Colecția ta</h4>
          <ul className="mg-collection">
            {GEMS.map((g, i) => (
              <li key={g.name}>
                <svg viewBox="0 0 40 40" aria-hidden="true">
                  <defs>
                    <linearGradient id={`col-${i}`} x1="0" y1="0" x2="1" y2="1">
                      <stop offset="0%" stopColor={g.c1} /><stop offset="100%" stopColor={g.c2} />
                    </linearGradient>
                  </defs>
                  <g fill={`url(#col-${i})`} stroke="rgba(255,255,255,0.85)" strokeWidth="1.4" strokeLinejoin="round">{SHAPES[i]}</g>
                </svg>
                <span>{collected[i]}</span>
              </li>
            ))}
          </ul>
          <p className="mg-total">{total} pietricele adunate</p>
          <button className="link-btn" onClick={() => setShowInfo(!showInfo)} aria-expanded={showInfo}>De ce un joc ca acesta?</button>
          {showInfo && (
            <p className="mg-info">
              Într-un studiu randomizat din 2009 (Russoniello și colegii, East Carolina University), persoanele care au jucat jocuri
              casual de tip Bejeweled au raportat mai puțină tensiune și stres, iar ritmul inimii a arătat semne de relaxare.
              Nu înlocuiește sprijinul unui specialist, dar poate fi o pauză blândă.
            </p>
          )}
        </aside>
      </div>
    </div>
  )
}

export default MatchGame
