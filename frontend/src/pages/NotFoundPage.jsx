import { Link } from 'react-router-dom'
import '../styles/pages/NotFoundPage.css'

function NotFoundPage() {
  return (
    <main className="not-found-page">
      <div className="not-found-card">
        <div className="not-found-art" aria-hidden="true">
          <svg viewBox="0 0 320 220" fill="none">
            <circle cx="160" cy="108" r="91" fill="#d4eadd" />
            <path d="M55 185h210" stroke="#8bb7a4" strokeWidth="3" strokeLinecap="round" />
            <path d="M76 92v91m168-91v91M73 135h174" stroke="#38796d" strokeWidth="7" strokeLinecap="round" />
            <rect x="91" y="99" width="52" height="32" rx="5" fill="#79ae98" />
            <path d="M109 99v12h16V99" stroke="#e5f3ea" strokeWidth="3" />
            <rect x="171" y="106" width="58" height="25" rx="5" stroke="#579381" strokeWidth="2" strokeDasharray="5 4" />
            <rect x="100" y="147" width="53" height="34" rx="5" fill="#b2d5c0" />
            <path d="M118 147v12h16v-12" stroke="#679b85" strokeWidth="3" />
            <circle cx="210" cy="65" r="27" fill="#fff" stroke="#126f68" strokeWidth="5" />
            <path d="m229 85 17 18" stroke="#126f68" strokeWidth="7" strokeLinecap="round" />
            <path d="M202 64h16" stroke="#79ae98" strokeWidth="3" strokeLinecap="round" />
            <path d="M63 58h12m-6-6v12M254 43h9m-4.5-4.5v9" stroke="#79ae98" strokeWidth="2" strokeLinecap="round" />
          </svg>
        </div>
        <div className="not-found-content">
          <span className="not-found-label">Error 404</span>
          <h1>Page not found</h1>
          <p>The page you’re looking for may have moved or the address may be incorrect.</p>
          <Link className="not-found-home" to="/">Go to home <span aria-hidden="true">→</span></Link>
        </div>
      </div>
    </main>
  )
}

export default NotFoundPage
