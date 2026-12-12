import { useEffect, useState } from 'react'
import { useParams, useNavigate } from 'react-router-dom'
import { useUser } from '../context/UserContext'
import { getGroupById } from '../services/groupService'
import './GroupDetailsPage.css'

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
    <main className="group-details-page">
      <button
        className="back-button"
        onClick={() => navigate('/groups')}
      >
        ← Back to My Groups
      </button>

      <header className="group-details-header">
        <div>
          <h1>{group.name}</h1>
          <p className="group-details-description">
            {group.description || 'No description provided.'}
          </p>
        </div>

        <span className="group-details-role">
          {role}
        </span>
      </header>

      <section className="group-info-card">
        <div className="group-info-item">
          <span className="group-info-label">Your role</span>
          <strong>{role}</strong>
        </div>

        <div className="group-info-item">
          <span className="group-info-label">Created at</span>
          <strong>
            {new Date(group.createdAt).toLocaleString()}
          </strong>
        </div>
      </section>

      <section className="group-members-section">
        <div className="group-members-header">
          <h2>Members</h2>
          <span className="group-members-count">
            {group.members?.length ?? 0}
          </span>
        </div>

        {group.members?.length > 0 ? (
          <div className="group-members-list">
            {group.members.map((member) => (
              <article className="group-member-card" key={member.id}>
                <div className="group-member-info">
                  <strong>{member.displayName}</strong>
                  <span>
                    {member.role === 'owner' ? 'Owner' : 'Member'}
                  </span>
                </div>

                <div className="group-member-date">
                  <span>Joined at</span>
                  <strong>
                    {new Date(member.joinedAt).toLocaleString()}
                  </strong>
                </div>
              </article>
            ))}
          </div>
        ) : (
          <div className="group-members-empty">
            <p>No members found.</p>
          </div>
        )}
      </section>
    </main>
  )

}

export default GroupDetailsPage
