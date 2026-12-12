import { useEffect, useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { useUser } from '../context/UserContext'
import { getGroups, createGroup } from '../services/groupService'
import './GroupsPage.css'

function GroupsPage() {
  const navigate = useNavigate()
  const { currentUser, loading: userLoading, error: userError } = useUser()
  const [groups, setGroups] = useState([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState(null)

  const [showForm, setShowForm] = useState(false)
  const [name, setName] = useState('')
  const [description, setDescription] = useState('')
  const [creating, setCreating] = useState(false)
  const [successMessage, setSuccessMessage] = useState('')

  useEffect(() => {
    if (!currentUser) {
      setLoading(false)
      return
    }

    async function loadGroups() {
      try {
        setLoading(true)
        setError(null)

        const data = await getGroups(currentUser.id)
        setGroups(data)
      } catch (err) {
        setError(err.message)
      } finally {
        setLoading(false)
      }
    }

    loadGroups()
  }, [currentUser])

  async function handleCreateGroup(event) {
    event.preventDefault()

    if (!name.trim()) {
      setError('Group name is required.')
      return
    }

    try {
      setCreating(true)
      setError(null)
      setSuccessMessage('')

      const response = await createGroup(currentUser.id, {
        name,
        description,
      })

      setGroups((previousGroups) => [
        ...previousGroups,
        response,
      ])

      setName('')
      setDescription('')
      setShowForm(false)
      setSuccessMessage('Group created successfully.')
    } catch (err) {
      setError(err.message)
    } finally {
      setCreating(false)
    }
  }

  if (userLoading || loading) {
    return <main className="page">Loading groups...</main>
  }

  if (userError) {
    return <main className="page">Error: {userError}</main>
  }


  
return (
  <main className="groups-page">
    <header className="groups-page-header">
      <div>
        <h1>My Groups</h1>
        <p>Manage your groups and shared inventory.</p>
      </div>

      <button
        className="primary-button"
        onClick={() => setShowForm(!showForm)}
      >
        {showForm ? 'Cancel' : '+ Create Group'}
      </button>
    </header>

    {successMessage && (
      <p className="groups-success-message">{successMessage}</p>
    )}

    {error && (
      <p className="groups-error-message">Error: {error}</p>
    )}

    {showForm && (
      <section className="group-form-container">
        <h2>Create a new group</h2>

        <form onSubmit={handleCreateGroup}>
          <div className="group-form-field">
            <label htmlFor="group-name">Group Name</label>
            <input
              id="group-name"
              type="text"
              value={name}
              onChange={(event) => setName(event.target.value)}
              required
            />
          </div>

          <div className="group-form-field">
            <label htmlFor="group-description">Description</label>
            <textarea
              id="group-description"
              value={description}
              onChange={(event) => setDescription(event.target.value)}
            />
          </div>

          <div className="group-form-actions">
            <button
              type="button"
              className="secondary-button"
              onClick={() => setShowForm(false)}
            >
              Cancel
            </button>

            <button
              type="submit"
              className="primary-button"
              disabled={creating}
            >
              {creating ? 'Creating...' : 'Save Group'}
            </button>
          </div>
        </form>
      </section>
    )}

    {groups.length === 0 ? (
      <div className="groups-empty-state">
        <h2>You are not part of any groups yet</h2>
        <p>Create a group to start organizing your shared inventory.</p>
      </div>
    ) : (
      <section className="groups-grid">
        {groups.map((group) => (
          <article className="group-card" key={group.id}>
            <div className="group-card-header">
              <h2>{group.name}</h2>
              <span className="group-role">{group.role}</span>
            </div>

            <p className="group-description">
              {group.description || 'No description provided.'}
            </p>

            <div className="group-card-footer">
              <button
                className="secondary-button"
                onClick={() => navigate(`/groups/${group.id}`)}
              >
                View Details →
              </button>
            </div>
          </article>
        ))}
      </section>
    )}
  </main>
)

}

export default GroupsPage
