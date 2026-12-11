
import { useEffect, useState } from 'react'
import { useParams, useNavigate } from 'react-router-dom'
import { useUser } from '../context/UserContext'
import { getGroupById } from '../services/groupService'

function GroupDetailsPage() {
  const { id } = useParams()
  const navigate = useNavigate()
  const { currentUser } = useUser()

  const [group, setGroup] = useState(null)
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState(null)

  useEffect(() => {
    if (!currentUser) return

    async function loadGroup() {
      try {
        setLoading(true)
        setError(null)

        const data = await getGroupById(currentUser.id, id)
        setGroup(data)
      } catch (err) {
        setError(err.message)
      } finally {
        setLoading(false)
      }
    }

    loadGroup()
  }, [currentUser, id])

  if (!currentUser || loading) {
    return <main className="page">Loading group...</main>
  }

  if (error) {
    return <main className="page">Error: {error}</main>
  }

  if (!group) {
    return <main className="page">Group not found.</main>
  }

  const role = group.ownerId === currentUser.id ? 'Owner' : 'Member'

  return (
    <main className="page">
      <button onClick={() => navigate('/groups')}>
        Back to My Groups
      </button>

      <h1>{group.name}</h1>

      <p>{group.description || 'No description provided.'}</p>

      <p>Role: {role}</p>

      <p>
        Created at: {new Date(group.createdAt).toLocaleString()}
      </p>

      <section>
        <h2>Members ({group.members?.length ?? 0})</h2>

        {group.members?.length > 0 ? (
          <ul>
            {group.members.map((member) => (
              <li key={member.id}>
                <strong>{member.displayName}</strong>
                {' — '}
                {member.role === 'owner' ? 'Owner' : 'Member'}
                <p>
                  Joined at:{' '}
                  {new Date(member.joinedAt).toLocaleString()}
                </p>
              </li>
            ))}
          </ul>
        ) : (
          <p>No members found.</p>
        )}
      </section>
    </main>
  )
}

export default GroupDetailsPage
