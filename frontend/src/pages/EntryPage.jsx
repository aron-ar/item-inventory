import { useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { useUser } from '../context/userContext.js'
import LandingIcon from '../components/landing/LandingIcon'
import '../styles/pages/LandingPage.css'
import '../styles/pages/EntryPage.css'

export default function EntryPage({ registration = false, reactivation = false }) {
  const { loading, error: loadError, authMessage, login, register, reactivate } = useUser()
  const navigate = useNavigate()
  const [displayName, setDisplayName] = useState('')
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [confirmPassword, setConfirmPassword] = useState('')
  const [showPassword, setShowPassword] = useState(false)
  const [showConfirmPassword, setShowConfirmPassword] = useState(false)
  const [formError, setFormError] = useState('')
  const [saving, setSaving] = useState(false)

  async function submit(event) {
    event.preventDefault()
    setFormError('')

    if (registration && password !== confirmPassword) {
      setFormError('Passwords do not match.')
      return
    }

    setSaving(true)
    try {
      const credentials = { email, password }
      if (registration) {
        await register({ ...credentials, displayName })
      } else if (reactivation) {
        await reactivate(credentials)
      } else {
        await login(credentials)
      }
      navigate('/dashboard', { replace: true })
    } catch (err) {
      setFormError(err.message)
    } finally {
      setSaving(false)
    }
  }

  const title = registration
    ? 'Create your account'
    : reactivation
      ? 'Reactivate your account'
      : 'Log in to your workspace'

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
        <h1>{title}</h1>
        <p>{registration
          ? 'Create an account to start organizing your inventory.'
          : reactivation
            ? 'Sign in with your credentials to restore your account.'
            : 'Sign in with your email and password.'}</p>
        {authMessage && <p role="status" className="entry-error">{authMessage}</p>}
        {loadError && <p role="alert" className="entry-error">{loadError}</p>}
        <form onSubmit={submit}>
          {registration && <>
            <label htmlFor="display-name">Display name</label>
            <input id="display-name" value={displayName} onChange={event => setDisplayName(event.target.value)}
              maxLength={60} required autoComplete="name" disabled={saving} />
          </>}
          <label htmlFor="account-email">Email</label>
          <input id="account-email" type="email" value={email} onChange={event => setEmail(event.target.value)}
            maxLength={254} required autoComplete="email" disabled={saving} />
          <label htmlFor="account-password">Password</label>
          <div className="entry-password-field">
            <input id="account-password" type={showPassword ? 'text' : 'password'} value={password}
              onChange={event => setPassword(event.target.value)} minLength={8} maxLength={128}
              required autoComplete={registration ? 'new-password' : 'current-password'} disabled={saving} />
            <button type="button" className="entry-password-toggle"
              aria-label={showPassword ? 'Hide password' : 'Show password'}
              aria-pressed={showPassword} onClick={() => setShowPassword(value => !value)}
              disabled={saving}>
              <LandingIcon name={showPassword ? 'eyeOff' : 'eye'} size={20} />
            </button>
          </div>
          {registration && <>
            <label htmlFor="confirm-password">Confirm password</label>
            <div className="entry-password-field">
              <input id="confirm-password" type={showConfirmPassword ? 'text' : 'password'} value={confirmPassword}
                onChange={event => setConfirmPassword(event.target.value)} minLength={8} maxLength={128}
                required autoComplete="new-password" disabled={saving} />
              <button type="button" className="entry-password-toggle"
                aria-label={showConfirmPassword ? 'Hide confirmation password' : 'Show confirmation password'}
                aria-pressed={showConfirmPassword} onClick={() => setShowConfirmPassword(value => !value)}
                disabled={saving}>
                <LandingIcon name={showConfirmPassword ? 'eyeOff' : 'eye'} size={20} />
              </button>
            </div>
          </>}
          {formError && <p role="alert" className="entry-error">{formError}</p>}
          <button className="landing-button" disabled={saving || loading || Boolean(loadError)}>
            {saving ? 'Please wait...' : registration ? 'Create account' : reactivation ? 'Reactivate account' : 'Log in'}
            <LandingIcon name="arrow" size={18} />
          </button>
        </form>
        <p className="entry-switch">
          {registration ? 'Already have an account?' : 'Need an account?'}{' '}
          <Link to={registration ? '/login' : '/register'}>{registration ? 'Log in' : 'Register'}</Link>
        </p>
        {!registration && !reactivation && (
          <p className="entry-switch">
            Deactivated your account? <Link to="/reactivate">Reactivate it</Link>
          </p>
        )}
      </div>
    </main>
  </div>
}
