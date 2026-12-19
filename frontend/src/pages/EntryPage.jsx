import { useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { useUser } from '../context/userContext.js'
import { createDemoUser } from '../services/userService'
import LandingIcon from '../components/landing/LandingIcon'
import '../styles/pages/LandingPage.css'
import '../styles/pages/EntryPage.css'

export default function EntryPage({ registration = false }) {
  const { users, loading, error, setCurrentUser, addUser } = useUser()
  const navigate = useNavigate()
  const [selectedId, setSelectedId] = useState('')
  const [name, setName] = useState('')
  const [formError, setFormError] = useState('')
  const [saving, setSaving] = useState(false)

  function enter(event) {
    event.preventDefault()
    const user = users.find(profile => profile.id === selectedId)
    if (!user) {
      setFormError('Select a demo profile first.')
      return
    }
    setCurrentUser(user)
    navigate('/dashboard', { replace: true })
  }

  async function register(event) {
    event.preventDefault()
    if (!name.trim()) {
      setFormError('Enter a profile name.')
      return
    }
    setSaving(true)
    setFormError('')
    try {
      const user = await createDemoUser(name)
      addUser(user)
      setCurrentUser(user)
      navigate('/dashboard', { replace: true })
    } catch (err) {
      setFormError(err.message)
    } finally {
      setSaving(false)
    }
  }

  return <div className="landing entry-page">
    <header className="landing-header">
      <div className="landing-container landing-nav">
        <Link to="/" className="landing-brand">
          <span className="landing-brand-icon"><LandingIcon name="box" size={23} /></span>
          <span>Personal Item <strong>Inventory</strong></span>
        </Link>
        <Link className="landing-text-link" to="/">Back to home</Link>
      </div>
    </header>
    <main className="entry-content">
      <aside className="entry-intro" aria-label="Workspace overview">
        <div className="entry-illustration" aria-hidden="true">
          <span><LandingIcon name="box" size={36} /></span>
          <span><LandingIcon name="layers" size={28} /></span>
          <span><LandingIcon name="users" size={28} /></span>
        </div>
        <div className="entry-intro-copy">
          <span className="entry-intro-kicker">PERSONAL ITEM INVENTORY</span>
          <h2>Your belongings, organized.</h2>
          <p>Keep your inventory, notes and shared items together in one workspace.</p>
        </div>
      </aside>
      <div className="entry-card">
        <div className="landing-kicker">WORKSPACE ACCESS</div>
        <h1>{registration ? 'Create a demo profile' : 'Log in to your workspace'}</h1>
        <p>{registration
          ? 'Add a profile for the academic inventory demonstration.'
          : 'Choose an existing demo profile to open its inventory.'}</p>
        {error && <p role="alert" className="entry-error">{error}</p>}
        <form onSubmit={registration ? register : enter}>
          {registration ? <>
            <label htmlFor="profile-name">Profile name</label>
            <input id="profile-name" value={name} onChange={e => setName(e.target.value)}
              maxLength={60} required placeholder="e.g. Alex" disabled={saving} />
          </> : <>
            <label htmlFor="profile-select">Demo profile</label>
            <select id="profile-select" value={selectedId} onChange={e => setSelectedId(e.target.value)} required disabled={loading}>
              <option value="">{loading ? 'Loading profiles...' : 'Select a profile'}</option>
              {users.map(user => <option key={user.id} value={user.id}>{user.displayName}</option>)}
            </select>
          </>}
          {formError && <p role="alert" className="entry-error">{formError}</p>}
          <button className="landing-button" disabled={saving || loading || Boolean(error)}>
            {saving ? 'Creating...' : registration ? 'Create profile' : 'Continue'} <LandingIcon name="arrow" size={18} />
          </button>
        </form>
        <p className="entry-switch">{registration ? 'Already have a demo profile?' : 'Need a demo profile?'}{' '}
          <Link to={registration ? '/login' : '/register'}>{registration ? 'Log in' : 'Create one'}</Link>
        </p>
        <div className="entry-notice">Academic demo · Profiles are shared on this instance and do not use passwords.</div>
      </div>
    </main>
  </div>
}
