import { useState } from 'react'
import { login, register } from './api.js'

// onLogin vine din App și anunță aplicația cine s-a logat
function LoginPage({ onLogin, setPage }) {
  const [mode, setMode] = useState('login') // 'login' = intră în cont, 'register' = creează cont
  const [username, setUsername] = useState('')
  const [notifyEmail, setNotifyEmail] = useState('') // opțional, doar la cont nou
  const [password, setPassword] = useState('')
  const [confirm, setConfirm] = useState('')
  const [error, setError] = useState('')
  const [busy, setBusy] = useState(false)

  const isRegister = mode === 'register'

  function switchMode() {
    setMode(isRegister ? 'login' : 'register')
    setError('')
    setPassword('')
    setConfirm('')
  }

  async function handleSubmit(e) {
    e.preventDefault() // oprește reîncărcarea paginii
    if (isRegister && password !== confirm) {
      setError('Parolele nu se potrivesc.')
      return
    }
    setBusy(true)
    setError('')
    try {
      // Ambele returnează { id, name, username, role, notify_email, token }; după creare contul e și autentificat
      onLogin(isRegister ? await register(username, password, notifyEmail) : await login(username, password))
    } catch (err) {
      setError(err.message)
      setBusy(false)
    }
  }

  return (
    <section className="page glass narrow">
      <h1 className="page-title">{isRegister ? 'Creează un cont' : 'Bine ai revenit'}</h1>
      <p className="page-subtitle">
        {isRegister
          ? 'Ai nevoie doar de un nume de utilizator și o parolă. Contul e ca să-ți păstrezi conversațiile și jurnalul.'
          : 'Intră în cont ca să scrii voluntarilor și să-ți păstrezi conversațiile.'}
      </p>
      <form className="form" onSubmit={handleSubmit}>
        <input type="text" placeholder="Nume de utilizator" value={username} onChange={(e) => setUsername(e.target.value)}
          minLength={isRegister ? 3 : undefined} maxLength={20} required autoComplete="username" />
        {isRegister && <p className="muted small">3-20 de caractere: litere, cifre, _ . sau -. Alege un nume care nu te dă de gol.</p>}
        <input type="password" placeholder={isRegister ? 'Parolă (minimum 8 caractere)' : 'Parolă'} value={password}
          onChange={(e) => setPassword(e.target.value)} minLength={isRegister ? 8 : undefined} required
          autoComplete={isRegister ? 'new-password' : 'current-password'} />
        {isRegister && (
          <>
            <input type="password" placeholder="Repetă parola" value={confirm} onChange={(e) => setConfirm(e.target.value)}
              required autoComplete="new-password" />
            <input type="email" placeholder="Email pentru notificări (opțional)" value={notifyEmail}
              onChange={(e) => setNotifyEmail(e.target.value)} autoComplete="email" />
            <p className="muted small">
              Dacă îl completezi, te anunțăm pe email când primești un răspuns (fără textul lui). Îl poți șterge oricând din chat.
            </p>
          </>
        )}
        {error && <p className="error">{error}</p>}
        <button type="submit" className="cta-btn" disabled={busy}>
          {busy ? 'Se încarcă...' : isRegister ? 'Creează cont' : 'Intră în cont'}
        </button>
      </form>
      <p className="form-switch muted">
        {isRegister ? 'Ai deja cont?' : 'Nu ai cont?'}{' '}
        <button type="button" className="link-btn" onClick={switchMode}>
          {isRegister ? 'Intră în cont' : 'Creează unul'}
        </button>
      </p>
      <p className="form-switch muted small">
        Ești voluntar(ă)?{' '}
        <button type="button" className="link-btn" onClick={() => setPage('volunteer-login')}>Login voluntari</button>
      </p>
    </section>
  )
}

export default LoginPage
