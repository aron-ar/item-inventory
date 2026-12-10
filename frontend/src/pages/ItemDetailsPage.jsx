
import { useEffect, useState } from 'react'
import { useNavigate, useParams } from 'react-router-dom'
import { useUser } from '../context/UserContext'
import { getItemById, deleteItem } from '../services/itemService'
import './ItemDetailsPage.css'

function ItemDetailsPage() {
  const { id } = useParams()
  const navigate = useNavigate()
  const { currentUser } = useUser()

  const [item, setItem] = useState(null)
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')

  const [deleting, setDeleting] = useState(false)

  useEffect(() => {
    if (!currentUser) return

    async function loadItem() {
      setLoading(true)
      setError('')

      try {
        const data = await getItemById(currentUser.id, id)
        setItem(data)
      } catch (err) {
        setError(err.message)
      } finally {
        setLoading(false)
      }
    }

    loadItem()
  }, [currentUser, id])

  async function handleDelete() {
    const confirmed = window.confirm(
      `Are you sure you want to delete "${item.name}"? This action cannot be undone.`
    )

    if (!confirmed) return

    setDeleting(true)
    setError('')

    try {
      await deleteItem(currentUser.id, id)
      navigate('/items')
    } catch (err) {
      setError(err.message)
      setDeleting(false)
    }
  }

  if (loading) {
    return <main className="page">Loading item...</main>
  }

  if (error) {
    return <main className="page">{error}</main>
  }

  if (!item) {
    return <main className="page">Item not found.</main>
  }

  return (
    <main className="page">
      <div className="item-details-header">
        <div>
          <h1>{item.name}</h1>
          <p>{item.description || 'No description provided.'}</p>
        </div>
        <div className="item-details-actions">
          {item.ownerId === currentUser.id && (
            <>
              <button
                type="button"
                onClick={() => navigate(`/items/${id}/edit`)}
              >
                Edit
              </button>

              <button
                type="button"
                onClick={handleDelete}
                disabled={deleting}
              >
                {deleting ? 'Deleting...' : 'Delete'}
              </button>
            </>
          )}

          <button
            type="button"
            className="back-to-items-button"
            onClick={() => navigate('/items')}
          >
            Back to My Items
          </button>
        </div>
      </div>


      <section className="item-details-section">
        <h2>Item Information</h2>

        <div className="item-details-grid">
          <div>
            <span>Location</span>
            <p>{item.location}</p>
          </div>

          <div>
            <span>Quantity</span>
            <p>{item.quantity}</p>
          </div>

          <div>
            <span>Brand</span>
            <p>{item.brand || 'Not specified'}</p>
          </div>

          <div>
            <span>Model</span>
            <p>{item.model || 'Not specified'}</p>
          </div>

          <div>
            <span>Condition</span>
            <p>{item.condition}</p>
          </div>

          <div>
            <span>Management Decision</span>
            <p>{item.managementDecision}</p>
          </div>
        </div>
      </section>

      <section className="item-details-section">
        <h2>Purchase Information</h2>

        <div className="item-details-grid">
          <div>
            <span>Purchase Date</span>
            <p>{item.purchaseDate || 'Not specified'}</p>
          </div>

          <div>
            <span>Purchase Price</span>
            <p>
              {item.purchasePrice !== null &&
                item.purchasePrice !== undefined
                ? `${item.purchasePrice} ${item.purchaseCurrency}`
                : 'Not specified'}
            </p>
          </div>
        </div>
      </section>
    </main>
  )
}

export default ItemDetailsPage
