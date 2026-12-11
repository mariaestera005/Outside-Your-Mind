import { useState } from 'react'
import GameModal from './GameModal.jsx'
import CrosswordGame from './CrosswordGame.jsx'
import MatchGame from './MatchGame.jsx'
import PianoGame from './PianoGame.jsx'

// Lista jocurilor. Deocamdată numele și descrierile sunt provizorii.
// Jocurile cu cheia component se deschid direct în fereastră; celelalte sunt încă provizorii.
const games = [
  { id: 'crosswords', title: 'Integrame', description: '15 integrame cu teme variate: bucătărie, animale, filme, glume și multe altele. Cu indicii, ajutor și răspunsurile la final. Fără timp și fără scor.', component: CrosswordGame },
  { id: 'gems', title: 'Pietricele', description: 'Potrivește pietricele colorate, în ritmul tău: fără timp, fără mutări limitate, fără „game over".', component: MatchGame },
  { id: 'piano', title: 'Pian magic', description: 'Apasă pe plăcile care cad și cântă „Oda bucuriei”, notă cu notă. Începe lent și accelerează ușor; ai 3 vieți.', component: PianoGame },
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
          {openGame.component ? <openGame.component /> : <p className="empty">Jocul va apărea aici în curând.</p>}
        </GameModal>
      )}
    </section>
  )
}

export default GamesPage
