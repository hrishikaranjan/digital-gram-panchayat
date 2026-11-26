import { useState } from 'react'
import api, { errMsg } from '../services/api'
import useFetch from '../hooks/useFetch'
import { useApp } from '../context/AppContext'
import { Page, Data, Empty, Badge, Crud, money, fdate, fileUrl } from '../components/UI'
import { Stat } from './Public'
import { BarChart, Pie, MultiBar } from '../components/Charts'
import { Timeline } from './Citizen'

export function AdminHome() {
  const s = useFetch('/admin/stats')
  return <Page title="Panchayat overview"><Data state={s}>{d => <><div className="stats"><Stat l="Registered citizens" v={d.citizens} /><Stat l="Applications" v={d.applications} /><Stat l="Pending" v={d.pending} /><Stat l="Approved" v={d.approved} /><Stat l="Complaints" v={d.complaints} /><Stat l="Resolved" v={d.resolved} /></div>
    <div className="grid"><div className="card"><h3>Applications by status</h3>{d.applications > 0 ? <Pie obj={d.applications_by_status} /> : <Empty />}</div>
      <div className="card"><h3>Complaints by status</h3>{d.complaints > 0 ? <Pie obj={d.complaints_by_status} /> : <Empty />}</div></div></>}</Data></Page>
}
export function Citizens() {
  const s = useFetch('/admin/citizens')
  return <Page title="Citizens"><Data state={s}>{r => r.length === 0 ? <Empty /> : <div className="table-wrap"><table><thead><tr><th>Name</th><th>Email</th><th>Mobile</th><th>Village</th><th>Joined</th></tr></thead>
    <tbody>{r.map(c => <tr key={c.id}><td>{c.full_name}</td><td>{c.email}</td><td>{c.mobile}</td><td>{c.village}</td><td>{fdate(c.created_at)}</td></tr>)}</tbody></table></div>}</Data></Page>
}
export function AdminApps() {
  const { toast } = useApp(); const s = useFetch('/admin/applications'); const [flt, setFlt] = useState('')
  const act = async (a, status) => { const remarks = status === 'Under Review' ? '' : prompt(`Remarks for "${status}" (shown to the citizen):`); if (remarks === null) return
    try { await api.patch(`/admin/applications/${a.id}/status`, { status, remarks }); toast(`Marked ${status}`); s.reload() } catch (x) { toast(errMsg(x), 'err') } }
  return <Page title="Certificate applications" actions={<select value={flt} onChange={e => setFlt(e.target.value)}><option value="">All statuses</option>{['Submitted', 'Under Review', 'Correction Required', 'Approved', 'Rejected'].map(x => <option key={x}>{x}</option>)}</select>}>
    <Data state={s}>{r => { const l = r.filter(a => !flt || a.status === flt); return l.length === 0 ? <Empty /> : l.map(a => <div className="card" key={a.id}>
      <h3>{a.app_id} · {a.app_type} <Badge s={a.status} /></h3><small>{a.applicant_name} · {a.mobile} · {fdate(a.created_at)}</small><p>{a.address}</p><p>{a.details}</p>
      {a.document_path && <a href={fileUrl(a.document_path)} target="_blank" rel="noreferrer">View document</a>}<Timeline items={a.history} />
      <div className="row">{[['Under Review', ''], ['Approved', 'primary'], ['Correction Required', ''], ['Rejected', 'danger']].map(([st, c]) => <button key={st} className={'btn sm ' + c} disabled={a.status === st} onClick={() => act(a, st)}>{st === 'Correction Required' ? 'Request correction' : st === 'Under Review' ? 'Start review' : st === 'Approved' ? 'Approve' : 'Reject'}</button>)}</div></div>) }}</Data></Page>
}
export function AdminComplaints() {
  const { toast } = useApp(); const s = useFetch('/admin/complaints')
  const act = async (c, status) => { const remarks = prompt(`Remark for "${status}" (optional, shown to the citizen):`); if (remarks === null) return
    try { await api.patch(`/admin/complaints/${c.id}`, { status, remarks }); toast(`Marked ${status}`); s.reload() } catch (x) { toast(errMsg(x), 'err') } }
  return <Page title="Complaints"><Data state={s}>{r => r.length === 0 ? <Empty /> : r.map(c => <div className="card" key={c.id}><h3>{c.title} <Badge s={c.status} /></h3>
    <small>{c.complaint_id} · {c.category} · {c.location || 'No location'} · {fdate(c.created_at)}</small><p>{c.description}</p>{c.photo_path && <img className="thumb" src={fileUrl(c.photo_path)} alt="Complaint" />}
    {c.remarks.map(m => <div className="alert info" key={m.id}>{m.remark}</div>)}
    <div className="row">{['In Progress', 'Resolved', 'Rejected'].map(st => <button key={st} className="btn sm" disabled={c.status === st} onClick={() => act(c, st)}>{st === 'In Progress' ? 'Start work' : st === 'Resolved' ? 'Mark resolved' : 'Reject'}</button>)}</div></div>)}</Data></Page>
}
export const AdminSchemes = () => <Crud path="/schemes" title="Government schemes" noun="Scheme" columns={['name', 'category', 'website']} fields={[
  { name: 'name', label: 'Scheme name', required: true }, { name: 'category', label: 'Category', options: ['Housing', 'Education', 'Agriculture', 'Healthcare', 'Pension', 'Employment', 'Other'], required: true },
  { name: 'description', label: 'Description', type: 'textarea' }, { name: 'eligibility', label: 'Eligibility', type: 'textarea' }, { name: 'documents', label: 'Required documents', type: 'textarea' },
  { name: 'benefits', label: 'Benefits', type: 'textarea' }, { name: 'process', label: 'Application process', type: 'textarea' }, { name: 'website', label: 'Official website link', type: 'url' }]} />
export const AdminNotices = () => <Crud path="/notices" title="Village notices" noun="Notice" columns={['title', 'category', 'published_at']} fields={[
  { name: 'title', label: 'Notice title', required: true }, { name: 'category', label: 'Category', options: ['General', 'Meeting', 'Water', 'Health', 'Education', 'Emergency'], default: 'General' },
  { name: 'description', label: 'Description', type: 'textarea', required: true }, { name: 'attachment_path', label: 'Attachment link (optional)', type: 'url' }]} />
export const AdminProjects = () => <Crud path="/projects" title="Development projects" noun="Project" columns={['name', 'status', 'progress', 'budget']} fields={[
  { name: 'name', label: 'Project name', required: true }, { name: 'status', label: 'Status', options: ['Planned', 'In Progress', 'Completed', 'On Hold'], default: 'Planned' },
  { name: 'description', label: 'Description', type: 'textarea' }, { name: 'budget', label: 'Estimated budget (₹)', type: 'number', default: 0 }, { name: 'start_date', label: 'Start date', type: 'date' },
  { name: 'expected_end', label: 'Expected completion', type: 'date' }, { name: 'progress', label: 'Progress (0-100)', type: 'number', default: 0, required: true }, { name: 'photo_path', label: 'Photograph link (optional)', type: 'url' }]} />
export const AdminLocations = () => <Crud path="/locations" title="Village map locations" noun="Location" columns={['name', 'category', 'lat', 'lng']} fields={[
  { name: 'name', label: 'Name', required: true }, { name: 'category', label: 'Category' }, { name: 'lat', label: 'Latitude', type: 'number', required: true }, { name: 'lng', label: 'Longitude', type: 'number', required: true }, { name: 'description', label: 'Description', type: 'textarea' }]} />
export function AdminFeedback() {
  const s = useFetch('/admin/feedback')
  return <Page title="Citizen feedback"><Data state={s}>{r => r.length === 0 ? <Empty /> : r.map(f => <div className="card" key={f.id}><h3>{f.subject}</h3><small>{f.user_name} · {fdate(f.created_at)} · {f.rating ? f.rating + '/5' : 'No rating'}</small><p>{f.message}</p></div>)}</Data></Page>
}
export function Reports() {
  const s = useFetch('/admin/stats'); const apps = useFetch('/admin/applications')
  const csv = rows => { const h = ['app_id', 'app_type', 'applicant_name', 'status', 'created_at']; const t = [h.join(','), ...rows.map(r => h.map(k => `"${String(r[k] ?? '').replace(/"/g, '""')}"`).join(','))].join('\n')
    const a = document.createElement('a'); a.href = URL.createObjectURL(new Blob([t], { type: 'text/csv' })); a.download = 'applications-report.csv'; a.click() }
  return <Page title="Reports and analytics" actions={<button className="btn primary" disabled={!apps.data?.length} onClick={() => csv(apps.data)}>Download applications CSV</button>}>
    <Data state={s}>{d => <><div className="stats"><Stat l="Avg. project progress" v={d.avg_progress + '%'} /><Stat l="Allocated (demo)" v={money(d.allocated)} /><Stat l="Spent (demo)" v={money(d.spent)} /><Stat l="Budget utilised" v={d.allocated ? Math.round(d.spent / d.allocated * 100) + '%' : '0%'} /></div>
      <div className="grid"><div className="card"><h3>Project progress</h3>{d.projects.length ? <BarChart labels={d.projects.map(p => p.name)} data={d.projects.map(p => p.progress)} label="Progress %" color="#138808" horizontal /> : <Empty />}</div>
        <div className="card"><h3>Complaints by category</h3>{d.complaints ? <Pie obj={d.complaints_by_category} /> : <Empty />}</div></div></>}</Data></Page>
}
