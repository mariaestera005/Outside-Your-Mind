import { useState, useEffect, useMemo, useRef } from 'react'
import puzzles from './crosswordData.js'
import './games.css'

// Integrame: 15 puzzle-uri cu teme diferite, alese după categorii, indicii, ajutor, grădină care înflorește
// și, la finalul fiecărui puzzle, secțiunea cu răspunsurile.

const STORAGE_KEY = 'oym_crossword_v1'
const key = (r, c) => `${r},${c}`
const dirVec = (dir) => (dir === 'A' ? [0, 1] : [1, 0])
const DIR_LABEL = { A: 'Pe orizontală', D: 'Pe verticală' }

// "ă", "ț", "Î" etc. se scriu în grilă ca A, T, I
function normalizeLetter(ch) {
  const n = ch.normalize('NFD').replace(/[̀-ͯ]/g, '').toUpperCase()
  return /^[A-Z]$/.test(n) ? n : ''
}

function loadSaved() {
  try { return JSON.parse(localStorage.getItem(STORAGE_KEY)) || {} } catch { return {} }
}
function persist(all) {
  try { localStorage.setItem(STORAGE_KEY, JSON.stringify(all)) } catch {}
}

const cellsOf = (e) => {
  const [dr, dc] = dirVec(e.dir)
  return Array.from({ length: e.norm.length }, (_, i) => [e.r + i * dr, e.c + i * dc])
}

// Floarea care înflorește când rezolvi un cuvânt
function Flower({ bloomed }) {
  return (
    <svg viewBox="0 0 40 40" className={bloomed ? 'cw-flower bloom' : 'cw-flower'} aria-hidden="true">
      {bloomed && [0, 60, 120, 180, 240, 300].map((a) => (
        <ellipse key={a} cx="20" cy="9.5" rx="5" ry="9" transform={`rotate(${a} 20 20)`} fill="currentColor" opacity="0.88" />
      ))}
      <circle cx="20" cy="20" r={bloomed ? 5.5 : 4} fill={bloomed ? '#ffd166' : '#cfc6c0'} />
    </svg>
  )
}

// Decorații discrete în colțuri, diferite pentru fiecare temă
function Decor({ theme }) {
  if (theme === 'calm') {
    return (
      <svg className="cw-decor" viewBox="0 0 400 120" preserveAspectRatio="none" aria-hidden="true">
        <path d="M0 70 Q50 40 100 70 T200 70 T300 70 T400 70 V120 H0Z" fill="currentColor" opacity="0.10" />
        <path d="M0 90 Q50 62 100 90 T200 90 T300 90 T400 90 V120 H0Z" fill="currentColor" opacity="0.12" />
        <circle cx="350" cy="28" r="16" fill="#ffd166" opacity="0.55" />
      </svg>
    )
  }
  if (theme === 'emotions') {
    return (
      <svg className="cw-decor" viewBox="0 0 400 120" preserveAspectRatio="none" aria-hidden="true">
        {[[40, 80, 22], [110, 50, 10], [190, 90, 16], [280, 60, 24], [350, 95, 12], [240, 25, 8], [70, 20, 8]].map(([x, y, r], i) => (
          <circle key={i} cx={x} cy={y} r={r} fill="currentColor" opacity={0.07 + (i % 3) * 0.04} />
        ))}
      </svg>
    )
  }
  const dots = (list, shape) => (
    <svg className="cw-decor" viewBox="0 0 400 120" preserveAspectRatio="none" aria-hidden="true">
      {list.map(([x, y, s], i) => shape(x, y, s, i))}
    </svg>
  )
  const spread = [[30, 95, 1], [95, 60, 0.7], [160, 100, 1.2], [235, 70, 0.8], [300, 98, 1.1], [365, 62, 0.9], [200, 30, 0.6], [50, 25, 0.6]]
  if (theme === 'kitchen') {
    return dots(spread, (x, y, s, i) => <g key={i} transform={`translate(${x} ${y}) scale(${s})`} fill="currentColor" opacity={0.1 + (i % 2) * 0.05}><circle r="18" /><circle r="9" fill="#fff" opacity="0.6" /></g>)
  }
  if (theme === 'animals') {
    return dots(spread, (x, y, s, i) => (
      <g key={i} transform={`translate(${x} ${y}) scale(${s}) rotate(${(i * 25) % 60 - 30})`} fill="currentColor" opacity={0.1 + (i % 2) * 0.05}>
        <ellipse cx="0" cy="6" rx="10" ry="8" /><circle cx="-10" cy="-6" r="4" /><circle cx="-3" cy="-11" r="4" /><circle cx="5" cy="-11" r="4" /><circle cx="12" cy="-5" r="4" />
      </g>
    ))
  }
  if (theme === 'geo') {
    return (
      <svg className="cw-decor" viewBox="0 0 400 120" preserveAspectRatio="none" aria-hidden="true">
        <path d="M0 120 L70 50 L120 95 L190 30 L260 100 L320 55 L400 110 V120Z" fill="currentColor" opacity="0.1" />
        <path d="M0 120 L60 85 L130 112 L210 70 L290 115 L360 85 L400 120Z" fill="currentColor" opacity="0.13" />
        <circle cx="330" cy="25" r="14" fill="#ffd166" opacity="0.6" />
      </svg>
    )
  }
  if (theme === 'fun') {
    return dots(spread, (x, y, s, i) => <path key={i} d="M0 -14 L4 -4 L14 -4 L6 3 L9 13 L0 7 L-9 13 L-6 3 L-14 -4 L-4 -4Z" transform={`translate(${x} ${y}) scale(${s}) rotate(${i * 20})`} fill="currentColor" opacity={0.1 + (i % 3) * 0.04} />)
  }
  if (theme === 'cinema') {
    return (
      <svg className="cw-decor" viewBox="0 0 400 120" preserveAspectRatio="none" aria-hidden="true">
        <rect x="0" y="92" width="400" height="28" fill="currentColor" opacity="0.1" />
        {Array.from({ length: 20 }, (_, i) => <rect key={i} x={8 + i * 20} y="99" width="10" height="14" rx="3" fill="#fff" opacity="0.7" />)}
      </svg>
    )
  }
  if (theme === 'winter') {
    return dots([[30, 30, 1], [90, 80, 0.7], [150, 40, 0.9], [220, 90, 1], [280, 35, 0.7], [340, 75, 1.1], [380, 25, 0.6], [120, 105, 0.6]], (x, y, s, i) => (
      <g key={i} transform={`translate(${x} ${y}) scale(${s})`} stroke="currentColor" strokeWidth="2" strokeLinecap="round" opacity="0.2">
        <line x1="-9" y1="0" x2="9" y2="0" /><line x1="-5" y1="-8" x2="5" y2="8" /><line x1="5" y1="-8" x2="-5" y2="8" />
      </g>
    ))
  }
  if (theme === 'space') {
    return dots([[20, 20, 2], [70, 90, 1.5], [120, 40, 2.5], [180, 100, 1.5], [230, 30, 2], [290, 80, 3], [340, 25, 1.5], [380, 95, 2.5], [150, 70, 1.2]], (x, y, s, i) => <circle key={i} cx={x} cy={y} r={s * 2} fill="currentColor" opacity={0.18 + (i % 3) * 0.08} />)
  }
  if (theme === 'sport') {
    return (
      <svg className="cw-decor" viewBox="0 0 400 120" preserveAspectRatio="none" aria-hidden="true">
        {[0, 1, 2, 3, 4, 5, 6, 7].map((i) => <rect key={i} x={i * 50} y="70" width="25" height="50" fill="currentColor" opacity={i % 2 ? 0.05 : 0.11} />)}
        <circle cx="340" cy="35" r="16" fill="none" stroke="currentColor" strokeWidth="3" opacity="0.25" />
      </svg>
    )
  }
  if (theme === 'nature') {
    return dots(spread, (x, y, s, i) => <path key={i} d="M0 0 C 14 -22, 38 -22, 52 0 C 38 22, 14 22, 0 0Z" transform={`translate(${x - 20} ${y}) rotate(${i * 37 - 60}) scale(${s * 0.8})`} fill="currentColor" opacity={0.09 + (i % 2) * 0.05} />)
  }
  return (
    <svg className="cw-decor" viewBox="0 0 400 120" preserveAspectRatio="none" aria-hidden="true">
      {[[30, 90, -30], [120, 100, 20], [220, 95, -15], [320, 100, 35], [380, 80, -40]].map(([x, y, a], i) => (
        <path key={i} d="M0 0 C 14 -22, 38 -22, 52 0 C 38 22, 14 22, 0 0Z" transform={`translate(${x} ${y}) rotate(${a})`} fill="currentColor" opacity={0.09 + (i % 2) * 0.05} />
      ))}
    </svg>
  )
}

function Puzzle({ puzzle, state, onChange }) {
  const { letters, revealed } = state
  const first = puzzle.entries[0]
  const [sel, setSel] = useState({ r: first.r, c: first.c })
  const [dir, setDir] = useState(first.dir)
  const [showWrong, setShowWrong] = useState(false)
  const [showAnswers, setShowAnswers] = useState(false)
  const inputRef = useRef(null)
  const wrongTimer = useRef(null)

  useEffect(() => () => clearTimeout(wrongTimer.current), [])

  // solution: litera corectă a fiecărei celule; at: ce cuvinte trec prin celulă; numbers: numerele de indiciu
  const { solution, at, numbers } = useMemo(() => {
    const solution = {}
    const at = {}
    const numbers = {}
    for (const e of puzzle.entries) {
      numbers[key(e.r, e.c)] = e.n
      cellsOf(e).forEach(([r, c], i) => {
        const k = key(r, c)
        solution[k] = e.norm[i]
        at[k] = { ...(at[k] || {}), [e.dir]: { entry: e, index: i } }
      })
    }
    return { solution, at, numbers }
  }, [puzzle])

  const entryDone = (e) => cellsOf(e).every(([r, c], i) => letters[key(r, c)] === e.norm[i])
  const doneIds = puzzle.entries.filter(entryDone).map((e) => e.dir + e.n)
  const solved = doneIds.length === puzzle.entries.length

  const here = at[key(sel.r, sel.c)]
  const hit = here && (here[dir] || here[dir === 'A' ? 'D' : 'A'])
  const active = hit ? hit.entry : null

  function update(newLetters, newRevealed = revealed) {
    onChange({ letters: newLetters, revealed: newRevealed })
  }

  // Celula de lângă cea selectată, în cuvântul activ (delta = +1 înainte, -1 înapoi)
  function neighbour(delta) {
    if (!active) return null
    const i = here[active.dir].index + delta
    if (i < 0 || i >= active.norm.length) return null
    const [dr, dc] = dirVec(active.dir)
    return { r: active.r + i * dr, c: active.c + i * dc }
  }

  function typeLetter(ch) {
    const k = key(sel.r, sel.c)
    if (!revealed[k]) update({ ...letters, [k]: ch })
    setShowWrong(false)
    const next = neighbour(1)
    if (next) setSel(next)
  }

  function backspace() {
    const k = key(sel.r, sel.c)
    if (letters[k] && !revealed[k]) {
      const copy = { ...letters }
      delete copy[k]
      update(copy)
      return
    }
    const prev = neighbour(-1)
    if (prev) {
      setSel(prev)
      const pk = key(prev.r, prev.c)
      if (letters[pk] && !revealed[pk]) {
        const copy = { ...letters }
        delete copy[pk]
        update(copy)
      }
    }
  }

  function moveArrow(dr, dc) {
    let r = sel.r + dr
    let c = sel.c + dc
    while (r >= 0 && c >= 0 && r < puzzle.rows && c < puzzle.cols) {
      const h = at[key(r, c)]
      if (h) {
        setSel({ r, c })
        const want = dr === 0 ? 'A' : 'D'
        if (h[want]) setDir(want)
        return
      }
      r += dr
      c += dc
    }
  }

  function selectEntry(e) {
    const cells = cellsOf(e)
    const target = cells.find(([r, c]) => !letters[key(r, c)]) || cells[0]
    setSel({ r: target[0], c: target[1] })
    setDir(e.dir)
    inputRef.current?.focus()
  }

  function jumpEntry(step) {
    const list = puzzle.entries
    const idx = active ? list.indexOf(active) : -1
    selectEntry(list[(idx + step + list.length) % list.length])
  }

  function onKeyDown(e) {
    if (e.ctrlKey || e.metaKey || e.altKey) return
    if (e.key === 'Backspace') { e.preventDefault(); backspace() }
    else if (e.key === 'Tab') { e.preventDefault(); jumpEntry(e.shiftKey ? -1 : 1) }
    else if (e.key === 'ArrowLeft') { e.preventDefault(); moveArrow(0, -1) }
    else if (e.key === 'ArrowRight') { e.preventDefault(); moveArrow(0, 1) }
    else if (e.key === 'ArrowUp') { e.preventDefault(); moveArrow(-1, 0) }
    else if (e.key === 'ArrowDown') { e.preventDefault(); moveArrow(1, 0) }
    else if (e.key === ' ' || e.key === 'Enter') { e.preventDefault(); if (here && here.A && here.D) setDir(dir === 'A' ? 'D' : 'A') }
    else if (e.key.length === 1) {
      e.preventDefault()
      const ch = normalizeLetter(e.key)
      if (ch) typeLetter(ch)
    }
  }

  // Rezervă pentru tastaturile de telefon, care nu trimit mereu evenimente de tastă obișnuite
  function onInput(e) {
    const value = e.target.value
    e.target.value = ''
    const ch = normalizeLetter(value.slice(-1))
    if (ch) typeLetter(ch)
  }

  function clickCell(r, c) {
    const h = at[key(r, c)]
    if (!h) return
    if (sel.r === r && sel.c === c && h.A && h.D) setDir(dir === 'A' ? 'D' : 'A')
    else {
      setSel({ r, c })
      if (!h[dir]) setDir(h.A ? 'A' : 'D')
    }
    inputRef.current?.focus()
  }

  function revealCells(cells) {
    const newLetters = { ...letters }
    const newRevealed = { ...revealed }
    for (const [r, c] of cells) {
      const k = key(r, c)
      newLetters[k] = solution[k]
      newRevealed[k] = true
    }
    update(newLetters, newRevealed)
    inputRef.current?.focus()
  }

  function flashWrong() {
    setShowWrong(true)
    clearTimeout(wrongTimer.current)
    wrongTimer.current = setTimeout(() => setShowWrong(false), 3500)
  }

  function restart() {
    if (window.confirm('Sigur vrei să începi din nou acest puzzle? Literele scrise se șterg.')) {
      onChange({ letters: {}, revealed: {} })
      setShowWrong(false)
    }
  }

  const doneSet = new Set(doneIds)
  const solvedCells = new Set()
  for (const e of puzzle.entries) if (doneSet.has(e.dir + e.n)) cellsOf(e).forEach(([r, c]) => solvedCells.add(key(r, c)))
  const activeCells = new Set(active ? cellsOf(active).map(([r, c]) => key(r, c)) : [])

  function renderGrid(readOnly) {
    const rows = []
    for (let r = 0; r < puzzle.rows; r++) {
      for (let c = 0; c < puzzle.cols; c++) {
        const k = key(r, c)
        if (!solution[k]) {
          rows.push(<div key={k} className="cw-cell empty" aria-hidden="true" />)
          continue
        }
        const letter = readOnly ? solution[k] : letters[k] || ''
        const classes = ['cw-cell', 'letter']
        if (!readOnly) {
          if (activeCells.has(k)) classes.push('in-word')
          if (sel.r === r && sel.c === c) classes.push('selected')
          if (solvedCells.has(k)) classes.push('solved')
          if (revealed[k]) classes.push('revealed')
          if (showWrong && letter && letter !== solution[k]) classes.push('wrong')
        } else classes.push('solved', 'static')
        rows.push(
          <div
            key={k}
            className={classes.join(' ')}
            onClick={readOnly ? undefined : () => clickCell(r, c)}
            role={readOnly ? undefined : 'button'}
            aria-label={readOnly ? undefined : `Rând ${r + 1}, coloană ${c + 1}${letter ? `, litera ${letter}` : ', gol'}`}
          >
            {numbers[k] && <span className="cw-num">{numbers[k]}</span>}
            <span className="cw-letter">{letter}</span>
          </div>
        )
      }
    }
    return (
      <div className={readOnly ? 'cw-grid mini' : 'cw-grid'} style={{ gridTemplateColumns: `repeat(${puzzle.cols}, var(--cell))` }}>
        {rows}
      </div>
    )
  }

  const clueList = (d) => (
    <div className="cw-clues-col">
      <h4>{DIR_LABEL[d]}</h4>
      <ul>
        {puzzle.entries.filter((e) => e.dir === d).map((e) => (
          <li key={e.dir + e.n}>
            <button
              className={['cw-clue', doneSet.has(e.dir + e.n) ? 'done' : '', active === e ? 'current' : ''].join(' ')}
              onClick={() => selectEntry(e)}
            >
              <b>{e.n}.</b> {e.clue} <span className="cw-len">({e.norm.length})</span>
            </button>
          </li>
        ))}
      </ul>
    </div>
  )

  return (
    <div className={`cw cw-${puzzle.theme} game-wide`}>
      <Decor theme={puzzle.theme} />

      <div className="cw-top">
        <div>
          <h3 className="cw-title">{puzzle.title}</h3>
          <p className="cw-sub">{puzzle.subtitle}</p>
        </div>
        <div className="cw-garden" aria-label={`${doneIds.length} din ${puzzle.entries.length} cuvinte rezolvate`}>
          {puzzle.entries.map((e) => <Flower key={e.dir + e.n} bloomed={doneSet.has(e.dir + e.n)} />)}
        </div>
      </div>

      <div className="cw-now" aria-live="polite">
        {active
          ? <><b>{active.n} {active.dir === 'A' ? '→' : '↓'}</b> {active.clue} <span className="cw-len">({active.norm.length} litere)</span></>
          : 'Alege o căsuță ca să începi.'}
      </div>

      <div className="cw-board">
        <div className="cw-gridwrap">
          {renderGrid(false)}
          <input
            ref={inputRef}
            className="cw-hidden-input"
            aria-label="Scrie litera"
            autoCapitalize="characters"
            autoComplete="off"
            autoCorrect="off"
            spellCheck="false"
            onKeyDown={onKeyDown}
            onInput={onInput}
          />
        </div>
        <div className="cw-clues">
          {clueList('A')}
          {clueList('D')}
        </div>
      </div>

      <div className="cw-actions">
        <button className="ghost-btn" onClick={() => active && revealCells([[sel.r, sel.c]])} disabled={!active || solved}>Ajutor: o literă</button>
        <button className="ghost-btn" onClick={() => active && revealCells(cellsOf(active))} disabled={!active || solved}>Ajutor: cuvântul</button>
        <button className="ghost-btn" onClick={flashWrong}>Verifică</button>
        <button className="ghost-btn" onClick={restart}>Reîncepe</button>
      </div>
      <p className="cw-tip">Click pe o căsuță selectează cuvântul; încă un click schimbă direcția. Tab sare la următorul indiciu. Fără timp, fără scor.</p>

      {solved && (
        <div className="cw-win" role="status">
          <div className="cw-petals" aria-hidden="true">
            {Array.from({ length: 14 }, (_, i) => <span key={i} style={{ left: `${(i * 7.3) % 100}%`, animationDelay: `${(i % 7) * 0.35}s` }} />)}
          </div>
          <b>Bravo! Ai terminat „{puzzle.title}”.</b>
          <span>Ia o gură de aer, relaxează-ți umerii și treci la următorul puzzle când ai chef.</span>
        </div>
      )}

      <section className="cw-answers">
        <div className="cw-answers-head">
          <h3>Răspunsuri</h3>
          <button className="ghost-btn" onClick={() => setShowAnswers(!showAnswers)} aria-expanded={showAnswers}>
            {showAnswers ? 'Ascunde răspunsurile' : 'Arată răspunsurile'}
          </button>
        </div>
        {!showAnswers && <p className="cw-tip">Încearcă mai întâi singur(ă); dacă te blochezi, aici găsești toate răspunsurile.</p>}
        {showAnswers && (
          <div className="cw-answers-body">
            <div className="cw-answers-grid">{renderGrid(true)}</div>
            <div className="cw-answers-list">
              {['A', 'D'].map((d) => (
                <div key={d}>
                  <h4>{DIR_LABEL[d]}</h4>
                  <ul>
                    {puzzle.entries.filter((e) => e.dir === d).map((e) => (
                      <li key={e.dir + e.n}>
                        <b>{e.n}. {e.text}</b>
                        <span className="cw-clue-text">{e.clue}</span>
                        <span className="cw-fact">Știai că? {e.fact}</span>
                      </li>
                    ))}
                  </ul>
                </div>
              ))}
            </div>
          </div>
        )}
      </section>
    </div>
  )
}

const CATEGORIES = ['Toate', ...Array.from(new Set(puzzles.map((p) => p.category)))]
const THEME_ICON = { calm: '🌊', emotions: '💗', care: '🌿', kitchen: '🍲', animals: '🐾', geo: '⛰️', fun: '😄', cinema: '🎬', winter: '❄️', space: '🪐', sport: '⚽', nature: '🍃' }

function CrosswordGame() {
  const [openId, setOpenId] = useState(null)
  const [cat, setCat] = useState('Toate')
  const [saved, setSaved] = useState(loadSaved)
  const puzzle = puzzles.find((p) => p.id === openId)

  function handleChange(next) {
    setSaved((prev) => {
      const all = { ...prev, [openId]: next }
      persist(all)
      return all
    })
  }

  const progress = (p) => {
    const s = saved[p.id]
    if (!s) return 0
    return p.entries.filter((e) => cellsOf(e).every(([r, c], i) => s.letters[key(r, c)] === e.norm[i])).length
  }
  const doneCount = puzzles.filter((p) => progress(p) === p.entries.length).length

  if (puzzle) {
    return (
      <div className="cw-root">
        <button className="cw-back" onClick={() => setOpenId(null)}>← Toate integramele</button>
        <Puzzle key={puzzle.id} puzzle={puzzle} state={saved[puzzle.id] || { letters: {}, revealed: {} }} onChange={handleChange} />
      </div>
    )
  }

  const shown = puzzles.filter((p) => cat === 'Toate' || p.category === cat)
  return (
    <div className="cw-root">
      <div className="cw-picker-head">
        <p className="cw-tip" style={{ margin: 0 }}>{puzzles.length} integrame, fără timp și fără scor. Ai terminat {doneCount} din {puzzles.length}.</p>
        <div className="cw-cats" role="tablist">
          {CATEGORIES.map((c) => (
            <button key={c} role="tab" aria-selected={c === cat} className={c === cat ? 'cw-tab active' : 'cw-tab'} onClick={() => setCat(c)}>{c}</button>
          ))}
        </div>
      </div>
      <div className="cw-cards">
        {shown.map((p) => {
          const n = progress(p)
          const done = n === p.entries.length
          return (
            <button key={p.id} className={`cw-card cw-${p.theme}`} onClick={() => setOpenId(p.id)}>
              <span className="cw-card-icon" aria-hidden="true">{done ? '🌸' : THEME_ICON[p.theme] || '✿'}</span>
              <span className="cw-card-title">{p.title}</span>
              <span className="cw-card-sub">{p.subtitle}</span>
              <span className="cw-card-meta">
                <span>{p.category}</span><span>· {p.level}</span>
              </span>
              <span className="cw-card-bar" aria-label={`${n} din ${p.entries.length} cuvinte`}><i style={{ width: `${(n / p.entries.length) * 100}%` }} /></span>
              <span className="cw-card-state">{done ? 'Terminată ✓' : n ? `${n}/${p.entries.length} cuvinte` : 'Începe'}</span>
            </button>
          )
        })}
      </div>
    </div>
  )
}

export default CrosswordGame
