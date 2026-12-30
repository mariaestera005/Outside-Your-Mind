import { useState } from 'react'
import DRAWINGS from './coloringDrawings.js'

const COLORS = [
  '#e5484d', '#ff8a65', '#ffc53d', '#ffe66d', '#a3d977', '#3a9d5d', '#7fd4c8', '#64b5f6',
  '#3b6fd4', '#9b7ede', '#e879b9', '#f8bbd0', '#8d6e63', '#3a1f2b', '#b0b0b0', '#ffffff',
]

function ColoringGame() {
  const [drawing, setDrawing] = useState(DRAWINGS[0])
  const [color, setColor] = useState(COLORS[0])
  const [fills, setFills] = useState({}) // { desen: { nrZonă: culoare } }
  const [history, setHistory] = useState([]) // stările dinainte, pentru „Anulează”

  const painted = fills[drawing.id] || {}

  function change(next) {
    setHistory([...history, { id: drawing.id, painted }])
    setFills({ ...fills, [drawing.id]: next })
  }

  function undo() {
    const last = history[history.length - 1]
    setHistory(history.slice(0, -1))
    setFills({ ...fills, [last.id]: last.painted })
    setDrawing(DRAWINGS.find((d) => d.id === last.id))
  }

  return (
    <div className="color-root game-wide">
      <div className="color-row">
        {DRAWINGS.map((d) => (
          <button key={d.id} className={d.id === drawing.id ? 'cw-tab active' : 'cw-tab'} onClick={() => setDrawing(d)}>{d.name}</button>
        ))}
      </div>

      <svg className="color-board" viewBox="0 0 500 500" role="img" aria-label={`Desen de colorat: ${drawing.name}`}>
        {drawing.regions.map((d, i) => (
          <path key={`${drawing.id}-${i}`} d={d} fill={painted[i] || '#ffffff'} onClick={() => change({ ...painted, [i]: color })} />
        ))}
      </svg>

      <div className="color-row">
        {COLORS.map((c) => (
          <button key={c} className={c === color ? 'color-dot on' : 'color-dot'} style={{ background: c }}
            onClick={() => setColor(c)} aria-label={`Culoarea ${c}`} aria-pressed={c === color} />
        ))}
        <input type="color" className="color-custom" value={color} onChange={(e) => setColor(e.target.value)} aria-label="Altă culoare" title="Altă culoare" />
      </div>

      <div className="color-row">
        <button className="ghost-btn" onClick={undo} disabled={history.length === 0}>Anulează</button>
        <button className="ghost-btn" onClick={() => change({})} disabled={Object.keys(painted).length === 0}>Curăță desenul</button>
      </div>
    </div>
  )
}

export default ColoringGame
