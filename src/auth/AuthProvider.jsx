import { createContext, useContext, useEffect, useState } from 'react'
import { supabase } from '../lib/supabase'

const AuthContext = createContext(null)
export const useAuth = () => useContext(AuthContext)

async function check(request) {
  const { data, error } = await request
  if (error) throw error
  return data
}

export function AuthProvider({ children }) {
  const [session, setSession] = useState(null)
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    // Fires on page load with the saved session, then on every login/logout
    const { data } = supabase.auth.onAuthStateChange((_event, session) => {
      setSession(session)
      setLoading(false)
    })
    return () => data.subscription.unsubscribe()
  }, [])

  const value = {
    user: session?.user ?? null,
    loading,
    register: (email, password) => check(supabase.auth.signUp({ email, password })),
    login: (email, password) => check(supabase.auth.signInWithPassword({ email, password })),
    logout: async () => {
      const { error } = await supabase.auth.signOut()
      if (error) throw error
    },
    // Optional password recovery: needs your own SMTP provider in Supabase
    sendPasswordReset: (email) => check(supabase.auth.resetPasswordForEmail(email, {
      redirectTo: `${window.location.origin}/update-password`,
    })),
    updatePassword: (password) => check(supabase.auth.updateUser({ password })),
  }

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>
}
