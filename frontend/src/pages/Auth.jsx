import { useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import api, { errMsg } from '../services/api'
import { useApp } from '../context/AppContext'
import { Field, Page } from '../components/UI'
import { home } from '../layouts/Layouts'

export function Login() {
  const { login, toast, t } = useApp(); const nav = useNavigate()
  const [f, setF] = useState({ email: '', password: '' }), [busy, setBusy] = useState(false)
  const go = async e => { e.preventDefault(); setBusy(true)
    try { const u = await login(f.email, f.password); toast('Welcome, ' + u.full_name); nav(home(u)) } catch (er) { toast(errMsg(er), 'err') } finally { setBusy(false) } }
  return <div className="narrow"><form className="card" onSubmit={go}><h1>{t('login')}</h1>
    <Field label={t('email')}><input type="email" required autoComplete="username" value={f.email} onChange={e => setF({ ...f, email: e.target.value })} /></Field>
    <Field label={t('password')}><input type="password" required autoComplete="current-password" value={f.password} onChange={e => setF({ ...f, password: e.target.value })} /></Field>
    <button className="btn primary lg" disabled={busy}>{busy ? 'Signing in…' : t('login')}</button>
    <p>New citizen? <Link to="/register">Create an account</Link></p></form></div>
}
const EMPTY = { full_name: '', email: '', mobile: '', password: '', confirm_password: '', village: '', gram_panchayat: '', district: '', state: '', address: '' }
export function Register() {
  const { toast, t } = useApp(); const nav = useNavigate(); const [f, setF] = useState(EMPTY), [er, setEr] = useState({}), [busy, setBusy] = useState(false)
  const check = () => { const e = {}
    if (f.full_name.trim().length < 2) e.full_name = 'Enter your full name'
    if (!/^\S+@\S+\.\S+$/.test(f.email)) e.email = 'Enter a valid email'
    if (!/^[6-9]\d{9}$/.test(f.mobile)) e.mobile = 'Enter a 10-digit mobile number'
    if (f.password.length < 8 || !/[A-Za-z]/.test(f.password) || !/\d/.test(f.password)) e.password = 'At least 8 characters with letters and numbers'
    if (f.password !== f.confirm_password) e.confirm_password = 'Passwords do not match'
    ;['village', 'gram_panchayat', 'district', 'state', 'address'].forEach(k => { if (f[k].trim().length < 2) e[k] = 'Required' })
    return e }
  const go = async ev => { ev.preventDefault(); const e = check(); setEr(e); if (Object.keys(e).length) return; setBusy(true)
    try { await api.post('/auth/register', f); toast('Registered. Please log in.'); nav('/login') } catch (x) { toast(errMsg(x), 'err') } finally { setBusy(false) } }
  const inp = (k, label, type = 'text') => <Field label={label} error={er[k]}><input type={type} value={f[k]} onChange={e => setF({ ...f, [k]: e.target.value })} /></Field>
  return <Page title={t('register')}><form className="card form-grid" onSubmit={go} noValidate>
    {inp('full_name', 'Full name')}{inp('email', 'Email', 'email')}{inp('mobile', 'Mobile number', 'tel')}<span />{inp('password', 'Password', 'password')}{inp('confirm_password', 'Confirm password', 'password')}
    {inp('village', 'Village name')}{inp('gram_panchayat', 'Gram Panchayat name')}{inp('district', 'District')}{inp('state', 'State')}
    <div className="span2">{inp('address', 'Address')}</div>
    <div className="span2"><button className="btn primary lg" disabled={busy}>{busy ? 'Creating account…' : t('register')}</button> <small>Citizen accounts only. Administrators are created by the Super Admin.</small></div></form></Page>
}
