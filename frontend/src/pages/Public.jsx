import { useState } from 'react'
import { Link } from 'react-router-dom'
import { MapContainer, TileLayer, Marker, Popup } from 'react-leaflet'
import L from 'leaflet'
import icon from 'leaflet/dist/images/marker-icon.png'
import shadow from 'leaflet/dist/images/marker-shadow.png'
import useFetch from '../hooks/useFetch'
import { useApp } from '../context/AppContext'
import { Page, Data, Empty, Badge, money, fdate, fileUrl } from '../components/UI'
import { BarChart, MultiBar } from '../components/Charts'
L.Marker.prototype.options.icon = L.icon({ iconUrl: icon, shadowUrl: shadow, iconAnchor: [12, 41] })

export function Home() {
  const { t, user } = useApp(); const n = useFetch('/notices')
  return <>
    <section className="hero"><div><h1>{t('tagline')}</h1><p>{t('heroSub')}</p>
      <div className="row"><Link className="btn primary lg" to={user ? '/citizen/apply' : '/register'}>{t('apply')}</Link><Link className="btn lg" to="/schemes">{t('schemes')}</Link></div></div>
      <div className="hero-card"><h3>Quick services</h3>
        {[['/citizen/apply', 'Apply for a certificate'], ['/citizen/complaint', 'Report a village problem'], ['/citizen/applications', 'Track an application'], ['/emergency', 'Emergency contacts']].map(([to, l]) => <Link key={to} to={to}>{l}</Link>)}</div></section>
    <div className="alert info wide">{t('demo')}</div>
    <Page title={t('notices')}><Data state={n}>{r => r.length === 0 ? <Empty /> : <div className="grid">{r.slice(0, 3).map(x => <div className="card" key={x.id}><Badge s={x.category} /><h3>{x.title}</h3><p>{x.description}</p><small>{fdate(x.published_at)}</small></div>)}</div>}</Data></Page>
  </>
}
export const About = () => <Page title="About Gram Panchayat"><div className="card prose"><p>The Gram Panchayat is the village-level body of local self-government in India. It handles local administration, public works, sanitation, water supply and welfare schemes.</p><p>This portal is a final-year academic project that shows how common Panchayat services could be offered online. All records are sample data and workflows are simulated.</p></div></Page>
export function Services() {
  const { user } = useApp()
  return <Page title="Available services"><div className="grid">{['Birth Certificate', 'Death Certificate', 'Income Certificate', 'Residence Certificate', 'Other Panchayat Service'].map(s => <div className="card" key={s}><h3>{s}</h3><p>Submit an application online and track its status. Simulated workflow.</p><Link className="btn primary sm" to={user ? '/citizen/apply' : '/login'}>Apply</Link></div>)}
    <div className="card"><h3>Complaints</h3><p>Report water, road, electricity, drainage, sanitation and streetlight problems with a photo.</p><Link className="btn sm primary" to={user ? '/citizen/complaint' : '/login'}>Report</Link></div></div></Page>
}
export const Contact = () => <Page title="Contact us"><div className="card prose"><p><b>Gram Panchayat Office:</b> Sample Village, Sample District (sample address)</p><p><b>Phone:</b> SAMPLE-0001 (replace with real number)</p><p><b>Email:</b> sample@example.com</p><p>Citizens can also send a message through the Feedback page after logging in.</p></div></Page>

export function Schemes() {
  const { t } = useApp(); const s = useFetch('/schemes'); const [cat, setCat] = useState('All')
  return <Page title={t('schemes')}><div className="alert info">Entries are sample summaries. Always confirm eligibility and documents on the official website.</div>
    <Data state={s}>{r => { const cats = ['All', ...new Set(r.map(x => x.category))]; const list = r.filter(x => cat === 'All' || x.category === cat)
      return <><div className="chips">{cats.map(c => <button key={c} className={'chip' + (c === cat ? ' on' : '')} onClick={() => setCat(c)}>{c}</button>)}</div>
        {list.length === 0 ? <Empty /> : <div className="grid">{list.map(x => <div className="card" key={x.id}><Badge s={x.category} /><h3>{x.name}</h3><p>{x.description}</p>
          <dl><dt>Eligibility</dt><dd>{x.eligibility}</dd><dt>Documents</dt><dd>{x.documents}</dd><dt>Benefits</dt><dd>{x.benefits}</dd><dt>How to apply</dt><dd>{x.process}</dd></dl>
          {x.website && <a className="btn sm" href={x.website} target="_blank" rel="noreferrer">Official website</a>}</div>)}</div>}</> }}</Data></Page>
}
export function Notices() {
  const { t } = useApp(); const n = useFetch('/notices')
  return <Page title={t('notices')}><Data state={n}>{r => r.length === 0 ? <Empty /> : r.map(x => <article className="card notice" key={x.id}><div><Badge s={x.category} /> <small>{fdate(x.published_at)}</small></div><h3>{x.title}</h3><p>{x.description}</p>
    {x.attachment_path && <a href={fileUrl(x.attachment_path)} target="_blank" rel="noreferrer">View attachment</a>}</article>)}</Data></Page>
}
export function Projects() {
  const { t } = useApp(); const p = useFetch('/projects'); const f = useFetch('/funds')
  return <Page title={t('projects')}>
    <Data state={p}>{r => r.length === 0 ? <Empty /> : <div className="grid">{r.map(x => <div className="card" key={x.id}>
      {x.photo_path && <img className="thumb" src={fileUrl(x.photo_path)} alt={x.name} />}<Badge s={x.status} /><h3>{x.name}</h3><p>{x.description}</p>
      <div className="bar" aria-label={`${x.progress}% complete`}><i style={{ width: x.progress + '%' }} /></div><small>{x.progress}% complete · Budget {money(x.budget)}</small>
      <small>Start {fdate(x.start_date)} · Expected finish {fdate(x.expected_end)}</small></div>)}</div>}</Data>
    <h2>Public fund transparency</h2><div className="alert info">Demonstration figures only. These are not actual government expenditure.</div>
    <Data state={f}>{d => <><div className="stats"><Stat l="Total allocated" v={money(d.allocated)} /><Stat l="Total spent" v={money(d.spent)} /><Stat l="Remaining" v={money(d.remaining)} /></div>
      {d.projects.length > 0 && <div className="card"><MultiBar labels={d.projects.map(x => x.name)} sets={[{ label: 'Allocated', data: d.projects.map(x => x.allocated) }, { label: 'Spent', data: d.projects.map(x => x.spent) }]} /></div>}</>}</Data></Page>
}
export const Stat = ({ l, v }) => <div className="stat"><b>{v}</b><span>{l}</span></div>
export function Emergency() {
  const { t } = useApp(); const e = useFetch('/emergency')
  return <Page title={t('emergency')}><div className="alert info">Entries marked SAMPLE are placeholders. Admins should replace them with verified local numbers.</div>
    <Data state={e}>{r => <div className="grid">{r.map(x => <div className="card" key={x.name}><h3>{x.name}</h3><p className="big">{x.number.startsWith('SAMPLE') ? x.number : <a href={`tel:${x.number}`}>{x.number}</a>}</p><small>{x.note}</small></div>)}</div>}</Data></Page>
}
export function VillageMap() {
  const { t } = useApp(); const l = useFetch('/locations')
  return <Page title={t('map')}><div className="alert info">Sample coordinates, editable by the Panchayat admin.</div>
    <Data state={l}>{r => r.length === 0 ? <Empty /> : <div className="map-wrap"><MapContainer center={[r[0].lat, r[0].lng]} zoom={15} style={{ height: '100%' }}>
      <TileLayer attribution="&copy; OpenStreetMap contributors" url="https://tile.openstreetmap.org/{z}/{x}/{y}.png" />
      {r.map(x => <Marker key={x.id} position={[x.lat, x.lng]}><Popup><b>{x.name}</b><br />{x.category}<br />{x.description}</Popup></Marker>)}</MapContainer></div>}</Data></Page>
}
