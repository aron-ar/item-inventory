import { useEffect, useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { useUser } from '../context/userContext.js'
import LandingIcon from '../components/landing/LandingIcon'
import { getGroups, createGroup, getInvitations, acceptInvitation, rejectInvitation } from '../services/groupService'
import '../styles/pages/GroupsPage.css'

// Inicializar compomente y estados
function GroupsPage() {
  const navigate = useNavigate()
  const {
    currentUser,
    loading: userLoading,
    error: userError,
  } = useUser()
  // Estados de grupos
  const [groups, setGroups] = useState([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState(null)

  // Estados para creación de grupos
  const [showForm, setShowForm] = useState(false)
  const [name, setName] = useState('')
  const [description, setDescription] = useState('')
  const [creating, setCreating] = useState(false)
  const [successMessage, setSuccessMessage] = useState('')

  // Estados para invitaciones
  const [invitations, setInvitations] = useState([])
  const [processingInvitation, setProcessingInvitation] = useState(null)


  useEffect(() => {
    // Verifica usuario actual
    if (!currentUser) return
    let ignore = false

    // Carga de datos
    async function loadGroupsAndInvitations() {
      try {
        setLoading(true)
        setError(null)

        const [groupsData, invitationsData] = await Promise.all([
          getGroups(),
          getInvitations(),
        ])

        if (ignore) return

        setGroups(groupsData)

        // Invitaciones enviadas al usuario actual y pendientes
        const receivedInvitations = invitationsData.filter(
          (invitation) =>
            invitation.invitedUserId === currentUser.id &&
            invitation.status === 'pending'
        )

        setInvitations(receivedInvitations)
      } catch (err) {
        if (!ignore) setError(err.message)
      } finally {
        if (!ignore) setLoading(false)
      }
    }

    loadGroupsAndInvitations()
    return () => { ignore = true }
  }, [currentUser])

  // Responder una invitación
  async function handleInvitationResponse(invitationId, action) {
    try {
      setProcessingInvitation(invitationId)
      setError(null)
      setSuccessMessage('')

      if (action === 'accept') {
        await acceptInvitation(invitationId)
      } else {
        await rejectInvitation(invitationId)
      }

      // Actualiza datos
      const [groupsData, invitationsData] = await Promise.all([
        getGroups(),
        getInvitations(),
      ])

      setGroups(groupsData)

      // Invitaciones enviadas al usuario actual y pendientes
      const receivedInvitations = invitationsData.filter(
        (invitation) =>
          invitation.invitedUserId === currentUser.id &&
          invitation.status === 'pending'
      )

      setInvitations(receivedInvitations)

      setSuccessMessage(
        action === 'accept'
          ? 'Invitation accepted successfully.'
          : 'Invitation rejected successfully.'
      )
    } catch (err) {
      setError(err.message)
    } finally {
      setProcessingInvitation(null)
    }
  }

  // Crea un grupo
  async function handleCreateGroup(event) {
    event.preventDefault()

    // Valida nombre de grupo
    if (!name.trim()) {
      setError('Group name is required.')
      return
    }

    // Envía solicitud
    try {
      setCreating(true)
      setError(null)
      setSuccessMessage('')

      const response = await createGroup({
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

  if (userLoading) {
    return <main className="page">Loading account...</main>
  }
  if (userError) return <main className="page">Error: {userError}</main>
  if (!currentUser) return <main className="page">No active account.</main>
  if (loading) {
    return <main className="page">Loading groups...</main>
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
      
      {invitations.length > 0 && (
        <section className="invitations-section">
          <div className="group-invitations-section">
            <div className="invitations-header">
              <div>
                <h2>Pending Invitations</h2>
                <p>Review the invitations to join a group.</p>
              </div>
              <span className="invitation-count" aria-label={`${invitations.length} pending invitations`}>
                {invitations.length}
              </span>
            </div>

            <div className="group-members-list">
              {invitations.map((invitation) => (
                <article className="group-member-card invitation-card" key={invitation.id}>
                  <div className="invitation-info">
                    <h3>{invitation.groupName}</h3>
                    <p>Invited by {invitation.invitedByDisplayName}</p>
                    <span>
                      Received {new Date(invitation.createdAt).toLocaleDateString()}
                    </span>
                  </div>

                  <div className="invitation-actions">
                    <button
                      className="primary-button"
                      onClick={() =>
                        handleInvitationResponse(invitation.id, 'accept')
                      }
                      disabled={processingInvitation === invitation.id}
                    >
                      {processingInvitation === invitation.id
                        ? 'Processing...'
                        : 'Accept'}
                    </button>

                    <button
                      className="secondary-button"
                      onClick={() =>
                        handleInvitationResponse(invitation.id, 'reject')
                      }
                      disabled={processingInvitation === invitation.id}
                    >
                      Reject
                    </button>
                  </div>
                </article>
              ))}
            </div>
          </div>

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
                <div className="workspace-card-title">
                  <span className="workspace-card-icon group-card-icon"><LandingIcon name="users" size={19} /></span>
                  <h2>{group.name}</h2>
                </div>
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

                {group.role === 'owner' && (
                  <button
                    className="primary-button"
                    onClick={() => navigate(`/groups/${group.id}/members`)}
                  >
                    Manage Members
                  </button>
                )}
              </div>
            </article>
          ))}
        </section>
      )}
    </main>
  )

}

export default GroupsPage
