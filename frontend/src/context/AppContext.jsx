import { createContext, useContext, useState, useEffect, useCallback } from 'react'
import api from '../services/api'
import tr from '../translations'
const Ctx = createContext()
export const useApp = () => useContext(Ctx)
export function AppProvider({ children }) {
  const [user, setUser] = useState(null)
  const [loading, setLoading] = useState(!!localStorage.getItem('token'))
  const [lang, setLangState] = useState(localStorage.getItem('lang') || 'en')
  const [toasts, setToasts] = useState([])
  const toast = useCallback((msg, type = 'ok') => {
    const id = Date.now() + Math.random()
    setToasts(t => [...t, { id, msg, type }])
    setTimeout(() => setToasts(t => t.filter(x => x.id !== id)), 4500)
  }, [])
  useEffect(() => {
    if (localStorage.getItem('token')) api.get('/auth/me').then(r => setUser(r.data)).catch(() => localStorage.removeItem('token')).finally(() => setLoading(false))
  }, [])
  const login = async (email, password) => {
    const r = await api.post('/auth/login', { email, password })
    localStorage.setItem('token', r.data.access_token); setUser(r.data.user); return r.data.user
  }
  const logout = () => { localStorage.removeItem('token'); setUser(null) }
  const setLang = l => { localStorage.setItem('lang', l); setLangState(l) }
  const t = k => tr[lang]?.[k] || tr.en[k] || k
  return (
    <Ctx.Provider value={{ user, setUser, loading, login, logout, lang, setLang, t, toast }}>
      {children}
      <div className="toasts" aria-live="polite">{toasts.map(x => <div key={x.id} className={'toast ' + x.type}>{x.msg}</div>)}</div>
    </Ctx.Provider>
  )
}
