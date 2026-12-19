import ItemForm from '../components/items/ItemForm'

import { useEffect, useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { useUser } from '../context/userContext.js'
import { getCategories } from '../services/categoryService'
import { createItem } from '../services/itemService'
import '../styles/pages/NewItemPage.css'


function NewItemPage() {
  // Ayuda a cambiar la ruta actual
  const navigate = useNavigate()
  // Obtiene el usuario actual
  const { currentUser } = useUser()

  const [categories, setCategories] = useState([])
  const [selectedParentCategory, setSelectedParentCategory] = useState('')
  const [selectedCategory, setSelectedCategory] = useState('')

  // Contiene un objeto con todos los datos del formulario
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

  const [loading, setLoading] = useState(false)
  const [error, setError] = useState('')
  const [fieldErrors, setFieldErrors] = useState([])

  useEffect(() => {
    let ignore = false
    async function loadCategories() {
      try {
        const data = await getCategories()
        if (!ignore) setCategories(data)
      } catch (err) {
        if (!ignore) setError(err.message)
      }
    }

    loadCategories()
    return () => { ignore = true }
  }, [])
  // Procesamiento del formulario
  async function handleSubmit(e) {
    e.preventDefault()

    // Validar usuario
    if (!currentUser) {
      setError('No active user selected.')
      return
    }

    // Necesita seleccionar una categoria
    if (!selectedCategory) {
      setError('Please select a category.')
      return
    }

    // Numero es un entero
    if (
      !Number.isInteger(Number(formData.quantity)) ||
      Number(formData.quantity) < 1
    ) {
      setError('Quantity must be a positive integer.')
      return
    }

    // Precio no puede ser negativo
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

    // Valor de precio necesita una moneda
    if (
      formData.purchasePrice !== '' &&
      formData.purchaseCurrency === ''
    ) {
      setError('Please select a currency for the purchase price.')
      return
    }

    setLoading(true)
    setError('')
    setFieldErrors([])

    // Construccion del objeto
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

      await createItem(currentUser.id, itemData)

      navigate('/items')
    } catch (err) {
      setError(err.message)
      setFieldErrors(err.details || [])
    } finally {
      setLoading(false)
    }
  }

  return (
    <main className="page">
      <div className="page-header">
        <h1>Add New Item</h1>
        <p>Register a new item in your personal inventory.</p>
      </div>

      {error && <p className="form-error">{error}</p>}

      {/* onSubumit=Se envia el formulario ejecuta la función */}
      <ItemForm
                  formData={formData} setFormData={setFormData}
                  categories={categories}
                  selectedParentCategory={selectedParentCategory} setSelectedParentCategory={setSelectedParentCategory}
                  selectedCategory={selectedCategory} setSelectedCategory={setSelectedCategory}
                  onSubmit={handleSubmit} onCancel={() => navigate('/items')}
                  saving={loading} submitLabel="Save Item" errors={fieldErrors}
                />
    </main>
  )

}

export default NewItemPage
