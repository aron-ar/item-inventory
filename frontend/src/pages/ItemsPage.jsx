
import { useEffect, useState } from 'react'
import { Link } from 'react-router-dom'
import { useUser } from '../context/userContext.js'
import { getItems } from '../services/itemService'
import { getCategories } from '../services/categoryService'
import LandingIcon from '../components/landing/LandingIcon'
import '../styles/pages/ItemsPage.css'
//das
function ItemsPage() {
  const { currentUser, loading: userLoading, error: userError } = useUser()

  // Items recibidos del backend  
  const [items, setItems] = useState([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState(null)
  // Categorias disponibles
  const [categories, setCategories] = useState([])
  // Texto de busqueda
  const [searchTerm, setSearchTerm] = useState('')
  const [selectedParentCategory, setSelectedParentCategory] = useState('')
  const [selectedSubcategory, setSelectedSubcategory] = useState('')
  const [selectedCondition, setSelectedCondition] = useState('')
  const [selectedDecision, setSelectedDecision] = useState('')
  // Criterio de ordenamiento inicial
  const [sortBy, setSortBy] = useState('name-asc')

  const parentCategories = categories.filter((category) => !category.parentId)
  const subcategories = categories.filter(
    (category) => category.parentId === selectedParentCategory
  )

  // Filtrar items
  const filteredItems = items.filter((item) => {

    // Filtrar por nombre
    const matchesSearch = item.name
      .toLowerCase()
      .includes(searchTerm.trim().toLowerCase())

    //Filtrar por categoria
    const matchesCategory =
      !selectedParentCategory ||
      (selectedSubcategory
        ? item.categoryId === selectedSubcategory
        : item.categoryId === selectedParentCategory ||
          categories.some(
            (category) =>
              category.id === item.categoryId &&
              category.parentId === selectedParentCategory
          ))

    // Filtrar por condición
    const matchesCondition =
      !selectedCondition || item.condition === selectedCondition

    //Filtrar por estado de gestión
    const matchesDecision =
      !selectedDecision ||
      item.managementDecision === selectedDecision

    // Combina todos los filtros
    return (
      matchesSearch &&
      matchesCategory &&
      matchesCondition &&
      matchesDecision
    )
  })

  // Ordenar items
  const sortedItems = [...filteredItems].sort((a, b) => {
    switch (sortBy) {
      case 'name-asc':
        return a.name.localeCompare(b.name)

      case 'name-desc':
        return b.name.localeCompare(a.name)

      case 'quantity-desc':
        return b.quantity - a.quantity

      case 'quantity-asc':
        return a.quantity - b.quantity

      case 'newest':
        return new Date(b.createdAt) - new Date(a.createdAt)

      case 'oldest':
        return new Date(a.createdAt) - new Date(b.createdAt)

      default:
        return 0
    }
  })

  // Carga de items y cateegorias desde backend
  useEffect(() => {
    //Verifica user
    if (!currentUser?.id) return

    let isActive = true

    async function loadItems() {
      try {
        setLoading(true)
        setError(null)

        const [data, categoriesData] = await Promise.all([
          getItems(), getCategories(),
        ])

        if (isActive) {
          setItems(data)
          setCategories(categoriesData)
        }
      } catch (err) {
        if (isActive) {
          setError(err.message)
        }
      } finally {
        if (isActive) {
          setLoading(false)
        }
      }
    }

    loadItems()

    return () => {
      isActive = false
    }
  }, [currentUser?.id])

  if (userLoading) return <main className="page">Loading account...</main>
  if (userError) return <main className="page">Error: {userError}</main>
  if (!currentUser) return <main className="page">No active account.</main>
  if (loading) {
    return <main className="page">Loading items...</main>
  }

  if (error) {
    return <main className="page">Error: {error}</main>
  }

  return (
    <main className="items-page">
      <header className="items-page-header">
        <div>
          <h1>My Items</h1>
          <p>Manage and organize your personal inventory.</p>
        </div>

        <Link className="primary-button" to="/items/new">
          + Add Item
        </Link>
      </header>

      <div className="items-controls">
        <div className="items-search">
          <input
            type="search"
            placeholder="Search items by name..."
            value={searchTerm}
            onChange={(event) => setSearchTerm(event.target.value)}
          />
        </div>

        <div className="items-filters">
          <div className="items-filter">
            <label htmlFor="main-category-filter">Main category</label>
            <select
              id="main-category-filter"
              value={selectedParentCategory}
              onChange={(event) => {
                setSelectedParentCategory(event.target.value)
                setSelectedSubcategory('')
              }}
            >
              <option value="">All categories</option>

              {parentCategories.map((category) => (
                <option key={category.id} value={category.id}>
                  {category.name}
                </option>
              ))}
            </select>
          </div>

          <div className="items-filter">
            <label htmlFor="subcategory-filter">Subcategory</label>
            <select
              id="subcategory-filter"
              value={selectedSubcategory}
              onChange={(event) => setSelectedSubcategory(event.target.value)}
              disabled={!selectedParentCategory || subcategories.length === 0}
            >
              <option value="">
                {selectedParentCategory
                  ? 'All subcategories'
                  : 'Select a main category first'}
              </option>

              {subcategories.map((category) => (
                <option key={category.id} value={category.id}>
                  {category.name}
                </option>
              ))}
            </select>
          </div>

          <div className="items-filter">
            <label>Condition</label>
            <select
              value={selectedCondition}
              onChange={(event) => setSelectedCondition(event.target.value)}
            >
              <option value="">All conditions</option>
              <option value="New">New</option>
              <option value="Like new">Like new</option>
              <option value="Good">Good</option>
              <option value="Acceptable">Acceptable</option>
              <option value="Poor">Poor</option>
              <option value="For parts">For parts</option>
            </select>
          </div>

          <div className="items-filter">
            <label>Status</label>
            <select
              value={selectedDecision}
              onChange={(event) => setSelectedDecision(event.target.value)}
            >
              <option value="">All statuses</option>
              <option value="In use">In use</option>
              <option value="In storage">In storage</option>
              <option value="Loaned">Loaned</option>
              <option value="For sale">For sale</option>
              <option value="Broken">Broken</option>
              <option value="Needs repair">Needs repair</option>
            </select>
          </div>

          <div className="items-filter">
            <label>Sort by</label>
            <select
              value={sortBy}
              onChange={(event) => setSortBy(event.target.value)}
            >
              <option value="name-asc">Name (A–Z)</option>
              <option value="name-desc">Name (Z–A)</option>
              <option value="quantity-desc">Quantity (High to Low)</option>
              <option value="quantity-asc">Quantity (Low to High)</option>
              <option value="newest">Newest first</option>
              <option value="oldest">Oldest first</option>
            </select>
          </div>
          <button
            type="button"
            className="clear-filters-button"
            onClick={() => {
              setSearchTerm('')
              setSelectedParentCategory('')
              setSelectedSubcategory('')
              setSelectedCondition('')
              setSelectedDecision('')
              setSortBy('name-asc')
            }}
          >
            Clear filters
          </button>
        </div>
      </div>



      <div className="items-toolbar">
        <h2>Your inventory</h2>

        <span className="items-count">
          {filteredItems.length} {filteredItems.length === 1 ? 'item' : 'items'}
        </span>
      </div>


      {items.length === 0 ? (
        <div className="items-empty-state">
          <h2>Your inventory is empty</h2>
          <p>Start by adding your first personal item.</p>
          <Link className="primary-button" to="/items/new">
            Add your first item
          </Link>
        </div>
      ) : filteredItems.length === 0 ? (
        <div className="items-empty-state">
          <h2>No items found</h2>
          <p>Try adjusting your search or filters.</p>
        </div>
      ) : (
        <section className="items-grid">
          {sortedItems.map((item) => (
            <article className="item-card" key={item.id}>
              <div className="item-card-header">
                <div className="workspace-card-title">
                  <span className="workspace-card-icon"><LandingIcon name="box" size={19} /></span>
                  <h2>{item.name}</h2>
                </div>
                <span className="item-quantity">
                  Qty: {item.quantity}
                </span>
              </div>

              <div className="item-card-details">
                <p>
                  <span>Category</span>
                  {categories.find(
                    (category) => category.id === item.categoryId
                  )?.name || 'Uncategorized'}
                </p>

                <p>
                  <span>Location</span>
                  {item.location}
                </p>

                <p>
                  <span>Condition</span>
                  {item.condition}
                </p>

                <p>
                  <span>Status</span>
                  {item.managementDecision}
                </p>
              </div>

              <div className="item-card-footer">
                <Link to={`/items/${item.id}`}>
                  View details <LandingIcon name="arrow" size={16} />
                </Link>
              </div>
            </article>
          ))}
        </section>
      )}

    </main>
  )
}

export default ItemsPage
