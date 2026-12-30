import { createContext, useContext, useEffect, useState } from 'react'
import * as auth from '../services/authService'
const Ctx = createContext()
export const useAuth = () => useContext(Ctx)
export function AuthProvider({ children }) {
 const [user,setUser]=useState(null),[loading,setLoading]=useState(true),[error,setError]=useState(''),[notice,setNotice]=useState('')
 const refresh=async()=>{const d=await auth.me();setUser(d.user);return d.user}
 useEffect(()=>{refresh().catch(()=>{}).finally(()=>setLoading(false));const expired=()=>{setNotice('Your session expired. Log in again.');setUser(null)};window.addEventListener('session-expired',expired);return()=>window.removeEventListener('session-expired',expired)},[])
 const login=async body=>{await auth.login(body);await refresh();setNotice('')}
 const register=async body=>{await auth.register(body);await refresh();return true}
 const logout=async()=>{await auth.logout();setUser(null)}
 const updateProfile=async body=>{const d=await auth.updateAccount(body);setUser(d.user)}
 return <Ctx.Provider value={{user,loading,error,notice,login,register,logout,updateProfile}}>{children}</Ctx.Provider>
}
