import { useState } from 'react'
import { saveItem } from './api.js'

// Formular de adăugare/editare pentru cărți și podcasturi. Apare doar pentru admin;
// serverul verifică oricum rolul, deci ascunderea butoanelor nu e singura protecție.
// kind: 'books' | 'podcasts'. item: {} pentru unul nou, sau elementul de editat.
function ItemForm({ kind, user, item, onSaved, onCancel }) {
  const isPodcast = kind === 'podcasts'
  const [values, setValues] = useState({
    title: item.title || '', author: item.author || '', category: item.category || '',
    description: item.description || '', link: item.link || '',
    youtube_link: item.youtube_link || '', voxa_link: item.voxa_link || '',
  })
  const [error, setError] = useState('')
  const [busy, setBusy] = useState(false)

  const set = (field) => (e) => setValues({ ...values, [field]: e.target.value })

  async function handleSubmit(e) {
    e.preventDefault()
    setBusy(true)
    setError('')
    try {
      await saveItem(kind, values, user.token, item.id)
      onSaved()
    } catch (err) {
      setError(err.message)
      setBusy(false)
    }
  }

  return (
    <form className="form glass admin-form" onSubmit={handleSubmit}>
      <h3>{item.id ? 'Editează' : 'Adaugă'} {isPodcast ? 'podcast' : 'carte'}</h3>
      <input placeholder="Titlu" value={values.title} onChange={set('title')} required maxLength={300} />
      <input placeholder={isPodcast ? 'Gazdă / autor' : 'Autor'} value={values.author} onChange={set('author')} required maxLength={300} />
      <input placeholder="Categorie" value={values.category} onChange={set('category')} required maxLength={300} />
      <textarea rows="3" placeholder="Descriere" value={values.description} onChange={set('description')} required={!isPodcast} maxLength={2000} />
      {isPodcast && (
        <>
          <input type="url" placeholder="Link Spotify (https://...)" value={values.link} onChange={set('link')} maxLength={300} />
          <input type="url" placeholder="Link YouTube (https://...)" value={values.youtube_link} onChange={set('youtube_link')} maxLength={300} />
          <input type="url" placeholder="Link Voxa (https://..., opțional)" value={values.voxa_link} onChange={set('voxa_link')} maxLength={300} />
        </>
      )}
      {error && <p className="error">{error}</p>}
      <div className="admin-actions">
        <button type="submit" className="cta-btn small" disabled={busy}>{busy ? 'Se salvează...' : 'Salvează'}</button>
        <button type="button" className="nav-btn" onClick={onCancel}>Anulează</button>
      </div>
    </form>
  )
}

export default ItemForm
