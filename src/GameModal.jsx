import { useEffect } from 'react'
import { createPortal } from 'react-dom'

// Fereastra mare în care se deschide un joc.
// children = tot ce punem între <GameModal> și </GameModal>, adică jocul.
function GameModal({ title, onClose, children }) {
  // Închide fereastra la tasta Escape
  useEffect(() => {
    function handleKey(e) {
      if (e.key === 'Escape') onClose()
    }
    document.addEventListener('keydown', handleKey)
    return () => document.removeEventListener('keydown', handleKey)
  }, [onClose])

  // createPortal pune fereastra direct în <body>. Fără el ar rămâne închisă în chenarul paginii,
  // pentru că efectul de sticlă (backdrop-filter) strică position: fixed.
  return createPortal(
    // Click pe fundalul întunecat închide fereastra
    <div className="modal-overlay" onClick={onClose}>
      {/* stopPropagation: un click în interiorul ferestrei nu ajunge la fundal */}
      <div className="modal" role="dialog" aria-modal="true" aria-label={title} onClick={(e) => e.stopPropagation()}>
        <div className="modal-head">
          <h2>{title}</h2>
          <button className="del-btn" onClick={onClose} aria-label="Închide" autoFocus>×</button>
        </div>
        <div className="modal-body">{children}</div>
      </div>
    </div>,
    document.body
  )
}

export default GameModal
