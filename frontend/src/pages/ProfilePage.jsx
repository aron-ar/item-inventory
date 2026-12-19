import { useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { useUser } from '../context/userContext.js'
import LandingIcon from '../components/landing/LandingIcon'
import '../styles/pages/ProfilePage.css'

export default function ProfilePage() {
  const { currentUser, updateProfile, deactivate } = useUser()
  const navigate = useNavigate()
  const [displayName, setDisplayName] = useState(currentUser?.displayName || '')
  const [email, setEmail] = useState(currentUser?.email || '')
  const [saving, setSaving] = useState(false)
  const [error, setError] = useState('')
  const [message, setMessage] = useState('')

  if (!currentUser) return null

  async function handleSubmit(event) {
    event.preventDefault()
    setSaving(true)
    setError('')
    setMessage('')
    try {
      const updatedUser = await updateProfile({ displayName, email })
      setDisplayName(updatedUser.displayName)
      setEmail(updatedUser.email)
      setMessage('Profile updated.')
    } catch (requestError) {
      setError(requestError.message)
    } finally {
      setSaving(false)
    }
  }

  async function handleDeactivate() {
    if (!window.confirm('Deactivate your account? Your data will be retained and you can reactivate with your password.')) {
      return
    }

    setError('')
    try {
      await deactivate()
      navigate('/login', { replace: true })
    } catch (requestError) {
      setError(requestError.message)
    }
  }

  return (
    <section className="profile-page">
      <header className="profile-heading">
        <span className="profile-kicker">YOUR WORKSPACE</span>
        <h1>Profile</h1>
        <p>Manage the account associated with your inventory.</p>
      </header>
      <div className="profile-card">
        <div className="profile-banner" aria-hidden="true" />
        <div className="profile-card-body">
          <div className="profile-avatar" aria-hidden="true"><LandingIcon name="user" size={30} /></div>
          <h2>{currentUser.displayName}</h2>
          <p className="profile-subtitle">{currentUser.email}</p>
          <form className="profile-form" onSubmit={handleSubmit}>
            <label htmlFor="profile-display-name">Display name</label>
            <input id="profile-display-name" value={displayName} maxLength={60} required
              onChange={event => setDisplayName(event.target.value)} />
            <label htmlFor="profile-email">Email</label>
            <input id="profile-email" type="email" value={email} maxLength={254} required
              onChange={event => setEmail(event.target.value)} />
            {error && <p role="alert" className="profile-error">{error}</p>}
            {message && <p role="status" className="profile-message">{message}</p>}
            <button type="submit" disabled={saving}>{saving ? 'Saving...' : 'Save profile'}</button>
          </form>
          <div className="profile-deactivate">
            <h3>Deactivate account</h3>
            <p>Your account will be disabled and signed out. Your inventory is retained; sign in again through the reactivation page to restore access.</p>
            <button type="button" className="danger-button" onClick={handleDeactivate}>Deactivate account</button>
          </div>
          <Link className="profile-back" to="/dashboard">Back to dashboard <LandingIcon name="arrow" size={17} /></Link>
        </div>
      </div>
    </section>
  )
}
