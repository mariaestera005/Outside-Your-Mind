import { useState } from 'react'
import GameModal from './GameModal.jsx'

// Lista jocurilor. Deocamdată numele și descrierile sunt provizorii.
const games = [
  { id: 'game1', title: 'Jocul 1', description: 'Descrierea primului joc.' },
  { id: 'game2', title: 'Jocul 2', description: 'Descrierea celui de-al doilea joc.' },
]

function GamesPage() {
  const [openGame, setOpenGame] = useState(null) // null = nicio fereastră deschisă; altfel jocul ales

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
          {/* Aici va veni jocul propriu-zis */}
          <p className="empty">Jocul va apărea aici în curând.</p>
        </GameModal>
      )}
    </section>
  )
}

export default GamesPage
