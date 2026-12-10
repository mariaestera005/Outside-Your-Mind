import { useState } from 'react'
import GameModal from './GameModal.jsx'
import BubbleGame from './BubbleGame.jsx'
import DotsGame from './DotsGame.jsx'

// Lista jocurilor. component = jocul care se deschide în fereastră.
const games = [
  { id: 'game1', title: 'Bule de aer', description: 'Sparge bulele care urcă, în ritmul tău.', component: BubbleGame },
  { id: 'game2', title: 'Unește bulinele', description: 'Trasează conturul și descoperă formele.', component: DotsGame },
]

function GamesPage() {
  const [openGame, setOpenGame] = useState(null) // null = nicio fereastră deschisă; altfel jocul ales

  const Game = openGame?.component // în JSX, o componentă trebuie să aibă nume cu literă mare

  return (
    <section className="page glass">
      <h1 className="page-title">Jocuri</h1>
      <p className="page-subtitle">O mică pauză, când ai nevoie să te deconectezi.</p>

      <div className="cards">
        {games.map((game) => (
          <button key={game.id} className="card game-card" onClick={() => setOpenGame(game)}>
            <h3>{game.title}</h3>
            <p>{game.description}</p>
            <span className="tag">Joacă →</span>
          </button>
        ))}
      </div>

      {openGame && (
        <GameModal title={openGame.title} onClose={() => setOpenGame(null)}>
          {/* Dacă jocul e gata îl afișăm, altfel un mesaj */}
          {Game ? <Game /> : <p className="empty">Jocul va apărea aici în curând.</p>}
        </GameModal>
      )}
    </section>
  )
}

export default GamesPage
