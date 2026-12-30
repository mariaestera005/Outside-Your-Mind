import { useState } from 'react'

const BUBBLE_COUNT = 8 // câte bule sunt pe ecran în același timp
let nextId = 0 // fiecare bulă primește un număr unic

// Un număr la întâmplare între min și max
function random(min, max) {
  return min + Math.random() * (max - min)
}

// onScreen = true pentru bulele de la început, ca să nu pornească toate de jos
function createBubble(onScreen) {
  const duration = random(6, 12) // în câte secunde urcă până sus
  nextId += 1
  return {
    id: nextId,
    size: random(70, 160), // diametrul în pixeli
    left: random(0, 100), // poziția pe orizontală, în procente
    duration,
    delay: onScreen ? -random(0, duration) : 0, // delay negativ = animația e deja începută
    popped: false, // devine true când dai click
  }
}

function BubbleGame() {
  const [bubbles, setBubbles] = useState(() => Array.from({ length: BUBBLE_COUNT }, () => createBubble(true)))

  // Marchează bula ca spartă; CSS-ul pornește animația de spargere
  function pop(id) {
    setBubbles((old) => old.map((b) => (b.id === id ? { ...b, popped: true } : b)))
  }

  // Înlocuiește bula cu una nouă, care vine de jos
  function replace(id) {
    setBubbles((old) => old.map((b) => (b.id === id ? createBubble(false) : b)))
  }

  return (
    <div className="bubble-area">
      {bubbles.map((b) => (
        <button
          key={b.id}
          className={b.popped ? 'air-bubble popped' : 'air-bubble'}
          aria-label="Sparge bula"
          onClick={() => pop(b.id)}
          // Se termină o animație (a urcat până sus sau s-a spart) -> punem altă bulă
          onAnimationEnd={() => replace(b.id)}
          style={{
            width: b.size,
            height: b.size,
            // calc ține bula întreagă în interiorul ferestrei
            left: `calc((100% - ${b.size}px) * ${b.left / 100})`,
            animationDuration: `${b.duration}s`,
            animationDelay: `${b.delay}s`,
          }}
        >
          {/* Butonul urcă, iar span-ul din el e bula pe care o vezi și care se sparge */}
          <span className="air-ball" />
        </button>
      ))}
    </div>
  )
}

export default BubbleGame
