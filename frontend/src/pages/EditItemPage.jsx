import ItemForm from '../components/items/ItemForm'

import { useEffect, useState } from 'react'
import { useNavigate, useParams } from 'react-router-dom'
import { useUser } from '../context/userContext.js'
import { getCategories } from '../services/categoryService'
import {
    getItemById,
    updateItem,
} from '../services/itemService'
import '../styles/pages/NewItemPage.css'

function EditItemPage() {
    const navigate = useNavigate()
    // Identifica el item
    const { id } = useParams()
    const { currentUser } = useUser()

    const [categories, setCategories] = useState([])
    const [selectedParentCategory, setSelectedParentCategory] = useState('')
    const [selectedCategory, setSelectedCategory] = useState('')

    const [formData, setFormData] = useState({
        name: '',
        description: '',
        location: '',
        quantity: 1,
        brand: '',
        model: '',
        condition: '',
        managementDecision: '',
        purchaseDate: '',
        purchasePrice: '',
        purchaseCurrency: '',
    })

    const [expectedUpdatedAt, setExpectedUpdatedAt] = useState(null)
    const [loading, setLoading] = useState(true)
    const [formLoaded, setFormLoaded] = useState(false)
    const [reloadVersion, setReloadVersion] = useState(0)
    const [versionConflict, setVersionConflict] = useState(false)
    const [saving, setSaving] = useState(false)
    const [error, setError] = useState('')
    const [fieldErrors, setFieldErrors] = useState([])

    // Obtiene el item y preparar el formulario
    useEffect(() => {
        let ignore = false
        async function loadItemData() {
            if (!currentUser) return
            setLoading(true)
            setFormLoaded(false)
            setError('')
            setFieldErrors([])
            setVersionConflict(false)
            
            // Obtiene información del item y categorias
            try {
                const [item, categoryData] = await Promise.all([
                    getItemById(currentUser.id, id),
                    getCategories(),
                ])

                if (ignore) return

                setCategories(categoryData)

                setFormData({
                    name: item.name ?? '',
                    description: item.description ?? '',
                    location: item.location ?? '',
                    quantity: item.quantity ?? 1,
                    brand: item.brand ?? '',
                    model: item.model ?? '',
                    condition: item.condition ?? '',
                    managementDecision: item.managementDecision ?? '',
                    purchaseDate: item.purchaseDate ?? '',
                    purchasePrice: item.purchasePrice ?? '',
                    purchaseCurrency: item.purchaseCurrency ?? '',
                })

                setSelectedCategory(item.categoryId ?? '')
                setExpectedUpdatedAt(item.updatedAt)

                // Identificar categoria principal
                const category = categoryData.find(
                    (category) => category.id === item.categoryId
                )

                setSelectedParentCategory(
                    category?.parentId ?? category?.id ?? ''
                )
                setFormLoaded(true)
            } catch (err) {
                if (!ignore) setError(err.message)
            } finally {
                if (!ignore) setLoading(false)
            }
        }

        loadItemData()
        return () => { ignore = true }
    }, [currentUser, id, reloadVersion])
    // Guardar las modificaciones
    async function handleSubmit(e) {
        e.preventDefault()

        if (!currentUser) {
            setError('No active user selected.')
            return
        }

        if (!selectedCategory) {
            setError('Please select a category.')
            return
        }

        if (
            !Number.isInteger(Number(formData.quantity)) ||
            Number(formData.quantity) < 1
        ) {
            setError('Quantity must be a positive integer.')
            return
        }

        if (
            formData.purchasePrice !== '' &&
            (
                !Number.isFinite(Number(formData.purchasePrice)) ||
                Number(formData.purchasePrice) < 0
            )
        ) {
            setError('Purchase price must be a valid non-negative number.')
            return
        }

        if (
            formData.purchasePrice !== '' &&
            formData.purchaseCurrency === ''
        ) {
            setError('Please select a currency for the purchase price.')
            return
        }

        setSaving(true)
        setError('')
        setFieldErrors([])
        setVersionConflict(false)

        try {
            const itemData = {
                ...formData,
                categoryId: selectedCategory,
                quantity: Number(formData.quantity),
                purchasePrice:
                    formData.purchasePrice === ''
                        ? null
                        : Number(formData.purchasePrice),
                purchaseCurrency:
                    formData.purchasePrice === ''
                        ? null
                        : formData.purchaseCurrency,
                purchaseDate: formData.purchaseDate || null,
            }

            await updateItem(
                currentUser.id,
                id,
                itemData,
                expectedUpdatedAt
            )

            navigate(`/items/${id}`)
        } catch (err) {
            setError(err.message)
            setFieldErrors(err.details || [])
            setVersionConflict(err.code === 'VERSION_CONFLICT')
        } finally {
            setSaving(false)
        }
    }


    return (
        <main className="page">
            <div className="page-header">
                <h1>Edit Item</h1>
                <p>Update the information of your inventory item.</p>
            </div>

            {loading && <p>Loading item information...</p>}

            {error && <p className="form-error">{error}</p>}
            {versionConflict && (
                <button type="button" onClick={() => {
                    if (window.confirm('Load the latest version? Your unsaved changes will be discarded.')) {
                        setReloadVersion(previous => previous + 1)
                    }
                }}>
                    Load latest version
                </button>
            )}

            {!loading && formLoaded && (
                <ItemForm
                  formData={formData} setFormData={setFormData}
                  categories={categories}
                  selectedParentCategory={selectedParentCategory} setSelectedParentCategory={setSelectedParentCategory}
                  selectedCategory={selectedCategory} setSelectedCategory={setSelectedCategory}
                  onSubmit={handleSubmit} onCancel={() => navigate(`/items/${id}`)}
                  saving={saving} submitLabel="Save Changes" errors={fieldErrors}
                />
            )}
        </main>
    )

}

export default EditItemPage
