import { useState } from 'react'
import { LEVELS, generate, sees } from './sudokuLogic.js'

const DIGITS = [1, 2, 3, 4, 5, 6, 7, 8, 9]

function newGame(level) {
  const { puzzle, solution } = generate(level.clues)
  return { level, puzzle, solution, values: puzzle }
}

function SudokuGame() {
  const [game, setGame] = useState(() => newGame(LEVELS[0]))
  const [selected, setSelected] = useState(null)

  const { level, puzzle, solution, values } = game
  const solved = values.every((v, i) => v === solution[i])
  const locked = selected === null || puzzle[selected] !== 0 || solved

  function start(next) {
    setGame(newGame(next))
    setSelected(null)
  }

  // n = 0 șterge căsuța
  function enter(n) {
    if (locked) return
    const nextValues = [...values]
    nextValues[selected] = n
    setGame({ ...game, values: nextValues })
  }

  function hint() {
    // căsuța aleasă dacă e goală sau greșită, altfel prima care are nevoie de ajutor
    const wrong = (i) => values[i] !== solution[i]
    const i = selected !== null && wrong(selected) ? selected : values.findIndex((_, k) => wrong(k))
    if (i < 0) return
    const nextValues = [...values]
    nextValues[i] = solution[i]
    setGame({ ...game, values: nextValues })
    setSelected(i)
  }

  function handleKey(e) {
    if (e.key >= '1' && e.key <= '9') return enter(Number(e.key))
    if (['Backspace', 'Delete', '0'].includes(e.key)) return enter(0)
    const step = { ArrowUp: -9, ArrowDown: 9, ArrowLeft: -1, ArrowRight: 1 }[e.key]
    if (!step) return
    e.preventDefault()
    const next = selected === null ? 0 : (selected + step + 81) % 81
    setSelected(next)
    e.currentTarget.querySelectorAll('.sd-cell')[next].focus()
  }

  function cellClass(i) {
    const classes = ['sd-cell']
    if (puzzle[i]) classes.push('given')
    if (selected !== null && sees(selected, i)) classes.push('peer')
    if (selected !== null && values[selected] && values[i] === values[selected]) classes.push('same')
    if (selected === i) classes.push('selected')
    return classes.join(' ')
  }

  return (
    <div className="sd-root game-wide" onKeyDown={handleKey}>
      <p className="muted small">Completează grila astfel încât fiecare rând, fiecare coloană și fiecare pătrat 3×3 să conțină cifrele de la 1 la 9, fără repetări.</p>
      <div className="sd-row">
        {LEVELS.map((l) => (
          <button key={l.id} className={l.id === level.id ? 'cw-tab active' : 'cw-tab'} onClick={() => start(l)}>{l.label}</button>
        ))}
      </div>

      <div className="sd-board">
        {values.map((value, i) => (
          <button key={i} className={cellClass(i)} onClick={(e) => { setSelected(i); e.currentTarget.focus() }}
            aria-label={`Rândul ${Math.floor(i / 9) + 1}, coloana ${(i % 9) + 1}: ${value || 'gol'}`}>
            {value || ''}
          </button>
        ))}
      </div>

      {solved && <p className="sd-win">Gata, ai completat tot! 🌸</p>}

      <div className="sd-row">
        {DIGITS.map((n) => (
          <button key={n} className="sd-key" onClick={() => enter(n)} disabled={locked}>{n}</button>
        ))}
      </div>

      <div className="sd-row">
        <button className="ghost-btn" onClick={() => enter(0)} disabled={locked}>Șterge</button>
        <button className="ghost-btn" onClick={hint} disabled={solved}>Indiciu</button>
        <button className="ghost-btn" onClick={() => start(level)}>Joc nou</button>
      </div>
      <p className="muted small">Poți folosi și tastatura: cifrele 1–9, săgețile și Backspace.</p>
    </div>
  )
}

export default SudokuGame
