import { useState, useRef, useEffect } from 'react'
import { sendChatMessage, getChatMessages, deleteChat } from './api.js'
import { newConversation as makeConversation } from './chatUtils.js'
import NotifySettings from './NotifySettings.jsx'

// Conversațiile vin din App (user = contul logat sau null). Utilizatorii neautentificați nu au nimic salvat:
// la refresh sau la închiderea paginii conversația dispare.
function ChatPage({ user, setPage, conversations, setConversations, activeId, setActiveId }) {
  const token = user?.token
  const [text, setText] = useState('') // ce scrie userul
  const [loading, setLoading] = useState(false) // true cât se trimite mesajul
  const [error, setError] = useState('')
  const [subject, setSubject] = useState('') // subiectul conversației noi, scris de utilizator

  const active = conversations.find((c) => c.id === activeId) || conversations[0]

  // Scroll automat la ultimul mesaj
  const bottomRef = useRef(null)
  useEffect(() => {
    bottomRef.current?.scrollIntoView({ behavior: 'smooth' })
  }, [active.messages, loading])

  // La 5 secunde întreabă serverul dacă un voluntar a răspuns și adaugă răspunsurile noi
  const conversationsRef = useRef(conversations)
  conversationsRef.current = conversations
  useEffect(() => {
    async function checkReplies() {
      for (const c of conversationsRef.current) {
        if (c.messages.length === 0) continue // conversație încă necomunicată serverului
        try {
          const fromServer = await getChatMessages(c.id, token)
          const replies = fromServer.filter((m) => m.from === 'volunteer')
          setConversations((prev) =>
            prev.map((x) => {
              if (x.id !== c.id) return x
              const fresh = replies.filter((r) => !x.messages.some((m) => m.id === r.id))
              if (fresh.length === 0) return x
              return { ...x, messages: [...x.messages, ...fresh.map((r) => ({ id: r.id, from: 'bot', text: r.text }))] }
            })
          )
        } catch {} // serverul poate fi oprit; încercăm din nou peste 5 secunde
      }
    }
    checkReplies()
    const timer = setInterval(checkReplies, 5000)
    return () => clearInterval(timer)
  }, [token])

  // Subiectul scris pentru o conversație nu trece la alta
  useEffect(() => { setSubject('') }, [activeId])

  function newConversation() {
    const conversation = makeConversation()
    setConversations((prev) => [conversation, ...prev])
    setActiveId(conversation.id)
  }

  // Șterge o conversație (și de pe server, dacă are mesaje); dacă era deschisă, trece la alta
  async function deleteConversation(id) {
    if (!window.confirm('Ștergi definitiv această conversație? Nu se poate anula.')) return
    const target = conversations.find((c) => c.id === id)
    if (target.messages.length > 0) {
      try {
        await deleteChat(id, token)
      } catch (err) {
        setError(err.message)
        return
      }
    }
    setError('')
    const left = conversations.filter((c) => c.id !== id)
    if (left.length === 0) {
      const fresh = makeConversation()
      setConversations([fresh])
      setActiveId(fresh.id)
      return
    }
    setConversations(left)
    if (id === active.id) setActiveId(left[0].id)
  }

  // Adaugă un mesaj în conversația cu id-ul dat; la primul mesaj, subiectul scris de user devine titlul
  function addMessage(id, message, newTitle) {
    setConversations((prev) =>
      prev.map((c) =>
        c.id !== id ? c : {
          ...c,
          title: newTitle ? newTitle.slice(0, 40) : c.title,
          messages: [...c.messages, message],
        }
      )
    )
  }

  async function send(content) {
    if (content.trim() === '' || loading) return
    const id = active.id
    const first = active.messages.length === 0 // la primul mesaj se cere și subiectul
    const cleanSubject = subject.trim()
    if (first && cleanSubject === '') {
      setError('Scrie un subiect pentru conversație.')
      return
    }
    setError('')
    setLoading(true)
    try {
      await sendChatMessage(id, content, token, first ? cleanSubject : undefined) // trimite mesajul către voluntari (api.js)
      addMessage(id, { from: 'user', text: content }, first ? cleanSubject : null) // apare în chat doar după ce serverul l-a primit
      setText('')
      if (first) setSubject('')
    } catch (err) {
      setError(err.message) // textul și subiectul rămân în câmpuri, ca să poți încerca din nou
    }
    setLoading(false)
  }

  // Chatul se folosește doar cu cont: fără cont arătăm invitația de intrare (hook-urile de mai sus rulează oricum)
  if (!user) {
    return (
      <section className="page glass narrow">
        <h1 className="page-title">Intră în cont ca să scrii</h1>
        <p className="page-subtitle">
          Contul e doar ca să-ți păstrezi conversațiile și să vezi răspunsul voluntarilor. Ai nevoie doar de un nume de
          utilizator și o parolă, fără date personale.
        </p>
        <button type="button" className="cta-btn" onClick={() => setPage('login')}>Intră sau creează un cont</button>
      </section>
    )
  }

  return (
    <div className="chat-layout">
      {/* STÂNGA: istoricul conversațiilor */}
      <aside className="history glass">
        <button className="cta-btn" onClick={newConversation}>+ Conversație nouă</button>
        <h3 className="side-title">Istoric</h3>
        {conversations.map((c) => (
          <div key={c.id} className="item-row">
            <button className={c.id === active.id ? 'item active' : 'item'} onClick={() => setActiveId(c.id)}>
              {c.title}
            </button>
            <button className="del-btn" title="Șterge conversația" aria-label="Șterge conversația" onClick={() => deleteConversation(c.id)}>×</button>
          </div>
        ))}
        <NotifySettings user={user} />
      </aside>

      {/* DREAPTA: chatbox-ul */}
      <section className="chatbox glass">
        <div className="messages">
          {active.messages.length === 0 && (
            <div className="hero">
              <h1>Cum te simți <span className="gradient-text">astăzi?</span></h1>
              <p>Spune-ne ce te frământă. Aici ai un spațiu sigur, fără judecată.</p>
            </div>
          )}
          {active.messages.map((m, i) => (
            <div key={i} className={'bubble ' + m.from}>{m.text}</div>
          ))}
          {!error && active.messages.length > 0 && active.messages[active.messages.length - 1].from === 'user' && (
            <p className="muted small">Mesajul tău a ajuns la voluntari. Răspunsul va apărea aici.</p>
          )}
          <div ref={bottomRef} />
        </div>

        {error && <p className="error">{error}</p>}

        {/* Subiectul se scrie o singură dată, la începutul conversației; voluntarii îl văd ca titlu în inbox */}
        {active.messages.length === 0 && (
          <input
            className="subject-input"
            aria-label="Subiect"
            placeholder="Subiect (ex: stres înainte de examene)"
            maxLength={80}
            value={subject}
            onChange={(e) => setSubject(e.target.value)}
          />
        )}

        {/* Enter în câmpul de text trimite formularul */}
        <form className="composer" onSubmit={(e) => { e.preventDefault(); send(text) }}>
          <input placeholder="Scrie aici ce simți..." value={text} onChange={(e) => setText(e.target.value)} />
          <button type="submit" className="send-btn" disabled={loading}>→</button>
        </form>
      </section>
    </div>
  )
}

export default ChatPage
