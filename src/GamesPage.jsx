import { useState } from 'react'
import GameModal from './GameModal.jsx'
import CrosswordGame from './CrosswordGame.jsx'
import MatchGame from './MatchGame.jsx'
import PianoGame from './PianoGame.jsx'
import BubbleGame from './BubbleGame.jsx'
import DotsGame from './DotsGame.jsx'
import SudokuGame from './SudokuGame.jsx'
import ColoringGame from './ColoringGame.jsx'

// Lista jocurilor. component = jocul care se deschide în fereastră.
const games = [
  { id: 'crosswords', title: 'Integrame', description: '15 integrame cu teme variate: bucătărie, animale, filme, glume și multe altele. Cu indicii, ajutor și răspunsurile la final. Fără timp și fără scor.', component: CrosswordGame },
  { id: 'gems', title: 'Pietricele', description: 'Potrivește pietricele colorate, în ritmul tău: fără timp, fără mutări limitate, fără „game over".', component: MatchGame },
  { id: 'piano', title: 'Pian magic', description: 'Apasă pe plăcile care cad și cântă melodii alese după starea ta: relaxante, energizante, fericite. Ai 3 vieți.', component: PianoGame },
  { id: 'game1', title: 'Bule de aer', description: 'Sparge bulele care urcă, în ritmul tău.', component: BubbleGame },
  { id: 'game2', title: 'Unește bulinele', description: 'Trasează conturul și descoperă formele.', component: DotsGame },
  { id: 'sudoku', title: 'Sudoku', description: 'Completează grila în ritmul tău: trei niveluri și indicii. Fără timp și fără scor.', component: SudokuGame },
  { id: 'coloring', title: 'Desene de colorat', description: 'Alege o culoare și apasă pe desen. Mandala, grădină, lumea de sub apă și un fluture.', component: ColoringGame },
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
