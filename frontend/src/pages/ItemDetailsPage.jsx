import ItemInformation from '../components/items/ItemInformation'
import ItemNotes from '../components/items/ItemNotes'
import { useEffect, useState } from 'react'
import { useNavigate, useParams } from 'react-router-dom'
import { useUser } from '../context/userContext.js'
import { getItemById, deleteItem } from '../services/itemService'
import { getGroups } from '../services/groupService'
import {
  getShares,
  createItemShare,
  removeItemShare,
  getActivePublicLink,
  createPublicLink,
  revokePublicLink,
} from '../services/sharingService'
import { getNotes, addNote } from '../services/noteService'
import '../styles/pages/ItemDetailsPage.css'

// Identifica item y usuario actual
function ItemDetailsPage() {
  // Obtiene los parámetros dinámicos de la URL
  const { id } = useParams()
  const navigate = useNavigate()
  const { currentUser } = useUser()

  const [item, setItem] = useState(null)
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')
  // Se ejecuta una eliminación
  const [deleting, setDeleting] = useState(false)

  const [groups, setGroups] = useState([])
  const [shares, setShares] = useState([])
  const [loadingSharing, setLoadingSharing] = useState(false)
  const [selectedGroupId, setSelectedGroupId] = useState('')
  // Compartiendo un item
  const [sharing, setSharing] = useState(false)
  const [removingShareId, setRemovingShareId] = useState('')
  const [sharingMessage, setSharingMessage] = useState('')
  const [sharingError, setSharingError] = useState('')

  // Public link states
  const [publicLink, setPublicLink] = useState(null)
  const [loadingPublicLink, setLoadingPublicLink] = useState(false)
  const [creatingPublicLink, setCreatingPublicLink] = useState(false)
  const [revokingPublicLink, setRevokingPublicLink] = useState(false)
  const [publicLinkMessage, setPublicLinkMessage] = useState('')
  const [publicLinkError, setPublicLinkError] = useState('')

  // Notas de item
  const [notes, setNotes] = useState([])
  const [loadingNotes, setLoadingNotes] = useState(false)
  const [noteContent, setNoteContent] = useState('')
  const [noteRating, setNoteRating] = useState(5)
  const [submittingNote, setSubmittingNote] = useState(false)
  const [noteMessage, setNoteMessage] = useState('')
  const [noteError, setNoteError] = useState('')

  // Carga de información
  useEffect(() => {
    let ignore = false
    // Verifica usuario
    if (!currentUser) return

    async function loadItem() {
      setLoading(true)
      setError('')
      setLoadingNotes(true)
      setNoteError('')
      setSharingError('')
      setPublicLinkError('')

      let data
      try {
        data = await getItemById(currentUser.id, id)
        if (ignore) return
        setItem(data)
      } catch (err) {
        if (!ignore) {
          setError(err.message)
          setLoading(false)
          setLoadingNotes(false)
        }
        return
      } finally {
        if (!ignore) setLoading(false)
      }

      async function loadNotes() {
        try {
          const notesData = await getNotes(currentUser.id, id)
          if (!ignore) setNotes(notesData)
        } catch (err) {
          if (!ignore) setNoteError(err.message)
        } finally {
          if (!ignore) setLoadingNotes(false)
        }
      }

      async function loadSharing() {
        setLoadingSharing(true)
        try {
          const [groupsData, sharesData] = await Promise.all([
            getGroups(currentUser.id), getShares(currentUser.id, { itemId: id }),
          ])
          if (!ignore) {
            setGroups(groupsData)
            setShares(sharesData)
          }
        } catch (err) {
          if (!ignore) setSharingError(err.message)
        } finally {
          if (!ignore) setLoadingSharing(false)
        }
      }

      async function loadPublicLink() {
        setLoadingPublicLink(true)
        try {
          const link = await getActivePublicLink(currentUser.id, id)
          if (!ignore) setPublicLink(link)
        } catch (err) {
          if (!ignore) setPublicLinkError(err.message)
        } finally {
          if (!ignore) setLoadingPublicLink(false)
        }
      }

      await Promise.all([
        loadNotes(),
        ...(data.ownerId === currentUser.id ? [loadSharing(), loadPublicLink()] : []),
      ])
    }

    loadItem()
    return () => { ignore = true }
  }, [currentUser, id])

  // Compartir el objeto con un grupo
  async function handleShare() {
    // Esta seleccionado un grupo
    if (!selectedGroupId) return

    setSharing(true)
    setSharingMessage('')
    setSharingError('')

    try {
      await createItemShare(
        currentUser.id,
        id,
        selectedGroupId
      )

      const updatedShares = await getShares(
        currentUser.id,
        { itemId: id }
      )

      setShares(updatedShares)
      setSelectedGroupId('')
      setSharingMessage('Item shared successfully.')
    } catch (err) {
      setSharingError(err.message)
    } finally {
      setSharing(false)
    }
  }

  // Retirar acceso de item a un grupo
  async function handleRemoveShare(shareId) {
    const confirmed = window.confirm(
      'Are you sure you want to remove this sharing relationship?'
    )

    if (!confirmed) return

    setRemovingShareId(shareId)
    setSharingMessage('')
    setSharingError('')

    try {
      // Solicita eliminación
      await removeItemShare(currentUser.id, shareId)

      setShares((previousShares) =>
        previousShares.filter((share) => share.id !== shareId)
      )

      setSharingMessage('Group access removed successfully.')
    } catch (err) {
      setSharingError(err.message)
    } finally {
      setRemovingShareId('')
    }
  }

  // Administrar links publicos
  async function handleCreatePublicLink() {
    setCreatingPublicLink(true)
    setPublicLinkMessage('')
    setPublicLinkError('')

    try {
      // Crea un enlace publico
      const result = await createPublicLink(currentUser.id, id)

      setPublicLink(result)
      setPublicLinkMessage('Public link created successfully.')
    } catch (err) {
      setPublicLinkError(err.message)
    } finally {
      setCreatingPublicLink(false)
    }
  }

  // Revoca el link publico
  async function handleRevokePublicLink() {
    // Existe link publico
    if (!publicLink) return

    const confirmed = window.confirm(
      'Are you sure you want to revoke this public link? Anyone using it will lose access.'
    )

    if (!confirmed) return

    setRevokingPublicLink(true)
    setPublicLinkMessage('')
    setPublicLinkError('')


    try {
      await revokePublicLink(currentUser.id, publicLink.id)

      setPublicLink(null)
      setPublicLinkMessage('Public link revoked successfully.')
    } catch (err) {
      setPublicLinkError(err.message)
    } finally {
      setRevokingPublicLink(false)
    }
  }

  // Copiar el link publico
  async function handleCopyPublicLink() {
    if (!publicLink) return
    // window.location.origin: obtiene el origen de la página actual
    const publicUrl = `${window.location.origin}/shared/${publicLink.token}`

    try {
      // Copiar el texto al portapapeles
      await navigator.clipboard.writeText(publicUrl)
      setPublicLinkMessage('Public link copied to clipboard.')
      setPublicLinkError('')
    } catch {
      setPublicLinkError('Unable to copy the public link.')
    }
  }

  // Eliminar item
  async function handleDelete() {
    const confirmed = window.confirm(
      `Are you sure you want to delete "${item.name}"? This action cannot be undone.`
    )

    if (!confirmed) return

    setDeleting(true)
    setError('')

    try {
      await deleteItem(currentUser.id, id)
      navigate('/items')
    } catch (err) {
      setError(err.message)
      setDeleting(false)
    }
  }

  // Enviar nota al backend
  async function handleAddNote(event) {
    event.preventDefault()

    setSubmittingNote(true)
    setNoteMessage('')
    setNoteError('')

    try {
      await addNote(currentUser.id, id, {
        content: noteContent,
        rating: noteRating,
      })
      // Actualiza historial
      const updatedNotes = await getNotes(currentUser.id, id)
      setNotes(updatedNotes)

      setNoteContent('')
      setNoteRating(5)
      setNoteMessage('Note added successfully.')
    } catch (err) {
      setNoteError(err.message)
    } finally {
      setSubmittingNote(false)
    }
  }

  if (loading) {
    return <main className="page">Loading item...</main>
  }

  if (error) {
    return <main className="page">{error}</main>
  }

  if (!item) {
    return <main className="page">Item not found.</main>
  }

  return (
    <main className="page">
      <div className="item-details-header">
        <div>
          <h1>{item.name}</h1>
          <p>{item.description || 'No description provided.'}</p>
        </div>
        <div className="item-details-actions">
          {/* Acciones del propietario */}
          {item.ownerId === currentUser.id && (
            <>
              <button
                className="secondary-button"
                type="button"
                onClick={() => navigate(`/items/${id}/edit`)}
              >
                Edit
              </button>

              <button
                className="danger-button"
                type="button"
                onClick={handleDelete}
                disabled={deleting}
              >
                {deleting ? 'Deleting...' : 'Delete'}
              </button>
            </>
          )}

          <button
            type="button"
            className="back-to-items-button"
            onClick={() => navigate('/items')}
          >
            Back to My Items
          </button>
        </div>
      </div>


      <ItemInformation item={item} />

      {item.ownerId === currentUser.id && (
        <section className="item-details-section">
          <h2>Sharing</h2>

          {sharingMessage && (
            <p className="sharing-message success">{sharingMessage}</p>
          )}

          {sharingError && (
            <p className="sharing-message error">{sharingError}</p>
          )}

          <div className="sharing-subsection">
            <h3>Share with a Group</h3>

            {loadingSharing ? (
              <p>Loading groups...</p>
            ) : (
              <>
                <div className="sharing-form">
                  <select
                    value={selectedGroupId}
                    onChange={(event) =>
                      setSelectedGroupId(event.target.value)
                    }
                  >
                    <option value="">Select a group</option>

                    {groups
                      .filter(
                        (group) =>
                          !shares.some(
                            (share) => share.groupId === group.id
                          )
                      )
                      .map((group) => (
                        <option key={group.id} value={group.id}>
                          {group.name}
                        </option>
                      ))}
                  </select>

                  <button
                    type="button"
                    onClick={handleShare}
                    disabled={!selectedGroupId || sharing}
                  >
                    {sharing ? 'Sharing...' : 'Share Item'}
                  </button>
                </div>

                <div className="sharing-subsection">
                  <h3>Public Link</h3>

                  {loadingPublicLink ? (
                    <p>Loading public link...</p>
                  ) : publicLink ? (
                    <>
                      <p>
                        Anyone with this link can view this item without signing in.
                      </p>

                      <div className="sharing-form">
                        <input
                          type="text"
                          value={`${window.location.origin}/shared/${publicLink.token}`}
                          readOnly
                        />

                        <button
                          type="button"
                          onClick={handleCopyPublicLink}
                        >
                          Copy Link
                        </button>

                        <button
                          type="button"
                          onClick={handleRevokePublicLink}
                          disabled={revokingPublicLink}
                        >
                          {revokingPublicLink ? 'Revoking...' : 'Revoke Link'}
                        </button>
                      </div>
                    </>
                  ) : (
                    <>
                      <p>
                        This item does not have an active public link.
                      </p>

                      <button
                        type="button"
                        onClick={handleCreatePublicLink}
                        disabled={creatingPublicLink}
                      >
                        {creatingPublicLink ? 'Generating...' : 'Generate Public Link'}
                      </button>
                    </>
                  )}

                  {publicLinkMessage && (
                    <p className="sharing-message success">
                      {publicLinkMessage}
                    </p>
                  )}

                  {publicLinkError && (
                    <p className="sharing-message error">
                      {publicLinkError}
                    </p>
                  )}
                </div>

                {/* Comprobar si todos los grupos ya tienen acceso */}
                {groups.every((group) =>
                  shares.some((share) => share.groupId === group.id)
                ) && groups.length > 0 && (
                    <p>Item is already shared with all your groups.</p>
                  )}

                {groups.length === 0 && (
                  <p>You do not belong to any groups yet.</p>
                )}
              </>
            )}
          </div>

          <div className="sharing-subsection">
            <h3>Shared With</h3>

            {loadingSharing ? (
              <p>Loading sharing information...</p>
            ) : shares.length === 0 ? (
              <p className="sharing-empty">This item is not shared with any group.</p>
            ) : (
              <ul className="sharing-list">
                {shares.map((share) => {
                  const group = groups.find(
                    (group) => group.id === share.groupId
                  )

                  return (
                    <li key={share.id}>
                      <span>
                        {group?.name || 'Unknown group'}
                      </span>

                      <button
                        type="button"
                        onClick={() => handleRemoveShare(share.id)}
                        disabled={removingShareId === share.id}
                      >
                        {removingShareId === share.id
                          ? 'Removing...'
                          : 'Remove Access'}
                      </button>
                    </li>
                  )
                })}
              </ul>
            )}
          </div>
        </section>
      )}

      <ItemNotes notes={notes} loadingNotes={loadingNotes}
        noteContent={noteContent} setNoteContent={setNoteContent}
        noteRating={noteRating} setNoteRating={setNoteRating}
        noteError={noteError} noteMessage={noteMessage}
        submittingNote={submittingNote} handleAddNote={handleAddNote} />
    </main>
  )
}

export default ItemDetailsPage
