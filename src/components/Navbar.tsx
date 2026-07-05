import { NavLink, useNavigate } from 'react-router-dom'
import { useAuth } from '../context/useAuth'

export function Navbar() {
  const navigate = useNavigate()
  const { isAuthenticated, logout, user } = useAuth()
  const fullName = user ? `${user.firstName ?? ''} ${user.lastName ?? ''}`.trim() : ''
  const displayName = fullName || user?.username || 'Sesion activa'

  function handleLogout() {
    logout()
    navigate('/login')
  }

  return (
    <header className="navbar topbar">
      <NavLink to="/flights" className="brand btn btn-ghost" aria-label="Ir a vuelos">
        <span className="brand-mark">FA</span>
        <span>
          <strong>Fly Away</strong>
          <small>Travel</small>
        </span>
      </NavLink>

      <nav className="nav-links menu menu-horizontal rounded-box" aria-label="Navegacion principal">
        <li>
          <NavLink to="/flights">Vuelos</NavLink>
        </li>
        {isAuthenticated && (
          <li>
            <NavLink to="/bookings">Mis reservas</NavLink>
          </li>
        )}
        {!isAuthenticated && (
          <li>
            <NavLink to="/register">Registro</NavLink>
          </li>
        )}
        {!isAuthenticated && (
          <li>
            <NavLink to="/login">Login</NavLink>
          </li>
        )}
      </nav>

      <div className="session-box">
        {isAuthenticated ? (
          <>
            <span className="badge badge-outline user-chip">{displayName}</span>
            <button type="button" className="btn btn-outline btn-sm ghost-button" onClick={handleLogout}>
              Salir
            </button>
          </>
        ) : (
          <span className="badge badge-ghost user-chip muted">Invitado</span>
        )}
      </div>
    </header>
  )
}
