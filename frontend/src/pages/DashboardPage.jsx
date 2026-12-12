
import { useEffect, useState } from 'react'
import { useUser } from '../context/UserContext'
import { getItems } from '../services/itemService'
import { getGroups } from '../services/groupService'
import './DashboardPage.css'

function DashboardPage() {
  const { currentUser, loading: userLoading, error: userError } = useUser()

  const [itemCount, setItemCount] = useState(0)
  const [groupCount, setGroupCount] = useState(0)
  const [loadingData, setLoadingData] = useState(true)
  const [dashboardError, setDashboardError] = useState(null)

  useEffect(() => {
    if (!currentUser?.id) return

    let isActive = true

    async function loadDashboardData() {
      try {
        setLoadingData(true)
        setDashboardError(null)

        const [items, groups] = await Promise.all([
          getItems(currentUser.id),
          getGroups(currentUser.id),
        ])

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
        <h1 className="dashboard-title">Dashboard</h1>
        <p className="dashboard-description">
          Overview of your personal inventory and groups.
        </p>
      </header>

      <section className="dashboard-metrics">
        <article className="dashboard-metric-card">
          <div className="dashboard-metric-top">
            <span className="dashboard-metric-label">My Items</span>
            <div className="dashboard-metric-icon">
              <span className="icon-package" aria-hidden="true">▣</span>
            </div>
          </div>

          <span className="dashboard-metric-value">{itemCount}</span>
          <span className="dashboard-metric-description">
            Items in your inventory
          </span>
        </article>

        <article className="dashboard-metric-card">
          <div className="dashboard-metric-top">
            <span className="dashboard-metric-label">My Groups</span>
            <div className="dashboard-metric-icon">
              <span className="icon-groups" aria-hidden="true">♧</span>
            </div>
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
