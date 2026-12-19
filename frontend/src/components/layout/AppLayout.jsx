// Permite crear enlaces de navegación entre las páginas - indica dónde debe mostrarse el componente correspondiente a la ruta hija
import { useState } from 'react'
import { NavLink, Outlet, useNavigate } from 'react-router-dom'
import { useUser } from '../../context/userContext.js'
import LandingIcon from '../landing/LandingIcon'

function AppLayout() {
  // destructuring
  const { currentUser, logout, loading } = useUser()
  const navigate = useNavigate()
  const [logoutError, setLogoutError] = useState('')

  async function handleLogout() {
    setLogoutError('')
    try {
      await logout()
      navigate('/login', { replace: true })
    } catch (requestError) {
      setLogoutError(requestError.message)
    }
  }

  return (
    <div className="app-layout">
      <header className="app-header">
        <div className="app-header-inner">
          <div className="app-brand">
            <span className="app-brand-icon"><LandingIcon name="box" size={23} /></span>
            <span className="app-brand-copy">
              <span className="app-brand-name">Personal Item Inventory</span>
              <span className="app-brand-caption">Your workspace</span>
            </span>
          </div>

          <nav className="main-navigation" aria-label="Workspace navigation">
            <NavLink to="/dashboard"><LandingIcon name="grid" size={18} /> Dashboard</NavLink>
            <NavLink to="/items"><LandingIcon name="box" size={18} /> My Items</NavLink>
            <NavLink to="/groups"><LandingIcon name="users" size={18} /> Groups</NavLink>
            <NavLink to="/profile"><LandingIcon name="user" size={18} /> Profile</NavLink>
          </nav>

          <div className="user-selector">
            <span className="user-identity">
              <span className="user-avatar" aria-hidden="true">
                <LandingIcon name="user" size={17} />
              </span>
              <span className="user-display-name">{currentUser?.displayName}</span>
            </span>
            {logoutError && <p role="alert">{logoutError}</p>}
            <button type="button" className="logout-button" onClick={handleLogout} disabled={loading}>
              <LandingIcon name="logout" size={17} /> <span>Log out</span>
            </button>
          </div>
        </div>
      </header>

      {/* Espacio donde React Router inserta el componente de la ruta hija activa */}
      <main className="app-content">
        <Outlet />
      </main>
    </div>
  )
}

export default AppLayout
