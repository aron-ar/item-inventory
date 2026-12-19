export default function ItemInformation({ item }) {
  return (
    <>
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
    </>
  )
}
