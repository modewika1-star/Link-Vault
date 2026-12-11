import { FiBookmark, FiCheckCircle, FiShield, FiZap } from 'react-icons/fi'
import { Link, Outlet } from 'react-router-dom'
import { ROUTES } from '../app/routes.js'
import '../pages/auth/AuthPages.css'

const CURRENT_YEAR = new Date().getFullYear()

const highlights = [
  { icon: FiBookmark, text: 'Keep every useful link within reach' },
  { icon: FiShield, text: 'A calmer space for your digital library' },
  { icon: FiZap, text: 'Find what matters, without the clutter' },
]

export default function AuthLayout() {
  return (
    <main className="auth-shell">
      <aside className="auth-aside">
        <Link className="auth-brand" to={ROUTES.HOME} aria-label="LinkVault home">
          <span className="auth-brand-mark"><FiBookmark /></span>
          <span>Link<span>Vault</span></span>
        </Link>
        <div className="auth-aside-content">
          <span className="auth-kicker"><i /> YOUR PERSONAL LINK SPACE</span>
          <h1>Save the good stuff.<br /><span>Find it in a flash.</span></h1>
          <p>All your favorite resources, ideas, and useful corners of the internet, gathered in one thoughtfully organized space.</p>
          <ul className="auth-highlights">
            {highlights.map(({ icon: Icon, text }) => <li key={text}><span><Icon /></span>{text}</li>)}
          </ul>
        </div>
        <div className="auth-aside-bottom">
          <span className="auth-secure-mark"><FiCheckCircle /> A focused space for what inspires you</span>
          <span>LINKVAULT · YOUR LINKS, IN ORDER</span>
        </div>
      </aside>
      <section className="auth-main">
        <div className="auth-main-top">
          <span>WELCOME TO LINKVAULT</span>
          <span className="auth-main-status"><i /> YOUR SPACE STARTS HERE</span>
        </div>
        <div className="auth-outlet-wrap"><Outlet /></div>
        <footer className="auth-main-footer">
          <span>© {CURRENT_YEAR} LinkVault. All rights reserved.</span>
          <span>Made for your next great find.</span>
        </footer>
      </section>
    </main>
  )
}
