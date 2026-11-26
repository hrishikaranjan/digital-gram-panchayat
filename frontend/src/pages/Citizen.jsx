import { useState, useRef } from 'react'
import api, { errMsg } from '../services/api'
import useFetch from '../hooks/useFetch'
import { useApp } from '../context/AppContext'
import { Page, Data, Empty, Badge, Field, fdate, fileUrl } from '../components/UI'
import { Stat } from './Public'

export function CitizenHome() {
  const { user } = useApp(); const s = useFetch('/stats/me'), n = useFetch('/notifications')
  return <Page title={`Welcome, ${user.full_name}`}>
    <Data state={s}>{d => <div className="stats"><Stat l="My applications" v={d.applications} /><Stat l="Approved" v={d.approved} /><Stat l="My complaints" v={d.complaints} /><Stat l="Resolved" v={d.resolved} /></div>}</Data>
    <h2>Recent updates</h2><Data state={n}>{r => r.length === 0 ? <Empty text="No updates yet. Status changes will appear here." /> : <div className="card">{r.map(x => <p key={x.id}>{x.message} <small>{fdate(x.created_at)}</small></p>)}</div>}</Data></Page>
}
export function Profile() {
  const { user, setUser, toast } = useApp(); const [f, setF] = useState({ full_name: user.full_name, mobile: user.mobile, village: user.village || '', district: user.district || '', state: user.state || '', address: user.address || '' }), [busy, setBusy] = useState(false)
  const save = async e => { e.preventDefault(); setBusy(true)
    try { const r = await api.put('/auth/me', f); setUser(r.data); toast('Profile saved') } catch (x) { toast(errMsg(x), 'err') } finally { setBusy(false) } }
  const i = (k, l) => <Field label={l}><input value={f[k]} onChange={e => setF({ ...f, [k]: e.target.value })} /></Field>
  return <Page title="My profile"><form className="card form-grid" onSubmit={save}><Field label="Email (cannot be changed)"><input value={user.email} disabled /></Field><Field label="Gram Panchayat"><input value={user.panchayat || ''} disabled /></Field>
    {i('full_name', 'Full name')}{i('mobile', 'Mobile number')}{i('village', 'Village')}{i('district', 'District')}{i('state', 'State')}{i('address', 'Address')}
    <div className="span2"><button className="btn primary" disabled={busy}>{busy ? 'Saving…' : 'Save profile'}</button></div></form></Page>
}
const TYPES = ['Birth Certificate', 'Death Certificate', 'Income Certificate', 'Residence Certificate', 'Other Panchayat Service']
const CATS = ['Water Supply', 'Road Damage', 'Electricity', 'Drainage', 'Garbage and Sanitation', 'Streetlight', 'Other']

function useSubmit(url, after) {
  const { toast } = useApp(); const [busy, setBusy] = useState(false)
  return [busy, async (e, extra) => { e.preventDefault(); setBusy(true)
    try { const r = await api.post(url, new FormData(e.target)); after(r.data); e.target.reset() } catch (x) { toast(errMsg(x), 'err') } finally { setBusy(false) } }]
}
export function Apply() {
  const { user, toast } = useApp(); const [done, setDone] = useState(null)
  const [busy, submit] = useSubmit('/applications', d => { setDone(d); toast('Application submitted') })
  return <Page title="Apply for certificate"><div className="alert info">Simulated workflow. No real certificate is issued by this project.</div>
    {done && <div className="alert ok">Submitted. Your application ID is <b>{done.app_id}</b>. Keep it to track your application.</div>}
    <form className="card form-grid" onSubmit={submit}>
      <Field label="Applicant name"><input name="applicant_name" required minLength="2" defaultValue={user.full_name} /></Field>
      <Field label="Application type"><select name="app_type" required>{TYPES.map(t => <option key={t}>{t}</option>)}</select></Field>
      <Field label="Mobile number"><input name="mobile" required pattern="[6-9][0-9]{9}" title="10-digit mobile number" defaultValue={user.mobile} /></Field>
      <Field label="Address"><input name="address" required minLength="3" defaultValue={user.address || ''} /></Field>
      <div className="span2"><Field label="Application details"><textarea name="details" rows="4" /></Field></div>
      <div className="span2"><Field label="Supporting document (PDF, JPG or PNG, up to 5 MB)"><input type="file" name="document" accept=".pdf,.jpg,.jpeg,.png" /></Field></div>
      <div className="span2"><button className="btn primary lg" disabled={busy}>{busy ? 'Submitting…' : 'Submit application'}</button></div></form></Page>
}
export const Timeline = ({ items }) => <ol className="timeline">{items.map(h => <li key={h.id}><Badge s={h.status} /> <small>{fdate(h.created_at)}</small>{h.remarks && <p>{h.remarks}</p>}</li>)}</ol>
export function MyApps() {
  const { toast } = useApp(); const st = useFetch('/applications/mine'); const [id, setId] = useState(''), [found, setFound] = useState(null)
  const track = async e => { e.preventDefault(); try { setFound((await api.get('/applications/track/' + id.trim())).data) } catch (x) { setFound(null); toast(errMsg(x), 'err') } }
  return <Page title="My applications">
    <form className="card row" onSubmit={track}><input placeholder="Application ID, e.g. APP-2026-AB12CD" value={id} onChange={e => setId(e.target.value)} required /><button className="btn primary">Track</button></form>
    {found && <div className="card"><h3>{found.app_id} <Badge s={found.status} /></h3><p>{found.app_type}</p>{found.admin_remarks && <div className="alert info">Remarks: {found.admin_remarks}</div>}<Timeline items={found.history} /></div>}
    <Data state={st}>{r => r.length === 0 ? <Empty text="You have not applied for anything yet." /> : <div className="table-wrap"><table><thead><tr><th>ID</th><th>Type</th><th>Date</th><th>Status</th><th>Remarks</th></tr></thead>
      <tbody>{r.map(a => <tr key={a.id}><td>{a.app_id}</td><td>{a.app_type}</td><td>{fdate(a.created_at)}</td><td><Badge s={a.status} /></td><td>{a.admin_remarks || '—'}</td></tr>)}</tbody></table></div>}</Data></Page>
}
export function ComplaintForm() {
  const { toast } = useApp(); const [done, setDone] = useState(null)
  const [busy, submit] = useSubmit('/complaints', d => { setDone(d); toast('Complaint registered') })
  return <Page title="Register complaint">{done && <div className="alert ok">Complaint registered. Your complaint ID is <b>{done.complaint_id}</b>.</div>}
    <form className="card form-grid" onSubmit={submit}>
      <Field label="Complaint title"><input name="title" required minLength="3" /></Field>
      <Field label="Category"><select name="category" required>{CATS.map(c => <option key={c}>{c}</option>)}</select></Field>
      <div className="span2"><Field label="Description"><textarea name="description" rows="4" required minLength="5" /></Field></div>
      <Field label="Location"><input name="location" placeholder="Landmark or ward" /></Field>
      <Field label="Photograph (JPG or PNG, up to 5 MB)"><input type="file" name="photo" accept=".jpg,.jpeg,.png" /></Field>
      <div className="span2"><button className="btn primary lg" disabled={busy}>{busy ? 'Submitting…' : 'Submit complaint'}</button></div></form></Page>
}
export function MyComplaints() {
  const st = useFetch('/complaints/mine')
  return <Page title="My complaints"><Data state={st}>{r => r.length === 0 ? <Empty text="You have not registered any complaints." /> : r.map(c => <div className="card" key={c.id}>
    <h3>{c.title} <Badge s={c.status} /></h3><small>{c.complaint_id} · {c.category} · {fdate(c.created_at)} · {c.location || 'No location'}</small><p>{c.description}</p>
    {c.photo_path && <img className="thumb" src={fileUrl(c.photo_path)} alt="Complaint" />}
    {c.remarks.map(m => <div className="alert info" key={m.id}>Panchayat remark: {m.remark}</div>)}</div>)}</Data></Page>
}
export function Chat() {
  const { t, lang } = useApp(); const [msgs, setMsgs] = useState([{ r: 'bot', t: 'Namaste! Ask me about certificates, schemes or how to use this portal. I cannot make official decisions.' }]), [q, setQ] = useState(''), [busy, setBusy] = useState(false); const end = useRef()
  const send = async e => { e.preventDefault(); const m = q.trim(); if (!m) return; setQ(''); setMsgs(x => [...x, { r: 'me', t: m }]); setBusy(true)
    try { const r = await api.post('/chat', { message: m, lang }); setMsgs(x => [...x, { r: 'bot', t: r.data.reply }]) } catch (x) { setMsgs(y => [...y, { r: 'bot', t: errMsg(x) }]) } finally { setBusy(false); setTimeout(() => end.current?.scrollIntoView({ behavior: 'smooth' }), 50) } }
  return <Page title={t('chat')}><div className="card chat"><div className="msgs" aria-live="polite">{msgs.map((m, i) => <div key={i} className={'msg ' + m.r}>{m.t}</div>)}{busy && <div className="msg bot">…</div>}<div ref={end} /></div>
    <form className="row" onSubmit={send}><input value={q} onChange={e => setQ(e.target.value)} placeholder={t('askAnything')} maxLength="1000" /><button className="btn primary" disabled={busy}>{t('send')}</button></form></div></Page>
}
export function FeedbackPage() {
  const { toast } = useApp(); const [f, setF] = useState({ subject: '', message: '', rating: '' }), [busy, setBusy] = useState(false)
  const go = async e => { e.preventDefault(); setBusy(true)
    try { await api.post('/feedback', { ...f, rating: f.rating ? Number(f.rating) : null }); toast('Thank you for your feedback'); setF({ subject: '', message: '', rating: '' }) } catch (x) { toast(errMsg(x), 'err') } finally { setBusy(false) } }
  return <Page title="Feedback"><form className="card" onSubmit={go}><Field label="Subject"><input required minLength="2" value={f.subject} onChange={e => setF({ ...f, subject: e.target.value })} /></Field>
    <Field label="Your message"><textarea rows="4" required minLength="3" value={f.message} onChange={e => setF({ ...f, message: e.target.value })} /></Field>
    <Field label="Rating"><select value={f.rating} onChange={e => setF({ ...f, rating: e.target.value })}><option value="">No rating</option>{[5, 4, 3, 2, 1].map(n => <option key={n} value={n}>{n} / 5</option>)}</select></Field>
    <button className="btn primary" disabled={busy}>{busy ? 'Sending…' : 'Send feedback'}</button></form></Page>
}
