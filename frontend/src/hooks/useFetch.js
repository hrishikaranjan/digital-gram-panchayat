import { useState, useEffect, useCallback } from 'react'
import api, { errMsg } from '../services/api'
export default function useFetch(url) {
  const [data, setData] = useState(null), [loading, setLoading] = useState(true), [error, setError] = useState('')
  const load = useCallback(() => {
    setLoading(true)
    api.get(url).then(r => { setData(r.data); setError('') }).catch(e => setError(errMsg(e))).finally(() => setLoading(false))
  }, [url])
  useEffect(load, [load])
  return { data, loading, error, reload: load }
}
