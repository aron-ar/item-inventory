
import { useParams } from 'react-router-dom'

function ItemDetailsPage() {
  const { id } = useParams()

  return (
    <main className="page">
      <h1>Item Details</h1>
      <p>Item ID: {id}</p>
    </main>
  )
}

export default ItemDetailsPage
