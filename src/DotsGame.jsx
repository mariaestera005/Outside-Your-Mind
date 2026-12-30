import { useState } from 'react'
import BOARDS from './dotShapes.js'

const HIT_RADIUS = 14 // cât de aproape de bulină trebuie să fie mouse-ul

// Cheia unei linii dintre două buline; sortarea face ca A-B și B-A să fie aceeași linie
function edgeKey(a, b) {
  return [a.join(','), b.join(',')].sort().join(' ')
}

// Toate liniile corecte ale unei forme: fiecare bulină cu următoarea
function shapeEdges(shape) {
  return shape.lines.flatMap((line) => line.slice(1).map((dot, i) => ({ key: edgeKey(line[i], dot), a: line[i], b: dot })))
}

// Liniile și bulinele fiecărei planșe (fără buline duplicate)
const PREPARED = BOARDS.map(({ name, shapes }) => ({
  name,
  shapes,
  edges: shapes.flatMap(shapeEdges),
  dots: [...new Map(shapes.flatMap((s) => s.lines.flat()).map((d) => [d.join(','), d])).values()],
}))

function DotsGame() {
  const [board, setBoard] = useState(0) // planșa aleasă
  const [progress, setProgress] = useState({}) // liniile trasate, separat pentru fiecare planșă
  const { shapes, edges: EDGES, dots: DOTS } = PREPARED[board]
  const drawn = progress[board] || [] // cheile liniilor deja trasate
  const setDrawn = (lines) => setProgress({ ...progress, [board]: lines })
  const [from, setFrom] = useState(null) // ultima bulină atinsă cât ții mouse-ul apăsat
  const [mouse, setMouse] = useState(null) // [x, y] cât ții apăsat, altfel null

  // Transformă poziția de pe ecran în coordonatele planșei
  function position(e) {
    const point = new DOMPoint(e.clientX, e.clientY).matrixTransform(e.currentTarget.getScreenCTM().inverse())
    return [point.x, point.y]
  }

  // Cea mai apropiată bulină de mouse, dacă e destul de aproape
  function dotAt([x, y]) {
    const distance = ([dx, dy]) => Math.hypot(dx - x, dy - y)
    const nearest = DOTS.reduce((best, dot) => (distance(dot) < distance(best) ? dot : best))
    return distance(nearest) <= HIT_RADIUS ? nearest : null
  }

  function start(e) {
    e.currentTarget.setPointerCapture(e.pointerId) // primim mișcarea și dacă ieși din planșă
    const p = position(e)
    setMouse(p)
    setFrom(dotAt(p))
  }

  function move(e) {
    if (!mouse) return // butonul nu e apăsat
    const p = position(e)
    setMouse(p)

    const dot = dotAt(p)
    if (!dot || dot === from) return
    if (from) {
      const key = edgeKey(from, dot)
      // Linia rămâne doar dacă cele două buline chiar sunt vecine într-o formă
      if (EDGES.some((edge) => edge.key === key) && !drawn.includes(key)) setDrawn([...drawn, key])
    }
    setFrom(dot)
  }

  function stop() {
    setMouse(null)
    setFrom(null)
  }

  return (
    <div className="dots-game">
      <p className="muted">Ține apăsat și trage de la o bulină la următoarea.</p>

      <div className="dots-tabs">
        {PREPARED.map((b, i) => (
          <button key={b.name} className={i === board ? 'cw-tab active' : 'cw-tab'} onClick={() => { setBoard(i); stop() }}>{b.name}</button>
        ))}
      </div>

      <svg className="dots-board" viewBox="-5 0 910 500" onPointerDown={start} onPointerMove={move} onPointerUp={stop} onPointerCancel={stop}>
        {/* Liniile trasate rămân pe planșă */}
        {EDGES.filter((edge) => drawn.includes(edge.key)).map(({ key, a, b }) => (
          <line key={key} className="dot-line" x1={a[0]} y1={a[1]} x2={b[0]} y2={b[1]} />
        ))}

        {/* Linia „elastică” de la ultima bulină până la mouse */}
        {from && mouse && <line className="dot-line preview" x1={from[0]} y1={from[1]} x2={mouse[0]} y2={mouse[1]} />}

        {DOTS.map(([x, y]) => (
          <circle key={`${x},${y}`} cx={x} cy={y} r="5" />
        ))}

        {/* Numele formei se colorează când e completă */}
        {shapes.map((shape) => {
          const done = shapeEdges(shape).every((edge) => drawn.includes(edge.key))
          return (
            <text key={shape.name} className={done ? 'shape-name done' : 'shape-name'} x={shape.labelX} y="485">
              {shape.name}{done ? ' ✓' : ''}
            </text>
          )
        })}
      </svg>

      <button className="ghost-btn" onClick={() => setDrawn([])}>Șterge desenul</button>
    </div>
  )
}

export default DotsGame
