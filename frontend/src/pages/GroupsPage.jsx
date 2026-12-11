import { useEffect, useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { useUser } from '../context/UserContext'
import { getGroups, createGroup } from '../services/groupService'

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
    <main className="page">
      <h1>My Groups</h1>
      <p>Manage your groups and shared inventory.</p>

      <button onClick={() => setShowForm(!showForm)}>
        {showForm ? 'Cancel' : 'Create Group'}
      </button>

      {successMessage && <p>{successMessage}</p>}
      {error && <p>Error: {error}</p>}

      {showForm && (
        <form onSubmit={handleCreateGroup}>
          <div>
            <label htmlFor="group-name">Group Name</label>
            <input
              id="group-name"
              type="text"
              value={name}
              onChange={(event) => setName(event.target.value)}
              required
            />
          </div>

          <div>
            <label htmlFor="group-description">Description</label>
            <textarea
              id="group-description"
              value={description}
              onChange={(event) => setDescription(event.target.value)}
            />
          </div>

          <button type="submit" disabled={creating}>
            {creating ? 'Creating...' : 'Save Group'}
          </button>
        </form>
      )}

      {groups.length === 0 ? (
        <p>You are not part of any groups yet.</p>
      ) : (
        <div>
          {groups.map((group) => (
            <article key={group.id}>
              <h2>{group.name}</h2>

              <p>{group.description || 'No description provided.'}</p>

              <p>Role: {group.role}</p>

              <button
                onClick={() => navigate(`/groups/${group.id}`)}
              >
                View Details
              </button>
            </article>
          ))}
        </div>
      )}
    </main>
  )
}

export default GroupsPage
