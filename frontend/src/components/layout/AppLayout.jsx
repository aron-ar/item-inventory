
import { NavLink, Outlet } from 'react-router-dom'

function AppLayout() {
  return (
    <div className="app-layout">
      <header className="app-header">
        <div className="app-brand">
          <span className="app-brand-name">Personal Item Inventory</span>
        </div>

        <nav className="main-navigation">
          <NavLink to="/" end>
            Dashboard
          </NavLink>

          <NavLink to="/items">
            My Items
          </NavLink>

          <NavLink to="/groups">
            Groups
          </NavLink>
        </nav>
      </header>

      <main className="app-content">
        <Outlet />
      </main>
    </div>
  )
}

export default AppLayout
