import { NavLink, Link, Outlet, useNavigate } from 'react-router-dom'
import { useState } from 'react'
import { useApp } from '../context/AppContext'
import { languages } from '../translations'

const LangSwitch = () => { const { lang, setLang } = useApp(); return <select className="lang" aria-label="Language" value={lang} onChange={e => setLang(e.target.value)}>{Object.entries(languages).map(([k, v]) => <option key={k} value={k}>{v}</option>)}</select> }
export const home = u => u ? ({ citizen: '/citizen', admin: '/admin', super_admin: '/super' })[u.role] : '/login'

export function PublicLayout() {
  const { t, user, logout } = useApp(); const [open, setOpen] = useState(false); const nav = useNavigate()
  const links = [['/', 'home'], ['/about', 'about'], ['/services', 'services'], ['/schemes', 'schemes'], ['/notices', 'notices'], ['/projects', 'projects'], ['/map', 'map'], ['/emergency', 'emergency'], ['/contact', 'contact']]
  return <>
    <div className="tricolor" />
    <header className="topbar"><Link to="/" className="brand"><span className="wheel" aria-hidden>☸</span><span>Digital Gram Panchayat<small>Smart Village Governance Portal</small></span></Link>
      <button className="menu-btn" onClick={() => setOpen(!open)} aria-label="Menu">☰</button>
      <nav className={open ? 'open' : ''} onClick={() => setOpen(false)}>
        {links.map(([to, k]) => <NavLink key={to} to={to} end={to === '/'}>{t(k)}</NavLink>)}
        <LangSwitch />
        {user ? <><Link className="btn sm primary" to={home(user)}>{t('dashboard')}</Link><button className="btn sm" onClick={() => { logout(); nav('/') }}>{t('logout')}</button></>
          : <><Link className="btn sm" to="/login">{t('login')}</Link><Link className="btn sm primary" to="/register">{t('register')}</Link></>}
      </nav></header>
    <main><Outlet /></main>
    <footer className="footer"><p>{t('demo')}</p><p>Final-year CSE project · Sample data only · Not an official government website</p></footer>
  </>
}

const MENUS = {
  citizen: [['', 'dashboard'], ['profile', 'profile'], ['apply', 'apply'], ['applications', 'myApps'], ['complaint', 'complaint'], ['complaints', 'myComplaints'], ['schemes', 'schemes'], ['notices', 'notices'], ['projects', 'projects'], ['chat', 'chat'], ['feedback', 'feedback']],
  admin: [['', 'Overview'], ['citizens', 'Citizens'], ['applications', 'Certificate Applications'], ['complaints', 'Complaints'], ['schemes', 'Schemes'], ['notices', 'Notices'], ['projects', 'Development Projects'], ['locations', 'Map Locations'], ['feedback', 'Feedback'], ['reports', 'Reports & Analytics']],
  super_admin: [['', 'Platform Overview'], ['panchayats', 'Manage Panchayats'], ['admins', 'Manage Administrators'], ['users', 'Manage Users'], ['analytics', 'Platform Analytics']]
}
export function DashLayout({ base }) {
  const { t, user, logout } = useApp(); const [open, setOpen] = useState(false); const nav = useNavigate()
  return <>
    <div className="tricolor" />
    <header className="topbar"><Link to="/" className="brand"><span className="wheel" aria-hidden>☸</span><span>Digital Gram Panchayat<small>{user.full_name} · {user.role.replace('_', ' ')}</small></span></Link>
      <button className="menu-btn" onClick={() => setOpen(!open)} aria-label="Menu">☰</button>
      <nav className="inline"><LangSwitch /><button className="btn sm" onClick={() => { logout(); nav('/') }}>{t('logout')}</button></nav></header>
    <div className="dash">
      <aside className={open ? 'open' : ''} onClick={() => setOpen(false)}>
        {MENUS[user.role].map(([p, k]) => <NavLink key={p} end={p === ''} to={`${base}/${p}`.replace(/\/$/, '')}>{t(k)}</NavLink>)}
      </aside>
      <div className="dash-main"><Outlet /></div>
    </div>
  </>
}
