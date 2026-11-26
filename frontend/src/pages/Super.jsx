import { useState } from 'react'
import api, { errMsg } from '../services/api'
import useFetch from '../hooks/useFetch'
import { useApp } from '../context/AppContext'
import { Page, Data, Empty, Badge, Crud, Field } from '../components/UI'
import { Stat } from './Public'
import { BarChart } from '../components/Charts'

export function SuperHome() {
  const s = useFetch('/super/stats')
  return <Page title="Platform overview"><Data state={s}>{d => <div className="stats"><Stat l="Gram Panchayats" v={d.panchayats} /><Stat l="Administrators" v={d.admins} /><Stat l="Citizens" v={d.citizens} /><Stat l="Applications" v={d.applications} /><Stat l="Complaints" v={d.complaints} /></div>}</Data></Page>
}
export function SuperAnalytics() {
  const s = useFetch('/super/stats')
  return <Page title="Platform analytics"><Data state={s}>{d => d.per_panchayat.length === 0 ? <Empty /> : <div className="card"><h3>Citizens per Gram Panchayat</h3><BarChart labels={d.per_panchayat.map(p => p.name)} data={d.per_panchayat.map(p => p.citizens)} label="Citizens" /></div>}</Data></Page>
}
export const Panchayats = () => <Crud path="/super/panchayats" title="Manage Gram Panchayats" noun="Panchayat" columns={['name', 'village', 'district', 'state']} fields={[
  { name: 'name', label: 'Panchayat name', required: true }, { name: 'village', label: 'Village' }, { name: 'district', label: 'District' }, { name: 'state', label: 'State' }, { name: 'contact_email', label: 'Contact email', type: 'email' }]} />
export function Users({ withForm }) {
  const { toast } = useApp(); const u = useFetch('/super/users'), p = useFetch('/super/panchayats')
  const [f, setF] = useState({ full_name: '', email: '', mobile: '', password: '', panchayat_id: '' }), [busy, setBusy] = useState(false)
  const create = async e => { e.preventDefault(); setBusy(true)
    try { await api.post('/super/admins', { ...f, panchayat_id: Number(f.panchayat_id) }); toast('Administrator created'); setF({ full_name: '', email: '', mobile: '', password: '', panchayat_id: '' }); u.reload() } catch (x) { toast(errMsg(x), 'err') } finally { setBusy(false) } }
  const patch = async (id, body) => { try { await api.patch('/super/users/' + id, body); toast('User updated'); u.reload() } catch (x) { toast(errMsg(x), 'err') } }
  const i = (k, l, type = 'text') => <Field label={l}><input type={type} required value={f[k]} onChange={e => setF({ ...f, [k]: e.target.value })} /></Field>
  return <Page title={withForm ? 'Manage administrators' : 'Manage users'}>
    {withForm && <form className="card form-grid" onSubmit={create}><h3 className="span2">Create Panchayat administrator</h3>{i('full_name', 'Full name')}{i('email', 'Email', 'email')}{i('mobile', 'Mobile (10 digits)')}{i('password', 'Temporary password (8+ chars, letters and numbers)', 'password')}
      <Field label="Gram Panchayat"><select required value={f.panchayat_id} onChange={e => setF({ ...f, panchayat_id: e.target.value })}><option value="">Choose…</option>{(p.data || []).map(x => <option key={x.id} value={x.id}>{x.name}</option>)}</select></Field>
      <div className="span2"><button className="btn primary" disabled={busy}>{busy ? 'Creating…' : 'Create administrator'}</button></div></form>}
    <Data state={u}>{r => { const l = withForm ? r.filter(x => x.role === 'admin') : r; return l.length === 0 ? <Empty /> : <div className="table-wrap"><table><thead><tr><th>Name</th><th>Email</th><th>Role</th><th>Panchayat</th><th>Status</th><th>Actions</th></tr></thead>
      <tbody>{l.map(x => <tr key={x.id}><td>{x.full_name}</td><td>{x.email}</td><td>{x.role}</td><td>{x.panchayat || '—'}</td><td><Badge s={x.is_active ? 'Active' : 'Disabled'} /></td>
        <td>{x.role !== 'super_admin' && <div className="row"><button className="btn sm" onClick={() => patch(x.id, { is_active: !x.is_active })}>{x.is_active ? 'Disable' : 'Enable'}</button>
          <button className="btn sm" onClick={() => patch(x.id, { role: x.role === 'admin' ? 'citizen' : 'admin' })}>{x.role === 'admin' ? 'Make citizen' : 'Make admin'}</button></div>}</td></tr>)}</tbody></table></div> }}</Data></Page>
}
