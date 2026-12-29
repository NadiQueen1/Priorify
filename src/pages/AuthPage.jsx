import { useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { Eye, EyeOff, Check } from 'lucide-react'
import { useAuth } from '../context/AuthContext'
import { validate } from '../utils/validation'
export default function AuthPage({ isRegister }) {
  const { login, register, notice } = useAuth()
  const navigate = useNavigate()
  const [f, setF] = useState({ name: '', email: '', password: '', confirm: '' })
  const [errors, setErrors] = useState({}), [message, setMessage] = useState(''), [busy, setBusy] = useState(false), [show, setShow] = useState(false)
  async function submit(ev) {
    ev.preventDefault()
    const e = validate(f, isRegister); setErrors(e); setMessage('')
    if (Object.keys(e).length) return
    setBusy(true)
    const body = { email: f.email.trim(), password: f.password }
    try {
      if (isRegister) { if (!await register({ ...body, name: f.name.trim() })) navigate('/login') }
      else await login(body)
    } catch (err) { setMessage(err.status === 401 ? 'Incorrect email or password.' : err.message) }
    finally { setBusy(false) }
  }
  const field = (key, label, type = 'text', auto) => <label key={key}>{label}
    <span className="input-wrap"><input type={type === 'password' && show ? 'text' : type} autoComplete={auto} value={f[key]} aria-label={label} aria-invalid={!!errors[key]} aria-describedby={errors[key] ? `${key}-error` : undefined} onChange={e => { setF({ ...f, [key]: e.target.value }); setErrors(old => ({ ...old, [key]: undefined })) }} />{f[key] && !errors[key] && (key === 'email' ? /^\S+@\S+\.\S+$/.test(f.email) : key === 'password' ? (!isRegister || f.password.length >= 8) : key === 'confirm' ? f.confirm === f.password : true) && <Check className="valid-check" size={16} aria-label="Valid" />}</span>
    {errors[key] && <small id={`${key}-error`} className="error">{errors[key]}</small>}</label>
  return <main className="auth"><div className="split">
    <section className="pitch">
      <h2>Make room for <u>what matters.</u></h2>
      <p>Keep your plans, daily tasks and progress together.</p>
      <div className="bars" aria-hidden="true"><i /><i /><i /></div>
    </section>
    <form onSubmit={submit} noValidate>
    <Link className="logo" to="/"><img src="/logo.png" alt="" width="40" height="40" />Priorify</Link>
    <h1>{isRegister ? 'Let’s get you set up' : 'Good to see you again'}</h1>
    {!isRegister && notice && <p role="status">{notice}</p>}
    {isRegister && field('name', 'Full name', 'text', 'name')}
    {field('email', 'Email', 'email', 'email')}
    {field('password', 'Password', 'password', isRegister ? 'new-password' : 'current-password')}
    {!isRegister && <Link className="forgot-link" to="/forgot-password">Forgot password?</Link>}
    {isRegister && field('confirm', 'Confirm password', 'password', 'new-password')}
    <button type="button" className="link" onClick={() => setShow(!show)}>{show ? <EyeOff size={16} /> : <Eye size={16} />} {show ? 'Hide' : 'Show'} password</button>
    {message && <p className="error" role="alert">{message}</p>}
    <button className="btn" disabled={busy}>{busy ? 'Please wait…' : isRegister ? 'Create account' : 'Log in'}</button>
    {isRegister ? <Link to="/login">I already have an account</Link> : <Link to="/register">Create an account</Link>}
  </form>
  </div></main>
}
