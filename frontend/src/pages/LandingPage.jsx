import { Link } from 'react-router-dom'
import LandingIcon from '../components/landing/LandingIcon'
import '../styles/pages/LandingPage.css'

const benefits = [
  { icon: 'layers', title: 'Everything in its place', text: 'Keep belongings organized by category, location and condition in one inventory.' },
  { icon: 'search', title: 'Find what you own', text: 'Search your items and check where they are before buying something again.' },
  { icon: 'users', title: 'Share with your circle', text: 'Give family or neighbors access to shared items and keep a history of notes.' },
]

const steps = [
  ['01', 'Create your account', 'Sign up securely with your email and password.'],
  ['02', 'Add your belongings', 'Record the details that matter, including location and condition.'],
  ['03', 'Organize and share', 'Find items quickly and share selected records with a group.'],
]

function Brand() {
  return <Link to="/" className="landing-brand" aria-label="Personal Item Inventory home">
    <span className="landing-brand-icon"><LandingIcon name="box" size={23} /></span>
    <span>Personal Item <strong>Inventory</strong></span>
  </Link>
}

function InventoryIllustration() {
  return <div className="inventory-illustration" role="img" aria-label="Illustration of organized belongings on shelves">
    <svg viewBox="0 0 520 410" xmlns="http://www.w3.org/2000/svg" aria-hidden="true">
      <defs>
        <pattern id="shelf-grid" width="22" height="22" patternUnits="userSpaceOnUse">
          <path d="M22 0H0V22" fill="none" stroke="#a9cdb9" strokeWidth="1" opacity=".45" />
        </pattern>
        <linearGradient id="illustration-bg" x1="0" y1="0" x2="1" y2="1">
          <stop stopColor="#e7f3e9" /><stop offset="1" stopColor="#c5e3d0" />
        </linearGradient>
      </defs>
      <rect x="7" y="7" width="506" height="396" rx="32" fill="url(#illustration-bg)" />
      <rect x="7" y="7" width="506" height="396" rx="32" fill="url(#shelf-grid)" />
      <circle cx="385" cy="95" r="54" fill="#f7e7af" opacity=".9" />
      <path d="M48 335h424l-20 17H67Z" fill="#96bca5" />
      <path d="M60 320h402l15 10H45Z" fill="#e8d6ad" stroke="#997e57" strokeWidth="2" />
      <path d="M45 330h432v12H45Z" fill="#c3a476" stroke="#997e57" strokeWidth="2" />
      <path d="M78 196h364l13 9H64Z" fill="#e8d6ad" stroke="#997e57" strokeWidth="2" />
      <path d="M64 205h391v11H64Z" fill="#c3a476" stroke="#997e57" strokeWidth="2" />
      <path d="M79 217v102m361-102v102" stroke="#ad9169" strokeWidth="9" />
      <path d="m105 149 48-23 65 18-49 25Z" fill="#e9b981" stroke="#a17145" strokeWidth="2" />
      <path d="m105 149 64 20v32l-64-18Z" fill="#cf9860" stroke="#a17145" strokeWidth="2" />
      <path d="m169 169 49-25v34l-49 23Z" fill="#b9804c" stroke="#a17145" strokeWidth="2" />
      <path d="m130 139 64 19 8-4-64-19Z" fill="#f4d5a4" />
      <path d="M251 167q0-7 8-7h51l9 9h19q6 0 6 7v18q0 6-7 6h-79q-7 0-7-7Z" fill="#35565a" stroke="#234347" strokeWidth="2" />
      <circle cx="303" cy="180" r="16" fill="#9cbeb0" stroke="#234347" strokeWidth="4" />
      <circle cx="303" cy="180" r="8" fill="#416e6b" /><path d="M262 165h16" stroke="#aac9b9" strokeWidth="3" />
      <path d="M390 195h42l-7-7h-28Z" fill="#63877b" stroke="#42675d" strokeWidth="2" />
      <path d="m410 188-11-42 20-31" fill="none" stroke="#42675d" strokeWidth="6" strokeLinecap="round" />
      <path d="m401 116 28 13 8-18-22-15Z" fill="#f2c876" stroke="#a97d38" strokeWidth="2" />
      <path d="M105 246h17v73h-17Z" fill="#668e82" /><path d="M125 235h19v84h-19Z" fill="#b99866" />
      <path d="m150 242 16-3 15 77-16 3Z" fill="#7aa69a" /><path d="M109 258h9m11-10h11" stroke="#e6e9cf" strokeWidth="3" />
      <path d="m217 257 45-19 68 15-48 23Z" fill="#ecd09c" stroke="#a68152" strokeWidth="2" />
      <path d="m217 257 65 19v42l-65-17Z" fill="#d4a96f" stroke="#a68152" strokeWidth="2" />
      <path d="m282 276 48-23v40l-48 25Z" fill="#bb8e58" stroke="#a68152" strokeWidth="2" />
      <path d="m243 246 66 16 9-4-67-16Z" fill="#f5e0b7" />
      <path d="M371 286h54l-7 31h-40Z" fill="#bb8b65" stroke="#936c50" strokeWidth="2" />
      <path d="M398 286c-19-16-28-31-22-44 15 6 22 20 22 44Zm0 0c-1-24 9-40 26-48 2 18-8 36-26 48Z" fill="#579b78" />
    </svg>
    <div className="illustration-label"><LandingIcon name="pin" size={17} /> <span>Living room</span></div>
    <div className="illustration-label illustration-label-bottom"><LandingIcon name="box" size={17} /> <span>Organized belongings</span></div>
  </div>
}

export default function LandingPage() {
  return <div className="landing">
    <header className="landing-header">
      <div className="landing-container landing-nav">
        <Brand />
        <nav aria-label="Landing navigation">
          <a href="#benefits">Benefits</a>
          <a href="#how-it-works">How it works</a>
        </nav>
        <div className="landing-nav-actions">
          <Link className="landing-text-link" to="/login">Log in</Link>
          <Link className="landing-button" to="/register">Create account</Link>
        </div>
      </div>
    </header>
    <main>
      <section className="landing-hero">
        <div className="landing-container landing-hero-grid">
          <div className="landing-hero-copy">
            <div className="landing-kicker"><span /> PERSONAL INVENTORY</div>
            <h1>Know what you own.<br /><strong>Find it when it matters.</strong></h1>
            <p>Keep your belongings organized, know where they are, and share useful details with the people you trust.</p>
            <div className="landing-hero-actions">
              <Link className="landing-button" to="/login">Get started <LandingIcon name="arrow" size={19} /></Link>
              <a className="landing-secondary" href="#benefits">Explore benefits</a>
            </div>
            <div className="landing-caption">A simple workspace for personal and shared belongings.</div>
          </div>
          <div className="landing-visual"><InventoryIllustration /></div>
        </div>
      </section>
      <section id="benefits" className="landing-section">
        <div className="landing-container">
          <div className="landing-section-heading">
            <div className="landing-kicker">THE BENEFITS</div>
            <h2>Less searching, more clarity.</h2>
            <p>For households and small groups who want a clearer picture of their belongings.</p>
          </div>
          <div className="benefit-grid">
            {benefits.map(({ icon, title, text }) => <article className="benefit-card" key={title}>
              <div className="benefit-icon"><LandingIcon name={icon} /></div>
              <h3>{title}</h3><p>{text}</p>
            </article>)}
          </div>
        </div>
      </section>
      <section id="how-it-works" className="landing-section landing-steps">
        <div className="landing-container">
          <div className="landing-section-heading">
            <div className="landing-kicker">HOW IT WORKS</div>
            <h2>Start with three simple steps.</h2>
          </div>
          <div className="steps-grid">
            {steps.map(([number, title, text]) => <article key={number}>
              <span>{number}</span><h3>{title}</h3><p>{text}</p>
            </article>)}
          </div>
        </div>
      </section>
      <section className="landing-bottom">
        <div className="landing-container landing-cta">
          <div><h2>Ready to organize your inventory?</h2><p>Create an account or sign in to open your workspace.</p></div>
          <Link className="landing-button" to="/login">Get started <LandingIcon name="arrow" size={19} /></Link>
        </div>
      </section>
    </main>
    <footer className="landing-footer"><div className="landing-container"><Brand /><span>Academic MVP · Personal inventory workspace</span></div></footer>
  </div>
}
