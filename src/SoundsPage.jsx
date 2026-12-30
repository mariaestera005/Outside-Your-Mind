import { useEffect, useRef, useState } from 'react'
import { SOUNDS } from './soundEngine.js'
import './sounds.css'

function SoundsPage() {
  const [volumes, setVolumes] = useState({}) // { rain: 0.6, ... } doar sunetele pornite
  const audio = useRef({ ctx: null, playing: {} })

  // Când pleci de pe pagină se opresc toate sunetele
  useEffect(() => {
    const current = audio.current
    return () => {
      Object.values(current.playing).forEach((p) => p.stop())
      current.playing = {}
      current.ctx?.close()
      current.ctx = null
    }
  }, [])

  function toggle(sound) {
    const current = audio.current
    const playing = current.playing[sound.id]
    if (playing) {
      playing.stop()
      playing.out.disconnect()
      delete current.playing[sound.id]
      setVolumes(({ [sound.id]: _, ...rest }) => rest)
      return
    }
    // browserul permite sunetul doar după un click, de aceea contextul se creează aici
    if (!current.ctx) current.ctx = new AudioContext()
    current.ctx.resume()
    const out = current.ctx.createGain()
    out.gain.value = 0.6
    out.connect(current.ctx.destination)
    current.playing[sound.id] = { out, stop: sound.start(current.ctx, out) }
    setVolumes((v) => ({ ...v, [sound.id]: 0.6 }))
  }

  function changeVolume(id, value) {
    audio.current.playing[id].out.gain.value = value
    setVolumes((v) => ({ ...v, [id]: value }))
  }

  function stopEverything() {
    SOUNDS.filter((s) => s.id in volumes).forEach(toggle)
  }

  return (
    <section className="page glass">
      <h1 className="page-title">Sunete relaxante</h1>
      <p className="page-subtitle">Pornește unul sau mai multe și potrivește volumul fiecăruia, după cum îți place.</p>

      <div className="sound-grid">
        {SOUNDS.map((sound) => {
          const on = sound.id in volumes
          return (
            <div key={sound.id} className={on ? 'sound-card on' : 'sound-card'}>
              <button className="sound-toggle" onClick={() => toggle(sound)} aria-pressed={on}>
                <span className="sound-icon" aria-hidden="true">{sound.icon}</span>
                <span>{sound.name}</span>
                <small>{on ? 'Oprește' : 'Pornește'}</small>
              </button>
              <input type="range" min="0" max="1" step="0.01" value={volumes[sound.id] ?? 0.6} disabled={!on}
                onChange={(e) => changeVolume(sound.id, Number(e.target.value))} aria-label={`Volum ${sound.name}`} />
            </div>
          )
        })}
      </div>

      <button className="ghost-btn" onClick={stopEverything} disabled={Object.keys(volumes).length === 0}>Oprește tot</button>
    </section>
  )
}

export default SoundsPage
