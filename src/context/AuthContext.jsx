import { createContext, useContext, useEffect, useState } from 'react'
import * as auth from '../services/authService'
import { supabase } from '../lib/supabase'

const Ctx = createContext()
export const useAuth = () => useContext(Ctx)

export function AuthProvider({ children }) {
  const [user, setUser] = useState(null), [loading, setLoading] = useState(true), [error, setError] = useState(''), [notice, setNotice] = useState('')
  const refresh = async () => {
    const d = await auth.me()
    const u = d?.user ?? d
    if (!u?.email && !u?.name) throw new Error('The backend did not return your account details.')
    setUser(u)
    return u
  }

  useEffect(() => {
    // Supabase restores the session and notifies us when it changes, including recovery links.
    const { data } = supabase.auth.onAuthStateChange((_event, session) => {
      setUser(session?.user ? auth.toUser(session.user) : null)
      setError('')
      setLoading(false)
    })
    const expired = () => {
      setNotice('Your session expired. Log in again.')
      setUser(null)
    }
    window.addEventListener('session-expired', expired)
    return () => {
      data.subscription.unsubscribe()
      window.removeEventListener('session-expired', expired)
    }
  }, [])

  const login = async body => { await auth.login(body); await refresh(); setNotice('') }
  const register = async body => {
    await auth.register(body)
    try { await refresh() }
    catch (e) {
      if (e.status !== 401) throw e
      setNotice('Check your email to confirm your account if required, then log in.')
      return false
    }
    return true
  }
  const logout = async () => { await auth.logout(); setUser(null) }
  const updateProfile = async ({ name }) => {
    const cleanName = name.trim()
    if (!cleanName || cleanName.length > 80) throw new Error('Enter a name between 1 and 80 characters.')
    const { data, error } = await supabase.auth.updateUser({ data: { name: cleanName } })
    if (error) throw error
    setUser(current => current?.id === data.user.id ? auth.toUser(data.user) : current)
    try { localStorage.removeItem('priorify-profile') } catch {}
  }

  return <Ctx.Provider value={{ user, loading, error, notice, login, register, logout, updateProfile }}>{children}</Ctx.Provider>
}
