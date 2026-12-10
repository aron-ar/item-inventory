
import { useParams } from 'react-router-dom'

function GroupDetailsPage() {
  const { id } = useParams()

  return (
    <main className="page">
      <h1>Group Details</h1>
      <p>Group ID: {id}</p>
    </main>
  )
}

export default GroupDetailsPage
