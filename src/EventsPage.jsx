import { useEffect, useState } from 'react'
import { getEvents, saveItem, deleteItem, setRegistration } from './api.js'
import './events.css'

const empty = { title: '', event_date: '', event_time: '', location: '', description: '' }

// „2027-01-16” -> „sâmbătă, 16 ianuarie 2027”
const niceDate = (date) =>
  new Date(`${date}T12:00`).toLocaleDateString('ro-RO', { weekday: 'long', day: 'numeric', month: 'long', year: 'numeric' })

// Data de azi în format AAAA-LL-ZZ, după ceasul utilizatorului
function today() {
  const d = new Date()
  return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`
}

function EventForm({ user, item, onSaved, onCancel }) {
  const [values, setValues] = useState({ ...empty, ...item })
  const [error, setError] = useState('')
  const [busy, setBusy] = useState(false)
  const set = (field) => (e) => setValues({ ...values, [field]: e.target.value })

  async function handleSubmit(e) {
    e.preventDefault()
    setBusy(true)
    setError('')
    try {
      await saveItem('events', values, user.token, item.id)
      onSaved()
    } catch (err) {
      setError(err.message)
      setBusy(false)
    }
  }

  return (
    <form className="form glass admin-form" onSubmit={handleSubmit}>
      <h3>{item.id ? 'Editează' : 'Adaugă'} eveniment</h3>
      <input placeholder="Titlu" value={values.title} onChange={set('title')} required maxLength={300} />
      <input type="date" value={values.event_date} onChange={set('event_date')} required aria-label="Data" />
      <input type="time" value={values.event_time} onChange={set('event_time')} required aria-label="Ora" />
      <input placeholder="Locație" value={values.location} onChange={set('location')} required maxLength={300} />
      <textarea rows="3" placeholder="Descriere" value={values.description} onChange={set('description')} maxLength={2000} />
      {error && <p className="error">{error}</p>}
      <div className="admin-actions">
        <button type="submit" className="cta-btn small" disabled={busy}>{busy ? 'Se salvează...' : 'Salvează'}</button>
        <button type="button" className="nav-btn" onClick={onCancel}>Anulează</button>
      </div>
    </form>
  )
}

function EventsPage({ user, setPage }) {
  const isAdmin = user?.role === 'admin'
  const [events, setEvents] = useState(null) // null = se încarcă
  const [error, setError] = useState('')
  const [editing, setEditing] = useState(null) // null = formular închis
  const [busyId, setBusyId] = useState(null) // evenimentul pentru care se trimite înscrierea

  function load() {
    getEvents(user?.token)
      .then((list) => { setEvents(list); setError('') })
      .catch((err) => setError(err.message))
  }
  useEffect(load, [])

  async function remove(event) {
    if (!window.confirm(`Ștergi definitiv evenimentul „${event.title}”?`)) return
    try {
      await deleteItem('events', event.id, user.token)
      load()
    } catch (err) {
      setError(err.message)
    }
  }

  async function toggle(event) {
    setBusyId(event.id)
    try {
      await setRegistration(event.id, !event.registered, user.token)
      load()
    } catch (err) {
      setError(err.message)
    }
    setBusyId(null)
  }

  // Vizitatorii văd doar ce urmează; adminul vede și evenimentele trecute, ca să le poată șterge
  const upcoming = (events || []).filter((e) => e.event_date >= today())
  const past = (events || []).filter((e) => e.event_date < today()).reverse()

  const card = (event) => (
    <article key={event.id} className="card event-card">
      <p className="tag">{niceDate(event.event_date)} · {event.event_time}</p>
      <h3>{event.title}</h3>
      <p className="muted">📍 {event.location}</p>
      <p>{event.description}</p>
      <p className="muted">👥 {event.participants === 1 ? '1 persoană înscrisă' : `${event.participants} persoane înscrise`}</p>
      {event.event_date >= today() && !isAdmin && (
        <div className="admin-actions">
          {!user && <button className="cta-btn small" onClick={() => setPage('login')}>Autentifică-te ca să te înscrii</button>}
          {user?.role === 'user' && (event.registered ? (
            <>
              <span className="event-joined">✓ Ești înscris(ă)</span>
              <button className="nav-btn" disabled={busyId === event.id} onClick={() => toggle(event)}>Renunță</button>
            </>
          ) : (
            <button className="cta-btn small" disabled={busyId === event.id} onClick={() => toggle(event)}>Mă înscriu</button>
          ))}
        </div>
      )}
      {isAdmin && event.names?.length > 0 && <p className="event-names">Participanți: {event.names.join(', ')}</p>}
      {isAdmin && (
        <div className="admin-actions">
          <button className="nav-btn" onClick={() => setEditing(event)}>Editează</button>
          <button className="danger-btn" onClick={() => remove(event)}>Șterge</button>
        </div>
      )}
    </article>
  )

  return (
    <section className="page glass">
      <h1 className="page-title">Evenimente</h1>
      <p className="page-subtitle">Întâlniri și workshopuri de recreere în București.</p>

      {isAdmin && !editing && <button className="cta-btn small admin-add" onClick={() => setEditing({})}>+ Adaugă eveniment</button>}
      {isAdmin && editing && (
        <EventForm key={editing.id || 'new'} user={user} item={editing} onCancel={() => setEditing(null)} onSaved={() => { setEditing(null); load() }} />
      )}

      {error && <p className="error">{error}</p>}
      {!error && events === null && <p className="empty">Se încarcă...</p>}
      {events !== null && upcoming.length === 0 && <p className="empty">Momentan nu sunt evenimente programate.</p>}
      <div className="cards">{upcoming.map(card)}</div>

      {isAdmin && past.length > 0 && (
        <>
          <h3>Evenimente trecute</h3>
          <div className="cards">{past.map(card)}</div>
        </>
      )}
    </section>
  )
}

export default EventsPage
