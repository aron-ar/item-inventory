export default function ItemNotes({ notes, loadingNotes, noteContent, setNoteContent, noteRating, setNoteRating, noteError, noteMessage, submittingNote, handleAddNote }) {
  return (
    <section className="notes-section">
        <div className="notes-header">
          <h2>Notes & History</h2>
          <span>{notes.length}</span>
        </div>

        <form className="note-form" onSubmit={handleAddNote}>
          <div className="form-group">
            <label htmlFor="note-content">Add a note</label>
            <textarea
              id="note-content"
              value={noteContent}
              onChange={(event) => setNoteContent(event.target.value)}
              placeholder="Write your note..."
              rows={4}
              required
            />
          </div>

          <div className="form-group">
            <label htmlFor="note-rating">Rating</label>
            <select
              id="note-rating"
              value={noteRating}
              onChange={(event) => setNoteRating(Number(event.target.value))}
            >
              <option value={5}>5 - Excellent</option>
              <option value={4}>4 - Very Good</option>
              <option value={3}>3 - Good</option>
              <option value={2}>2 - Fair</option>
              <option value={1}>1 - Poor</option>
            </select>
          </div>

          {noteError && (
            <p className="note-message error">{noteError}</p>
          )}

          {noteMessage && (
            <p className="note-message success">{noteMessage}</p>
          )}

          <button type="submit" disabled={submittingNote || !noteContent.trim()}>
            {submittingNote ? 'Adding...' : 'Add Note'}
          </button>
        </form>

        <div className="notes-history">
          <h3>Note History</h3>

          {loadingNotes ? (
            <p>Loading notes...</p>
          ) : notes.length > 0 ? (
            <div className="notes-list">
              {notes.map((note) => (
                <article className="note-card" key={note.id}>
                  <div className="note-card-header">
                    <div>
                      <strong>
                        {note.authorName || 'Unknown user'}
                      </strong>
                      <span>
                        {new Date(note.createdAt).toLocaleString()}
                      </span>
                    </div>

                    <span className="note-rating">
                      {note.rating}/5
                    </span>
                  </div>

                  <p className="note-content">{note.content}</p>
                </article>
              ))}
            </div>
          ) : (
            <p className="notes-empty">
              No notes have been added yet.
            </p>
          )}
        </div>
      </section>
  )
}
