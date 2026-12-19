
import { useEffect, useState } from 'react'
import { useParams, useNavigate, Navigate } from 'react-router-dom'
import { useUser } from '../context/userContext.js'
import {
  getGroupById,
  getInvitations,
  createInvitation,
  removeGroupMember,
  updateGroup,
  deleteGroup
} from '../services/groupService'
import { getItemById } from '../services/itemService'
import { getShares } from '../services/sharingService'
import '../styles/pages/GroupDetailsPage.css'

// Inicializar componente y estados
function GroupDetailsPage() {
  // Obtiene parametros dinamicos
  const { id } = useParams()
  // Comprueba si la ruta termina con /members
  const isMembersPage = window.location.pathname.endsWith('/members')
  const navigate = useNavigate()
  const { currentUser, users } = useUser()

  // Información del grupo
  const [group, setGroup] = useState(null)
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState(null)

  // Información de invitaciones
  const [pendingInvitations, setPendingInvitations] = useState([])
  const [selectedUserId, setSelectedUserId] = useState('')
  const [sendingInvitation, setSendingInvitation] = useState(false)
  const [successMessage, setSuccessMessage] = useState('')

  const [removingMemberId, setRemovingMemberId] = useState(null)
  const [leavingGroup, setLeavingGroup] = useState(false)

  // Edición de grupo
  const [isEditing, setIsEditing] = useState(false)
  const [editName, setEditName] = useState('')
  const [editDescription, setEditDescription] = useState('')
  const [savingChanges, setSavingChanges] = useState(false)
  const [deletingGroup, setDeletingGroup] = useState(false)

  // Items compartidos
  const [sharedItems, setSharedItems] = useState([])

  // Carga información del grupo
  useEffect(() => {
    let ignore = false
    if (!currentUser) return

    async function loadGroup() {
      try {
        setLoading(true)
        setError(null)

        const [groupData, invitationsData, sharesData] = await Promise.all([
          getGroupById(currentUser.id, id),
          getInvitations(currentUser.id),
          isMembersPage ? Promise.resolve([]) : getShares(currentUser.id, { groupId: id }),
        ])

        if (ignore) return

        setGroup(groupData)

        const groupPendingInvitations = invitationsData.filter(
          (invitation) =>
            invitation.groupId === id &&
            invitation.status === 'pending'
        )

        if (ignore) return

        setPendingInvitations(groupPendingInvitations)

        // Obtiene información de objetos compartidos
        const sharedItemsData = await Promise.all(
          sharesData.map((share) =>
            getItemById(currentUser.id, share.itemId)
          )
        )

        if (!ignore) setSharedItems(sharedItemsData)

      } catch (err) {
        if (!ignore) setError(err.message)
      } finally {
        if (!ignore) setLoading(false)
      }
    }

    loadGroup()
    return () => { ignore = true }
  }, [currentUser, id, isMembersPage])

  // Enviar una invitación
  async function handleSendInvitation(event) {
    event.preventDefault()

    if (!selectedUserId) {
      setError('Please select a user.')
      return
    }

    try {
      setSendingInvitation(true)
      setError(null)
      setSuccessMessage('')

      await createInvitation(currentUser.id, id, selectedUserId)

      const invitationsData = await getInvitations(currentUser.id)

      const groupPendingInvitations = invitationsData.filter(
        (invitation) =>
          invitation.groupId === id &&
          invitation.status === 'pending'
      )

      setPendingInvitations(groupPendingInvitations)
      setSelectedUserId('')
      setSuccessMessage('Invitation sent successfully.')
    } catch (err) {
      setError(err.message)
    } finally {
      setSendingInvitation(false)
    }
  }

  // Elimina un miembro del grupo
  async function handleRemoveMember(member) {
    const confirmed = window.confirm(
      `Are you sure you want to remove ${member.displayName} from this group?`
    )

    if (!confirmed) return

    try {
      setRemovingMemberId(member.userId)
      setError(null)
      setSuccessMessage('')

      await removeGroupMember(currentUser.id, id, member.userId)

      const updatedGroup = await getGroupById(currentUser.id, id)
      setGroup(updatedGroup)

      setSuccessMessage(`${member.displayName} was removed from the group.`)
    } catch (err) {
      setError(err.message)
    } finally {
      setRemovingMemberId(null)
    }
  }

  // Edición del grupo
  function handleStartEditing() {
    setEditName(group.name)
    setEditDescription(group.description || '')
    setIsEditing(true)
  }

  // Guarda cambios en el grupo
  async function handleSaveChanges() {
    if (!editName.trim()) {
      setError('Group name is required.')
      return
    }

    try {
      setSavingChanges(true)
      setError(null)

      await updateGroup(currentUser.id, id, {
        name: editName.trim(),
        description: editDescription.trim()
      })

      const updatedGroup = await getGroupById(currentUser.id, id)
      setGroup(updatedGroup)
      setIsEditing(false)
      setSuccessMessage('Group updated successfully.')
    } catch (err) {
      setError(err.message)
    } finally {
      setSavingChanges(false)
    }
  }

  //  Abandonar el grupo
  async function handleLeaveGroup() {
    const confirmed = window.confirm(
      `Are you sure you want to leave "${group.name}"?`
    )

    if (!confirmed) return

    try {
      setLeavingGroup(true)
      setError(null)

      await removeGroupMember(currentUser.id, id, currentUser.id)

      navigate('/groups', {
        state: { successMessage: `You left "${group.name}".` }
      })
    } catch (err) {
      setError(err.message)
      setLeavingGroup(false)
    }
  }

  if (!currentUser || loading) {
    return <main className="page">Loading group...</main>
  }

  if (error && !group) {
    return <main className="page">Error: {error}</main>
  }

  if (!group) {
    return <main className="page">Group not found.</main>
  }

  async function handleDeleteGroup() {
    if (!window.confirm(`Delete "${group.name}" and its group relationships?`)) return
    setDeletingGroup(true)
    setError(null)
    try {
      await deleteGroup(currentUser.id, id)
      navigate('/groups')
    } catch (err) {
      setError(err.message)
      setDeletingGroup(false)
    }
  }

  const isOwner = group.ownerId === currentUser.id
  const role = isOwner ? 'Owner' : 'Member'

  if (isMembersPage && !isOwner) {
    return <Navigate to={`/groups/${id}`} replace />
  }

  // Identidentifica miembros del grupo activos
  const memberIds = group.members?.map((member) => member.userId) || []
  
  // Identidentifica users con inivtaciones pendiendtes
  const pendingUserIds = pendingInvitations.map(
    (invitation) => invitation.invitedUserId
  )

  // Users que pueden recibir una invitación
  const availableUsers = users.filter(
    (user) =>
      user.id !== currentUser.id &&
      !memberIds.includes(user.id) &&
      !pendingUserIds.includes(user.id)
  )

  return (
    <main className="group-details-page">
      <button
        className="back-button"
        onClick={() => navigate('/groups')}
      >
        ← Back to My Groups
      </button>

      {successMessage && (
        <p className="groups-success-message">{successMessage}</p>
      )}

      {error && (
        <p className="groups-error-message">Error: {error}</p>
      )}


      {isEditing ? (
        <div className="group-edit-form">
          <div className="form-group">
            <label htmlFor="groupName">Group Name</label>
            <input
              id="groupName"
              type="text"
              value={editName}
              onChange={(e) => setEditName(e.target.value)}
              placeholder="Enter group name"
            />
          </div>

          <div className="form-group">
            <label htmlFor="groupDescription">Description</label>
            <textarea
              id="groupDescription"
              value={editDescription}
              onChange={(e) => setEditDescription(e.target.value)}
              placeholder="Enter group description"
              rows="3"
            />
          </div>

          <div className="form-actions">
            <button
              onClick={handleSaveChanges}
              disabled={savingChanges}
            >
              {savingChanges ? 'Saving...' : 'Save Changes'}
            </button>

            <button
              type="button"
              onClick={() => setIsEditing(false)}
              disabled={savingChanges}
            >
              Cancel
            </button>
          </div>
        </div>
      ) : (
        <>
          {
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
              {isOwner && !isMembersPage && !isEditing && (
                <button className="danger-button" type="button" onClick={handleDeleteGroup} disabled={deletingGroup}>
                  {deletingGroup ? 'Deleting...' : 'Delete Group'}
                </button>
              )}
              {isOwner && !isMembersPage && !isEditing && (
                <button className="secondary-button" onClick={handleStartEditing}>
                  Edit Group
                </button>
              )}
            </header>
          }
        </>
      )}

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

      {!isMembersPage && <section className="group-shared-items-section">
        <div className="group-shared-items-header">
          <h2>Shared Items</h2>
          <span>{sharedItems.length}</span>
        </div>

        {sharedItems.length > 0 ? (
          <div className="group-shared-items-list">
            {sharedItems.map((item) => (
              <article className="group-shared-item-card" key={item.id}>
                <div className="group-shared-item-info">
                  <h3>{item.name}</h3>

                  <p>
                    {item.description || 'No description provided.'}
                  </p>

                  {item.location && (
                    <span>Location: {item.location}</span>
                  )}
                </div>

                <button
                  type="button"
                  onClick={() => navigate(`/items/${item.id}`)}
                >
                  View Item
                </button>
              </article>
            ))}
          </div>
        ) : (
          <p className="group-shared-items-empty">
            No items have been shared with this group yet.
          </p>
        )}
      </section>}

      
      {isMembersPage && isOwner && (
        <section className="group-invitations-section">
          <h2>Invite a user</h2>
          <p>Select a user to invite them to this group.</p>

          {availableUsers.length > 0 ? (
            <form onSubmit={handleSendInvitation}>
              <div className="group-invitation-form">
                <select
                  value={selectedUserId}
                  onChange={(event) =>
                    setSelectedUserId(event.target.value)
                  }
                  required
                >
                  <option value="">Select a user</option>

                  {availableUsers.map((user) => (
                    <option key={user.id} value={user.id}>
                      {user.displayName}
                    </option>
                  ))}
                </select>

                <button
                  type="submit"
                  className="primary-button"
                  disabled={sendingInvitation || !selectedUserId}
                >
                  {sendingInvitation ? 'Sending...' : 'Send Invitation'}
                </button>
              </div>
            </form>
          ) : (
            <p>There are no available users to invite.</p>
          )}

          <div className="group-pending-invitations">
            <h3>Pending Invitations</h3>

            {pendingInvitations.length > 0 ? (
              <div className="group-members-list">
                {pendingInvitations.map((invitation) => (
                  <article
                    className="group-member-card"
                    key={invitation.id}
                  >
                    <div className="group-member-info">
                      <strong>
                        {users.find(
                          (user) => user.id === invitation.invitedUserId
                        )?.displayName || 'Unknown user'}
                      </strong>
                      <span>Invitation pending</span>
                    </div>

                    <div className="group-member-date">
                      <span>Sent at</span>
                      <strong>
                        {new Date(invitation.createdAt).toLocaleString()}
                      </strong>
                    </div>
                  </article>
                ))}
              </div>
            ) : (
              <p>No pending invitations.</p>
            )}
          </div>
        </section>
      )}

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

                {isMembersPage && isOwner && member.userId !== group.ownerId && (
                  <button
                    type="button"
                    className="danger-button"
                    onClick={() => handleRemoveMember(member)}
                    disabled={removingMemberId === member.userId}
                  >
                    {removingMemberId === member.userId
                      ? 'Removing...'
                      : 'Remove member'}
                  </button>
                )}
              </article>
            ))}
          </div>
        ) : (
          <div className="group-members-empty">
            <p>No members found.</p>
          </div>
        )}
      </section>
      {!isOwner && !isMembersPage && (
        <div className="group-leave-action">
          <button
            type="button"
            className="danger-button"
            onClick={handleLeaveGroup}
            disabled={leavingGroup}
          >
            {leavingGroup ? 'Leaving...' : 'Leave group'}
          </button>
        </div>
      )}
    </main>
  )
}

export default GroupDetailsPage
