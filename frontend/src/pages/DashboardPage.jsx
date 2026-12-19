
import { useEffect, useState } from 'react'
import { useUser } from '../context/userContext.js'
import { getItems } from '../services/itemService'
import { getGroups } from '../services/groupService'
import { Link } from 'react-router-dom'
import LandingIcon from '../components/landing/LandingIcon'
import '../styles/pages/DashboardPage.css'

// Obtener usuario seleccionado y definir estados
function DashboardPage() {
  // destructuring
  const { currentUser, loading: userLoading, error: userError } = useUser()

  const [itemCount, setItemCount] = useState(0)
  const [groupCount, setGroupCount] = useState(0)
  const [loadingData, setLoadingData] = useState(true)
  const [dashboardError, setDashboardError] = useState(null)

  // Obtener items y grupos del usuario
  useEffect(() => {
    // Verifica usuario
    if (!currentUser?.id) return

    let isActive = true

    async function loadDashboardData() {
      try {
        // Indica que comenzó la carga
        setLoadingData(true)
        setDashboardError(null)

        const [items, groups] = await Promise.all([
          getItems(currentUser.id),
          getGroups(currentUser.id),
        ])

        // Calculo de indicadores
        if (isActive) {
          setItemCount(items.length)
          setGroupCount(
            groups.filter((group) => group.role === 'owner').length
          )
        }
      } catch (error) {
        if (isActive) {
          setDashboardError(error.message)
        }
      } finally {
        if (isActive) {
          setLoadingData(false)
        }
      }
    }

    loadDashboardData()

    return () => {
      isActive = false
    }
  }, [currentUser?.id])

  if (userLoading) {
    return <main className="dashboard-page">Loading users...</main>
  }

  if (userError) {
    return <main className="dashboard-page">Error: {userError}</main>
  }

  if (!currentUser) {
    return <main className="dashboard-page">No demo users available.</main>
  }

  if (loadingData) {
    return <main className="dashboard-page">Loading dashboard...</main>
  }

  if (dashboardError) {
    return <main className="dashboard-page">Error: {dashboardError}</main>
  }

  return (
    <div className="dashboard-page">
      <header className="dashboard-header">
        <div>
          <div className="workspace-kicker"><span /> WORKSPACE OVERVIEW</div>
          <h1 className="dashboard-title">Welcome, {currentUser.displayName}</h1>
          <p className="dashboard-description">Overview of your personal inventory and groups.</p>
        </div>
        <Link to="/items/new" className="primary-button dashboard-add">
          <LandingIcon name="plus" size={18} /> Add item
        </Link>
      </header>

      <section className="dashboard-metrics">
        <article className="dashboard-metric-card">
          <div className="dashboard-metric-top">
            <span className="dashboard-metric-label">My Items</span>
            <span className="metric-icon"><LandingIcon name="box" /></span>
          </div>

          <span className="dashboard-metric-value">{itemCount}</span>
          <span className="dashboard-metric-description">
            Items in your inventory
          </span>
        </article>

        <article className="dashboard-metric-card">
          <div className="dashboard-metric-top">
            <span className="dashboard-metric-label">My Groups</span>
            <span className="metric-icon"><LandingIcon name="users" /></span>
          </div>

          <span className="dashboard-metric-value">{groupCount}</span>
          <span className="dashboard-metric-description">
            Groups you own
          </span>
        </article>
      </section>
    </div>
  )
}

export default DashboardPage
