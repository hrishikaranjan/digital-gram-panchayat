import axios from 'axios'
const api = axios.create({
  baseURL: import.meta.env.VITE_API_URL || '/api'
})
api.interceptors.request.use(c => { const t = localStorage.getItem('token'); if (t) c.headers.Authorization = `Bearer ${t}`; return c })
export const errMsg = e => {
  const d = e?.response?.data?.detail
  if (Array.isArray(d)) return d.map(x => `${(x.loc || []).slice(1).join(' ')}: ${(x.msg || '').replace('Value error, ', '')}`).join('; ')
  return d || (e?.code === 'ERR_NETWORK' ? 'Cannot reach the server. Is the backend running?' : 'Something went wrong')
}
export default api
