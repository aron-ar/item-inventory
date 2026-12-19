import { useEffect, useState } from 'react'
import { useParams } from 'react-router-dom'
import { getPublicItem } from '../services/sharingService'
import '../styles/pages/PublicItemPage.css'

function PublicItemPage() {
    // Identifica el token publico
    const { token } = useParams()

    const [item, setItem] = useState(null)
    const [loading, setLoading] = useState(true)
    const [error, setError] = useState('')

    useEffect(() => {
        let cancelled = false

        async function loadPublicItem() {
            try {
                setLoading(true)
                setError('')

                const data = await getPublicItem(token)

                if (!cancelled) {
                    setItem(data)
                }
            } catch {
                if (!cancelled) {
                    setError('This public link is invalid or no longer available.')
                }
            } finally {
                if (!cancelled) {
                    setLoading(false)
                }
            }
        }

        loadPublicItem()

        return () => {
            cancelled = true
        }
    }, [token])

    if (loading) {
        return <p>Loading item...</p>
    }

    if (error || !item) {
        return (
            <main className="public-item-page">
                <h1>Item unavailable</h1>
                <p>{error || 'This item could not be found.'}</p>
            </main>
        )
    }

    return (
        <main className="public-item-page">
            <header className="public-item-header">
                <h1>Personal Item Inventory</h1>
                <p>Shared item details</p>
            </header>

            <section className="public-item-content">
                <h2>{item.name}</h2>

                {item.description && (
                    <div className="public-item-field">
                        <strong>Description</strong>
                        <p>{item.description}</p>
                    </div>
                )}

                {item.categoryId && (
                    <div className="public-item-field">
                        <strong>Category</strong>
                        <p>{item.categoryId}</p>
                    </div>
                )}

                {item.location && (
                    <div className="public-item-field">
                        <strong>Location</strong>
                        <p>{item.location}</p>
                    </div>
                )}

                {item.quantity != null && (
                    <div className="public-item-field">
                        <strong>Quantity</strong>
                        <p>{item.quantity}</p>
                    </div>
                )}

                {item.brand && (
                    <div className="public-item-field">
                        <strong>Brand</strong>
                        <p>{item.brand}</p>
                    </div>
                )}

                {item.model && (
                    <div className="public-item-field">
                        <strong>Model</strong>
                        <p>{item.model}</p>
                    </div>
                )}

                {item.condition && (
                    <div className="public-item-field">
                        <strong>Condition</strong>
                        <p>{item.condition}</p>
                    </div>
                )}
            </section>

            <footer className="public-item-footer">
                <p>Shared through Personal Item Inventory</p>
                <p>This is a read-only view.</p>
            </footer>
        </main>
    )
}

export default PublicItemPage
