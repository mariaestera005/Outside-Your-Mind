import { useState } from 'react'
import { updateNotifyEmail } from './api.js'

// Emailul pentru notificări e opțional: îl primește doar ca să afle că ai un răspuns nou, fără textul răspunsului.
function NotifySettings({ user }) {
  const [saved, setSaved] = useState(user.notify_email || '') // adresa salvată acum ('' = fără notificări)
  const [email, setEmail] = useState('')
  const [message, setMessage] = useState('')
  const [busy, setBusy] = useState(false)

  async function save(value) {
    setBusy(true)
    setMessage('')
    try {
      const result = await updateNotifyEmail(value, user.token)
      setSaved(result.notify_email || '')
      setEmail('')
      setMessage(result.notify_email ? 'Salvat.' : 'Notificările au fost oprite.')
    } catch (err) {
      setMessage(err.message)
    }
    setBusy(false)
  }

  return (
    <div className="notify-box">
      <h3 className="side-title">Notificări</h3>
      {saved ? (
        <>
          <p className="muted small">Te anunțăm pe <b>{saved}</b> când primești un răspuns (fără textul lui).</p>
          <button type="button" className="ghost-btn" disabled={busy} onClick={() => save('')}>Oprește notificările</button>
        </>
      ) : (
        <form onSubmit={(e) => { e.preventDefault(); if (email.trim()) save(email.trim()) }}>
          <p className="muted small">Vrei să afli când ți se răspunde? Lasă un email (opțional). Nu trimitem textul răspunsului.</p>
          <input className="subject-input" type="email" placeholder="email@exemplu.ro" value={email}
            onChange={(e) => setEmail(e.target.value)} aria-label="Email pentru notificări" autoComplete="email" />
          <button type="submit" className="ghost-btn" disabled={busy || !email.trim()}>Salvează</button>
        </form>
      )}
      {message && <p className="muted small">{message}</p>}
    </div>
  )
}

export default NotifySettings
