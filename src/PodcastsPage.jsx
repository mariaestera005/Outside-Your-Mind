import { useState, useEffect } from 'react'
import { getPodcasts, deleteItem } from './api.js'
import ItemForm from './AdminTools.jsx'
import CategoryDropdown from './CategoryDropdown.jsx'

// user.role === 'admin' vede și butoanele de adăugare, editare și ștergere
function PodcastsPage({ user }) {
  const isAdmin = user?.role === 'admin'
  const [podcasts, setPodcasts] = useState([])
  const [error, setError] = useState('')
  const [editing, setEditing] = useState(null) // null = formular închis; {} = podcast nou; altfel cel editat
  const [category, setCategory] = useState('') // '' = toate categoriile

  function load() {
    getPodcasts()
      .then(setPodcasts)
      .catch(() => setError('Nu m-am putut conecta la server. Pornește backend-ul.'))
  }
  useEffect(load, [])

  async function remove(podcast) {
    if (!window.confirm(`Ștergi definitiv podcastul „${podcast.title}”?`)) return
    try {
      await deleteItem('podcasts', podcast.id, user.token)
      setError('')
      load()
    } catch (err) {
      setError(err.message)
    }
  }

  const categories = [...new Set(podcasts.map((podcast) => podcast.category).filter(Boolean))]
  const shown = category ? podcasts.filter((podcast) => podcast.category === category) : podcasts

  return (
    <section className="page glass">
      <div className="page-toolbar">
        <CategoryDropdown options={categories} value={category} onChange={setCategory} />
      </div>
      <h1 className="page-title">Podcasturi</h1>
      <p className="page-subtitle">Conversații pentru zilele în care ai nevoie de ele.</p>

      {isAdmin && !editing && <button className="cta-btn small admin-add" onClick={() => setEditing({})}>+ Adaugă podcast</button>}
      {isAdmin && editing && (
        <ItemForm kind="podcasts" user={user} item={editing} onCancel={() => setEditing(null)} onSaved={() => { setEditing(null); load() }} />
      )}

      {error && <p className="error">{error}</p>}
      {!error && podcasts.length === 0 && <p className="empty">Încă nu sunt podcasturi adăugate.</p>}

      <div className="cards">
        {shown.map((podcast) => (
          <article key={podcast.id} className="card">
            <h3>{podcast.title}</h3>
            <p className="muted">{podcast.author}</p>
            {podcast.category && <p className="tag">{podcast.category}</p>}
            <p>{podcast.description}</p>
            <div className="listen-links">
              {podcast.link && <a href={podcast.link} target="_blank" rel="noreferrer">Spotify</a>}
              {podcast.youtube_link && <a href={podcast.youtube_link} target="_blank" rel="noreferrer">YouTube</a>}
              {podcast.voxa_link && <a href={podcast.voxa_link} target="_blank" rel="noreferrer">Voxa</a>}
            </div>
            {isAdmin && (
              <div className="admin-actions">
                <button className="nav-btn" onClick={() => setEditing(podcast)}>Editează</button>
                <button className="danger-btn" onClick={() => remove(podcast)}>Șterge</button>
              </div>
            )}
          </article>
        ))}
      </div>
    </section>
  )
}

export default PodcastsPage
