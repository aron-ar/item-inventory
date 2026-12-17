// Gestion de rutas
import { Routes, Route } from 'react-router-dom'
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

function App() {
  return (
    <Routes>
      <Route path="/shared/:token" element={<PublicItemPage />} />

      <Route path="/" element={<AppLayout />}>
        <Route index element={<DashboardPage />} />

        <Route path="items" element={<ItemsPage />} />
        <Route path="items/new" element={<NewItemPage />} />
        <Route path="items/:id" element={<ItemDetailsPage />} />
        <Route path="items/:id/edit" element={<EditItemPage />} />

        <Route path="groups" element={<GroupsPage />} />
        <Route path="groups/:id" element={<GroupDetailsPage />} />
        <Route path="groups/:id/members" element={<GroupDetailsPage />} />

        {/* Pagina no encontrada */}
        <Route path="*" element={<NotFoundPage />} />
      </Route>
    </Routes>

  )
}

export default App
