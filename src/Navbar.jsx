// Bara de sus. Primește de la App: pagina curentă, funcția care schimbă pagina,
// userul logat și funcția de logout.
function Navbar({ page, setPage, user, onLogout }) {
  const isVolunteer = user?.role === 'volunteer'
  const isAdmin = user?.role === 'admin'
  // Adminul răspunde ca un voluntar (Inbox) și poate edita cărțile și podcasturile; nu are chat propriu sau jurnal
  const links = isAdmin
    ? [['inbox', 'Inbox'], ['books', 'Cărți'], ['podcasts', 'Podcasturi'], ['breathing', 'Respirație'], ['events', 'Evenimente'], ['games', 'Jocuri'], ['sounds', 'Sunete'], ['contact', 'Contact']]
    : [['chat', 'Acasă'], ['books', 'Cărți'], ['podcasts', 'Podcasturi'], ['breathing', 'Respirație'], ['events', 'Evenimente'], ['games', 'Jocuri'], ['sounds', 'Sunete'], ['contact', 'Contact'], ['journal', 'Jurnal']]

  return (
    <header className="navbar glass">
      <div className="logo"><span className="logo-dot" />Outside Your Mind</div>

      {isVolunteer ? (
        <span className="badge">Spațiu voluntar</span>
      ) : (
        <nav>
          {links.map(([id, label]) => (
            <button key={id} className={page === id ? 'nav-btn active' : 'nav-btn'} onClick={() => setPage(id)}>
              {label}
            </button>
          ))}
        </nav>
      )}

      {user ? (
        <div>
          <span className="hello">{user.name}</span>
          <button className="nav-btn" onClick={onLogout}>Logout</button>
        </div>
      ) : (
        <div>
          <button className="nav-btn" onClick={() => setPage('volunteer-login')}>Voluntari</button>
          <button className="cta-btn small" onClick={() => setPage('login')}>Login</button>
        </div>
      )}
    </header>
  )
}

export default Navbar
