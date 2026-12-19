export default function ItemForm({
  formData, setFormData, categories, selectedParentCategory, setSelectedParentCategory,
  selectedCategory, setSelectedCategory, onSubmit, onCancel, saving, submitLabel, errors = [],
}) {
  const parentCategories = categories.filter(category => category.parentId === null)
  const subcategories = categories.filter(category => category.parentId === selectedParentCategory)

  return (
    <form className="item-form" onSubmit={onSubmit}>
        {errors.length > 0 && (
          <ul className="form-error" role="alert">
            {errors.map(({ field, message }) => <li key={`${field}-${message}`}>{field} — {message}</li>)}
          </ul>
        )}
        <div className="form-grid">
          <div className="form-field">
            <label htmlFor="name">Item Name *</label>
            <input
              id="name"
              type="text"
              value={formData.name}
              onChange={(e) =>
                setFormData({ ...formData, name: e.target.value })
              }
              placeholder="Enter item name"
              required
            />
          </div>

          <div className="form-field">
            <label htmlFor="location">Location *</label>
            <input
              id="location"
              type="text"
              value={formData.location}
              onChange={(e) =>
                setFormData({ ...formData, location: e.target.value })
              }
              placeholder="e.g. Garage, Bedroom"
              required
            />
          </div>

          <div className="form-field">
            <label htmlFor="description">Description</label>
            <textarea
              id="description"
              value={formData.description}
              onChange={(e) =>
                setFormData({ ...formData, description: e.target.value })
              }
              placeholder="Describe your item"
              rows={4}
            />
          </div>

          <div className="form-field">
            <label htmlFor="quantity">Quantity *</label>
            <input
              id="quantity"
              type="number"
              min="1"
              step="1"
              value={formData.quantity}
              onChange={(e) =>
                setFormData({ ...formData, quantity: e.target.value })
              }
              required
            />
          </div>

          <div className="form-field">
            <label htmlFor="parentCategory">Category *</label>
            <select
              id="parentCategory"
              value={selectedParentCategory}
              onChange={(e) => {
                const parentId = e.target.value
                const hasSubcategories = categories.some(
                  (category) => category.parentId === parentId
                )

                setSelectedParentCategory(parentId)
                setSelectedCategory(
                  parentId && !hasSubcategories ? parentId : ''
                )
              }}
              required
            >
              <option value="">Select a category</option>
              {parentCategories.map((category) => (
                <option key={category.id} value={category.id}>
                  {category.name}
                </option>
              ))}
            </select>

            {selectedParentCategory && subcategories.length > 0 && (
              <select
                value={selectedCategory}
                onChange={(e) => setSelectedCategory(e.target.value)}
                required
              >
                <option value="">Select a subcategory</option>
                {subcategories.map((category) => (
                  <option key={category.id} value={category.id}>
                    {category.name}
                  </option>
                ))}
              </select>
            )}
          </div>


          <div className="form-field">
            <label htmlFor="brand">Brand</label>
            <input
              id="brand"
              type="text"
              value={formData.brand}
              onChange={(e) =>
                setFormData({ ...formData, brand: e.target.value })
              }
              placeholder="Enter brand"
            />
          </div>

          <div className="form-field">
            <label htmlFor="model">Model</label>
            <input
              id="model"
              type="text"
              value={formData.model}
              onChange={(e) =>
                setFormData({ ...formData, model: e.target.value })
              }
              placeholder="Enter model"
            />
          </div>

          <div className="form-field">
            <label htmlFor="condition">Condition *</label>
            <select
              id="condition"
              value={formData.condition}
              onChange={(e) =>
                setFormData({ ...formData, condition: e.target.value })
              }
              required
            >
              <option value="">Select condition</option>
              <option value="New">New</option>
              <option value="Like new">Like new</option>
              <option value="Good">Good</option>
              <option value="Acceptable">Acceptable</option>
              <option value="Poor">Poor</option>
              <option value="For parts">For parts</option>
            </select>
          </div>

          <div className="form-field">
            <label htmlFor="managementDecision">Management Decision *</label>
            <select
              id="managementDecision"
              value={formData.managementDecision}
              onChange={(e) =>
                setFormData({
                  ...formData,
                  managementDecision: e.target.value,
                })
              }
              required
            >
              <option value="">Select status</option>
              <option value="In use">In use</option>
              <option value="In storage">In storage</option>
              <option value="Loaned">Loaned</option>
              <option value="For sale">For sale</option>
              <option value="Broken">Broken</option>
              <option value="Needs repair">Needs repair</option>
            </select>
          </div>


          <div className="form-field">
            <label htmlFor="purchaseDate">Purchase Date</label>
            <input
              id="purchaseDate"
              type="date"
              value={formData.purchaseDate}
              onChange={(e) =>
                setFormData({ ...formData, purchaseDate: e.target.value })
              }
            />
          </div>

          <div className="form-field">
            <label htmlFor="purchasePrice">Purchase Price</label>
            <input
              id="purchasePrice"
              type="number"
              min="0"
              step="0.01"
              value={formData.purchasePrice}
              onChange={(e) =>
                setFormData({ ...formData, purchasePrice: e.target.value })
              }
              placeholder="Enter purchase price"
            />
          </div>

          <div className="form-field">
            <label htmlFor="purchaseCurrency">Currency</label>
            <select
              id="purchaseCurrency"
              value={formData.purchaseCurrency}
              onChange={(e) =>
                setFormData({
                  ...formData,
                  purchaseCurrency: e.target.value,
                })
              }
              disabled={formData.purchasePrice === ''}
            >
              <option value="">Select currency</option>
              <option value="RUB">RUB</option>
              <option value="USD">USD</option>
              <option value="EUR">EUR</option>
            </select>
          </div>
        </div>
        
        <div className="form-actions">
          <button
            type="button"
            className="cancel-button"
            onClick={onCancel}
          >
            Cancel
          </button>

          <button
            type="submit"
            className="save-button"
            disabled={saving}
          >
            {saving ? 'Saving...' : submitLabel}
          </button>
        </div>
      </form>
  )
}
