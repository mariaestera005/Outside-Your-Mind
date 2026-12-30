import { useState, useEffect, useRef } from 'react'
import { COLS, W, H, TILE_H, LIVES, newGame, step, tap, isOver, lowestTile } from './pianoLogic.js'
import { CATEGORIES } from './melodies.js'
import './games.css'

// "Pian magic": plăci care cad pe 4 coloane; apeși mereu pe cea mai de jos.
// Fiecare apăsare corectă cântă următoarea notă din melodia aleasă (melodiile sunt în melodies.js).
// Logica jocului e în pianoLogic.js; aici avem doar desenul (canvas), sunetul și butoanele.

const BEST_KEY = 'oym_piano_best'
const KEYS = ['d', 'f', 'j', 'k']                  // taste alternative pentru calculator

// Cântă o notă scurtă, blândă, cu WebAudio
function playNote(audio, semitone) {
  if (!audio.current) return
  const ctx = audio.current
  const osc = ctx.createOscillator()
  const gain = ctx.createGain()
  osc.type = 'sine'
  osc.frequency.value = 261.63 * Math.pow(2, semitone / 12)   // Do central + semitonuri
  gain.gain.setValueAtTime(0.0001, ctx.currentTime)
  gain.gain.exponentialRampToValueAtTime(0.25, ctx.currentTime + 0.02)
  gain.gain.exponentialRampToValueAtTime(0.0001, ctx.currentTime + 0.6)
  osc.connect(gain).connect(ctx.destination)
  osc.start()
  osc.stop(ctx.currentTime + 0.65)
}

function loadBest() {
  try { return Number(localStorage.getItem(BEST_KEY)) || 0 } catch { return 0 }
}

function roundRect(ctx, x, y, w, h, r) {
  ctx.beginPath()
  ctx.moveTo(x + r, y)
  ctx.arcTo(x + w, y, x + w, y + h, r)
  ctx.arcTo(x + w, y + h, x, y + h, r)
  ctx.arcTo(x, y + h, x, y, r)
  ctx.arcTo(x, y, x + w, y, r)
  ctx.closePath()
}

function draw(ctx, game, flash) {
  const colW = W / COLS
  const bg = ctx.createLinearGradient(0, 0, 0, H)
  bg.addColorStop(0, '#fde7ee')
  bg.addColorStop(1, '#e6f0fb')
  ctx.fillStyle = bg
  ctx.fillRect(0, 0, W, H)
  // linii între coloane
  ctx.strokeStyle = 'rgba(58,31,43,0.1)'
  ctx.lineWidth = 1
  for (let i = 1; i < COLS; i++) {
    ctx.beginPath(); ctx.moveTo(i * colW, 0); ctx.lineTo(i * colW, H); ctx.stroke()
  }
  // plăcile
  for (const t of game.tiles) {
    if (t.state === 'new') ctx.fillStyle = '#3a1f2b'
    else if (t.state === 'hit') ctx.fillStyle = 'rgba(255,111,97,0.35)'
    else ctx.fillStyle = 'rgba(224,106,96,0.55)'
    roundRect(ctx, t.col * colW + 4, t.y + 3, colW - 8, TILE_H - 6, 12)
    ctx.fill()
  }
  // un mic semn pe placa pe care trebuie s-o apeși acum
  const next = lowestTile(game)
  if (next) {
    ctx.fillStyle = 'rgba(255,255,255,0.8)'
    ctx.beginPath(); ctx.arc(next.col * colW + colW / 2, next.y + TILE_H / 2, 6, 0, Math.PI * 2); ctx.fill()
  }
  // clipire roșie ușoară la o greșeală
  if (flash > 0) {
    ctx.fillStyle = `rgba(224,106,96,${0.25 * flash})`
    ctx.fillRect(0, 0, W, H)
  }
}

function PianoGame() {
  const canvasRef = useRef(null)
  const gameRef = useRef(newGame())
  const audioRef = useRef(null)
  const [status, setStatus] = useState('idle')       // idle | play | over
  const [score, setScore] = useState(0)
  const [lives, setLives] = useState(LIVES)
  const [best, setBest] = useState(loadBest)
  const [catId, setCatId] = useState('mood')
  const [songId, setSongId] = useState('oda')
  const category = CATEGORIES.find((c) => c.id === catId)
  const song = category.songs.find((s) => s.id === songId) || category.songs[0]

  // Pregătește canvasul (clar și pe ecrane cu densitate mare)
  useEffect(() => {
    const canvas = canvasRef.current
    const dpr = window.devicePixelRatio || 1
    canvas.width = W * dpr
    canvas.height = H * dpr
    canvas.getContext('2d').setTransform(dpr, 0, 0, dpr, 0, 0)
    draw(canvas.getContext('2d'), gameRef.current, 0)
  }, [])

  // Bucla jocului: rulează cât timp status === 'play'
  useEffect(() => {
    if (status !== 'play') return
    const ctx = canvasRef.current.getContext('2d')
    let raf
    let prev = performance.now()
    const loop = (now) => {
      const dt = Math.min((now - prev) / 1000, 0.05)   // limităm pasul, ca să nu "sară" plăcile
      prev = now
      const game = gameRef.current
      const missed = step(game, dt)
      if (missed) { flashRef.current = 1; setLives(game.lives) }
      flashRef.current = Math.max(0, flashRef.current - dt * 3)
      draw(ctx, game, flashRef.current)
      canvasRef.current.dataset.nextCol = String(lowestTile(game)?.col ?? '')
      if (isOver(game)) { finish(); return }
      raf = requestAnimationFrame(loop)
    }
    raf = requestAnimationFrame(loop)
    return () => cancelAnimationFrame(raf)
  }, [status])
  const flashRef = useRef(0)

  function finish() {
    const game = gameRef.current
    setStatus('over')
    setLives(0)
    setBest((b) => {
      const nb = Math.max(b, game.score)
      try { localStorage.setItem(BEST_KEY, String(nb)) } catch {}
      return nb
    })
  }

  function start() {
    if (!audioRef.current) {
      try { audioRef.current = new (window.AudioContext || window.webkitAudioContext)() } catch {}
    }
    audioRef.current?.resume?.()
    gameRef.current = newGame(category.speed)
    flashRef.current = 0
    setScore(0)
    setLives(LIVES)
    setStatus('play')
  }

  function press(col) {
    if (status !== 'play') return
    const game = gameRef.current
    const result = tap(game, col)
    if (result === 'hit') {
      playNote(audioRef, song.notes[(game.score - 1) % song.notes.length])
      setScore(game.score)
    } else {
      flashRef.current = 1
      setLives(game.lives)
      if (isOver(game)) finish()
    }
  }

  // Click / atingere: aflăm coloana din poziția pe canvas
  function onPointerDown(e) {
    e.preventDefault()
    const rect = canvasRef.current.getBoundingClientRect()
    const x = ((e.clientX - rect.left) / rect.width) * W
    press(Math.min(COLS - 1, Math.max(0, Math.floor(x / (W / COLS)))))
  }

  useEffect(() => {
    const onKey = (e) => {
      const col = KEYS.indexOf(e.key.toLowerCase())
      if (col >= 0) press(col)
    }
    window.addEventListener('keydown', onKey)
    return () => window.removeEventListener('keydown', onKey)
  })

  return (
    <div className="pt-root">
      <div className="pt-bar">
        <span>Scor: <b>{score}</b></span>
        <span aria-label={`${Math.max(lives, 0)} vieți`}>{'♥'.repeat(Math.max(lives, 0))}{'♡'.repeat(LIVES - Math.max(lives, 0))}</span>
        <span>Cel mai bun: <b>{best}</b></span>
      </div>
      <div className="pt-song">♪ {song.title} <small>{song.by}</small></div>
      <div className="pt-stage">
        <canvas ref={canvasRef} className="pt-canvas" onPointerDown={onPointerDown} aria-label="Tabla de joc" />
        {status !== 'play' && (
          <div className="pt-overlay">
            {status === 'over'
              ? <b>Gata runda! Scor: {score}</b>
              : <b>Alege starea și melodia</b>}
            <div className="pt-cats" role="tablist">
              {CATEGORIES.map((c) => (
                <button key={c.id} role="tab" aria-selected={c.id === catId} className={c.id === catId ? 'pt-chip on' : 'pt-chip'}
                  onClick={() => { setCatId(c.id); setSongId(c.songs[0].id) }}>{c.emoji} {c.label}</button>
              ))}
            </div>
            <div className="pt-songs">
              {category.songs.map((sg) => (
                <button key={sg.id} className={sg.id === song.id ? 'pt-song-btn on' : 'pt-song-btn'} onClick={() => setSongId(sg.id)}>
                  <span>{sg.title}</span><small>{sg.by}</small>
                </button>
              ))}
            </div>
            <button className="cta-btn" onClick={start}>{status === 'over' ? 'Încă o rundă' : 'Începe'}</button>
            {status === 'idle' && <span>Apasă pe plăcile întunecate, mereu pe cea mai de jos (sau tastele D F J K).</span>}
          </div>
        )}
      </div>
      <p className="cw-tip">Fiecare placă corectă cântă următoarea notă din melodie. Dacă apeși greșit sau scapi o placă, pierzi o viață (ai {LIVES}).</p>
    </div>
  )
}

export default PianoGame
