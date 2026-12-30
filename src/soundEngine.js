// Sunetele sunt generate în browser cu Web Audio API: fără fișiere audio de descărcat sau de licențiat.
// Fiecare sunet primește (ctx, out) și întoarce o funcție care oprește ce a programat.

const rand = (min, max) => min + Math.random() * (max - min)

function filter(ctx, type, frequency, q = 0.7) {
  const node = ctx.createBiquadFilter()
  node.type = type
  node.frequency.value = frequency
  node.Q.value = q
  return node
}

function gain(ctx, value) {
  const node = ctx.createGain()
  node.gain.value = value
  return node
}

function chain(...nodes) {
  nodes.reduce((a, b) => (a.connect(b), b))
}

// Variație lentă a unui parametru (val, rafală de vânt)
function lfo(ctx, param, frequency, depth) {
  const osc = ctx.createOscillator()
  const amount = gain(ctx, depth)
  osc.frequency.value = frequency
  chain(osc, amount, param)
  osc.start()
  return osc
}

// Cheamă `event(moment)` din când în când, programând puțin înainte
function repeat(ctx, minGap, maxGap, event) {
  let next = ctx.currentTime + 0.1
  const timer = setInterval(() => {
    while (next < ctx.currentTime + 1.5) {
      event(Math.max(next, ctx.currentTime))
      next += rand(minGap, maxGap)
    }
  }, 200)
  return () => clearInterval(timer)
}

function stopAll(sources, timers = []) {
  return () => {
    timers.forEach((stop) => stop())
    sources.forEach((s) => s.stop())
  }
}

// Ecou de încăpere mare (ca într-un salon spa), generat tot din zgomot
function hall(ctx, out, seconds = 4, wet = 0.6) {
  const impulse = ctx.createBuffer(2, ctx.sampleRate * seconds, ctx.sampleRate)
  for (let channel = 0; channel < 2; channel++) {
    const data = impulse.getChannelData(channel)
    for (let i = 0; i < data.length; i++) data[i] = (Math.random() * 2 - 1) * (1 - i / data.length) ** 3
  }
  const input = gain(ctx, 1)
  const reverb = ctx.createConvolver()
  reverb.buffer = impulse
  chain(input, out)
  chain(input, reverb, gain(ctx, wet), out)
  return input
}

// Frecvența notei MIDI (69 = La, 440 Hz)
const note = (midi) => 440 * 2 ** ((midi - 69) / 12)

// Notă cu început și sfârșit lin. `type` dă culoarea sunetului.
function tone(ctx, out, time, frequency, { attack = 0.02, hold = 0, release = 2, volume = 0.1, type = 'sine', detune = 0, vibrato = 0 } = {}) {
  const osc = ctx.createOscillator()
  const env = gain(ctx, 0)
  const end = time + attack + hold + release
  osc.type = type
  osc.frequency.value = frequency
  osc.detune.value = detune
  env.gain.setValueAtTime(0, time)
  env.gain.linearRampToValueAtTime(volume, time + attack)
  env.gain.setValueAtTime(volume, time + attack + hold)
  env.gain.exponentialRampToValueAtTime(0.0005, end)
  chain(osc, env, out)
  osc.start(time)
  osc.stop(end + 0.05)
  if (vibrato) lfo(ctx, osc.frequency, 4.5, vibrato).stop(end + 0.05)
}

const pick = (list) => list[Math.floor(Math.random() * list.length)]

// Acorduri lente, fiecare ținut `seconds` secunde, reluate la nesfârșit
function progression(ctx, seconds, chords, play) {
  let step = 0
  return repeat(ctx, seconds, seconds, (t) => play(t, chords[step++ % chords.length]))
}

// Do major, La minor, Fa major, Sol (note MIDI)
const CHORDS = [[48, 55, 64, 67], [45, 52, 60, 64], [41, 48, 57, 65], [43, 50, 59, 62]]

export const SOUNDS = [
  {
    id: 'spa', group: 'Muzică', name: 'Muzică spa', icon: '🕯️',
    start(ctx, out) {
      const room = hall(ctx, out, 5, 0.8)
      const pad = progression(ctx, 8, CHORDS, (t, chord) => {
        chord.forEach((midi) => [-6, 6].forEach((detune) => tone(ctx, room, t, note(midi), { attack: 3, hold: 3.5, release: 4, volume: 0.025, detune })))
      })
      // note rare de pian electric, din gama pentatonică
      const melody = repeat(ctx, 1.6, 3.6, (t) => tone(ctx, room, t, note(pick([72, 74, 76, 79, 81, 84])), { attack: 0.03, release: 3.5, volume: 0.06 }))
      return stopAll([], [pad, melody])
    },
  },
  {
    id: 'orchestra', group: 'Muzică', name: 'Orchestră', icon: '🎻',
    start(ctx, out) {
      const room = hall(ctx, out, 4, 0.7)
      const strings = filter(ctx, 'lowpass', 1400, 0.3)
      strings.connect(room)
      const chords = [...CHORDS, [41, 48, 57, 65], [40, 48, 55, 67], [38, 50, 57, 65], [43, 50, 59, 67]]
      const tune = [76, 72, 69, 71, 69, 67, 65, 67] // melodia flautului, o notă pe acord
      let bar = 0
      const play = progression(ctx, 6, chords, (t, chord) => {
        // corzi: trei „instrumente” ușor dezacordate pe fiecare notă
        chord.forEach((midi) => [-9, 0, 9].forEach((detune) => tone(ctx, strings, t, note(midi), { type: 'sawtooth', attack: 2, hold: 3, release: 2.5, volume: 0.011, detune, vibrato: 1.5 })))
        tone(ctx, room, t, note(chord[0] - 12), { type: 'triangle', attack: 1.5, hold: 3, release: 2.5, volume: 0.07 }) // contrabas
        // harpă: acordul cântat notă cu notă
        ;[...chord, ...chord.slice(1).reverse()].forEach((midi, i) => tone(ctx, room, t + i * 0.75, note(midi + 12), { type: 'triangle', attack: 0.01, release: 1.8, volume: 0.045 }))
        tone(ctx, room, t + 1.5, note(tune[bar++ % tune.length]), { attack: 0.5, hold: 2.5, release: 1.8, volume: 0.07, vibrato: 4 }) // flaut
      })
      return stopAll([], [play])
    },
  },
  {
    id: 'bowls', group: 'Muzică', name: 'Boluri tibetane', icon: '🔔',
    start(ctx, out) {
      const room = hall(ctx, out, 5, 0.6)
      const bowls = repeat(ctx, 5, 9, (t) => {
        const base = pick([174, 196, 220, 261.6])
        // armonicele unui bol, ușor dezacordate, ca să „pulseze”
        ;[[1, 0.14], [1.004, 0.11], [2.76, 0.035], [5.4, 0.008]].forEach(([ratio, volume]) => tone(ctx, room, t, base * ratio, { attack: 0.08, release: 9, volume }))
      })
      return stopAll([], [bowls])
    },
  },
  {
    id: 'chimes', group: 'Muzică', name: 'Clopoței de vânt', icon: '🎐',
    start(ctx, out) {
      const room = hall(ctx, out, 4, 0.7)
      const chimes = repeat(ctx, 1.5, 4.5, (t) => {
        const count = Math.floor(rand(1, 4))
        for (let i = 0; i < count; i++) tone(ctx, room, t + i * rand(0.2, 0.45), note(pick([84, 86, 88, 91, 93])), { attack: 0.005, release: 3, volume: 0.04 })
      })
      return stopAll([], [chimes])
    },
  },
]
