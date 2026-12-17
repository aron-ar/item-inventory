// Permite crear enlaces de navegación entre las páginas - indica dónde debe mostrarse el componente correspondiente a la ruta hija
import { NavLink, Outlet } from 'react-router-dom'
import { useUser } from '../../context/UserContext'

function AppLayout() {
  // destructuring
  const { users, currentUser, setCurrentUser, loading } = useUser()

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
            <span className="app-brand-name">
              Personal Item Inventory
            </span>
          </div>

          <nav className="main-navigation">
            <NavLink to="/" end>Dashboard</NavLink>
            <NavLink to="/items">My Items</NavLink>
            <NavLink to="/groups">Groups</NavLink>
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
