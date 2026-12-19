import { Link } from 'react-router-dom'
import { useUser } from '../context/userContext.js'
import LandingIcon from '../components/landing/LandingIcon'
import '../styles/pages/ProfilePage.css'

export default function ProfilePage() {
  const { currentUser } = useUser()

  if (!currentUser) return null

  return (
    <section className="profile-page">
      <header className="profile-heading">
        <span className="profile-kicker">YOUR WORKSPACE</span>
        <h1>Profile</h1>
        <p>View the profile associated with your current workspace.</p>
      </header>
      <div className="profile-card">
        <div className="profile-banner" aria-hidden="true" />
        <div className="profile-card-body">
          <div className="profile-avatar" aria-hidden="true"><LandingIcon name="user" size={30} /></div>
          <h2>{currentUser.displayName}</h2>
          <p className="profile-subtitle">Inventory profile</p>
          <dl className="profile-fields">
            <div>
              <dt>Display name</dt>
              <dd>{currentUser.displayName}</dd>
            </div>
          </dl>
          <Link className="profile-back" to="/dashboard">Back to dashboard <LandingIcon name="arrow" size={17} /></Link>
        </div>
      </div>
    </section>
  )
}
