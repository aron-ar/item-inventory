// Permite crear enlaces de navegación entre las páginas - indica dónde debe mostrarse el componente correspondiente a la ruta hija
import { NavLink, Outlet, useNavigate } from 'react-router-dom'
import { useUser } from '../../context/userContext.js'
import LandingIcon from '../landing/LandingIcon'

function AppLayout() {
  // destructuring
  const { users, currentUser, setCurrentUser, loading } = useUser()
  const navigate = useNavigate()

  // Ejecuta cuando el usuario cambia la selección del menú desplegable
  function handleUserChange(event) {
    const selectedUser = users.find(
      (user) => user.id === event.target.value
    )
    // Actualiza el estado compartido por el contexto
    setCurrentUser(selectedUser || null)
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
            <label htmlFor="demo-user">Demo user</label>

            <select
              id="demo-user"
              value={currentUser?.id || ''}
              onChange={handleUserChange}
              disabled={loading}
            >
              {users.map((user) => (
                <option key={user.id} value={user.id}>
                  {user.displayName}
                </option>
              ))}
            </select>
            <button type="button" className="logout-button" onClick={() => {
              setCurrentUser(null)
              navigate('/', { replace: true })
            }}><LandingIcon name="logout" size={17} /> <span>Log out</span></button>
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
