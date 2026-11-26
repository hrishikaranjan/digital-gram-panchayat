import { useState } from 'react'
import api, { errMsg } from '../services/api'
import { useApp } from '../context/AppContext'
import useFetch from '../hooks/useFetch'

export const Spinner = () => { const { t } = useApp(); return <div className="spinner" role="status">{t('loading')}</div> }
export const Empty = ({ text }) => { const { t } = useApp(); return <div className="empty">{text || t('empty')}</div> }
export const Badge = ({ s }) => <span className={'badge b-' + String(s).toLowerCase().replace(/\s+/g, '-')}>{s}</span>
export const Page = ({ title, children, actions }) => <section className="page"><div className="page-head"><h1>{title}</h1>{actions}</div>{children}</section>
export const Data = ({ state, children }) => state.loading ? <Spinner /> : state.error ? <div className="alert err">{state.error}</div> : children(state.data)
export const money = n => '₹' + Number(n || 0).toLocaleString('en-IN')
export const fdate = d => d ? new Date(d).toLocaleDateString('en-IN', { day: 'numeric', month: 'short', year: 'numeric' }) : '—'
export const fileUrl = p => !p ? null : p.startsWith('http') ? p : '/uploads/' + p

export function Field({ label, error, children }) {
  return <label className="field"><span>{label}</span>{children}{error && <small className="ferr">{error}</small>}</label>
}

// Generic admin CRUD table + form. fields: [{name,label,type,options,required,default}]
export function Crud({ path, fields, columns, title, noun, canWrite = true }) {
  const { toast } = useApp()
  const st = useFetch(path)
  const blank = Object.fromEntries(fields.map(f => [f.name, f.default ?? '']))
  const [form, setForm] = useState(blank), [editing, setEditing] = useState(null), [busy, setBusy] = useState(false)
  const body = () => Object.fromEntries(fields.map(f => {
    let v = form[f.name]
    if (f.type === 'number') v = v === '' ? null : Number(v)
    else if (v === '') v = null
    return [f.name, v]
  }))
  const save = async e => {
    e.preventDefault(); setBusy(true)
    try {
      editing ? await api.put(`${path}/${editing}`, body()) : await api.post(path, body())
      toast(editing ? `${noun} updated` : `${noun} added`); setForm(blank); setEditing(null); st.reload()
    } catch (er) { toast(errMsg(er), 'err') } finally { setBusy(false) }
  }
  const del = async r => {
    if (!confirm(`Delete this ${noun.toLowerCase()}?`)) return
    try { await api.delete(`${path}/${r.id}`); toast(`${noun} deleted`); st.reload() } catch (er) { toast(errMsg(er), 'err') }
  }
  const edit = r => { setEditing(r.id); setForm(Object.fromEntries(fields.map(f => [f.name, r[f.name] ?? '']))); window.scrollTo({ top: 0, behavior: 'smooth' }) }
  const set = (n, v) => setForm({ ...form, [n]: v })
  return (
    <Page title={title}>
      {canWrite && <form className="card form-grid" onSubmit={save}>
        <h3 className="span2">{editing ? `Edit ${noun.toLowerCase()}` : `Add ${noun.toLowerCase()}`}</h3>
        {fields.map(f => <Field key={f.name} label={f.label}>
          {f.type === 'textarea' ? <textarea rows="3" value={form[f.name]} onChange={e => set(f.name, e.target.value)} required={f.required} />
            : f.options ? <select value={form[f.name]} onChange={e => set(f.name, e.target.value)} required={f.required}>{!f.default && <option value="">Choose…</option>}{f.options.map(o => <option key={o}>{o}</option>)}</select>
              : <input type={f.type || 'text'} step={f.type === 'number' ? 'any' : undefined} value={form[f.name]} onChange={e => set(f.name, e.target.value)} required={f.required} />}
        </Field>)}
        <div className="span2 row"><button className="btn primary" disabled={busy}>{busy ? 'Saving…' : editing ? 'Save changes' : `Add ${noun.toLowerCase()}`}</button>
          {editing && <button type="button" className="btn" onClick={() => { setEditing(null); setForm(blank) }}>Cancel</button>}</div>
      </form>}
      <Data state={st}>{rows => rows.length === 0 ? <Empty /> :
        <div className="table-wrap"><table><thead><tr>{columns.map(c => <th key={c}>{fields.find(f => f.name === c)?.label || c}</th>)}{canWrite && <th>Actions</th>}</tr></thead>
          <tbody>{rows.map(r => <tr key={r.id}>{columns.map(c => <td key={c}>{String(r[c] ?? '—').slice(0, 80)}</td>)}
            {canWrite && <td><div className="row"><button className="btn sm" onClick={() => edit(r)}>Edit</button><button className="btn sm danger" onClick={() => del(r)}>Delete</button></div></td>}</tr>)}</tbody></table></div>}</Data>
    </Page>
  )
}
