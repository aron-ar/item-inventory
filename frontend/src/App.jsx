// Gestion de rutas
import { Routes, Route, Navigate, Outlet } from 'react-router-dom'
import { useUser } from './context/userContext.js'
import './App.css'

import AppLayout from './components/layout/AppLayout'

import DashboardPage from './pages/DashboardPage'
import ItemsPage from './pages/ItemsPage'
import NewItemPage from './pages/NewItemPage'
import ItemDetailsPage from './pages/ItemDetailsPage'
import GroupsPage from './pages/GroupsPage'
import GroupDetailsPage from './pages/GroupDetailsPage'
import NotFoundPage from './pages/NotFoundPage'
import EditItemPage from './pages/EditItemPage'
import PublicItemPage from './pages/PublicItemPage'
import LandingPage from './pages/LandingPage'
import EntryPage from './pages/EntryPage'
import ProfilePage from './pages/ProfilePage'

function WorkspaceRoutes() {
  const { currentUser, loading, error } = useUser()
  if (loading) return <p>Loading account...</p>
  if (error) return <p>Unable to load your account: {error}</p>
  return currentUser ? <Outlet /> : <Navigate to="/login" replace />
}

function PublicEntry({ children }) {
  const { currentUser, loading } = useUser()
  if (loading) return <p>Loading account...</p>
  return currentUser ? <Navigate to="/dashboard" replace /> : children
}

function App() {
  return (
    <Routes>
      <Route path="/shared/:token" element={<PublicItemPage />} />
      <Route path="/" element={<PublicEntry><LandingPage /></PublicEntry>} />
      <Route path="/login" element={<PublicEntry><EntryPage /></PublicEntry>} />
      <Route path="/register" element={<PublicEntry><EntryPage registration /></PublicEntry>} />
      <Route path="/reactivate" element={<PublicEntry><EntryPage reactivation /></PublicEntry>} />

      <Route element={<WorkspaceRoutes />}>
      <Route element={<AppLayout />}>
        <Route path="dashboard" element={<DashboardPage />} />
        <Route path="profile" element={<ProfilePage />} />

        <Route path="items" element={<ItemsPage />} />
        <Route path="items/new" element={<NewItemPage />} />
        <Route path="items/:id" element={<ItemDetailsPage />} />
        <Route path="items/:id/edit" element={<EditItemPage />} />

        <Route path="groups" element={<GroupsPage />} />
        <Route path="groups/:id" element={<GroupDetailsPage />} />
        <Route path="groups/:id/members" element={<GroupDetailsPage />} />

      </Route>
      </Route>
      <Route path="*" element={<NotFoundPage />} />
    </Routes>

  )
}

export default App
