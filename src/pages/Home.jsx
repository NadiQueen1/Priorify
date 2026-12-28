import { useEffect, useState } from 'react'
import { Link } from 'react-router-dom'
import { Menu, X, ListChecks, CheckCircle2, Smartphone } from 'lucide-react'
import { useAuth } from '../context/AuthContext'
import IconButton from '../components/common/IconButton'

const sample = ['Plan the week', 'Finish the report', 'Call the team']

function Demo() {
  const [done, setDone] = useState([0])
  const percent = Math.round(done.length / sample.length * 100)
  return <div className="card demo">
    <div className="row between"><h2>Try it: tick a task</h2><b>{percent}%</b></div>
    <progress aria-label="Demo progress" max="100" value={percent} />
    {sample.map((t, i) => <label key={t} className={done.includes(i) ? 'task done' : 'task'}>
      <input type="checkbox" checked={done.includes(i)} onChange={() => setDone(d => d.includes(i) ? d.filter(x => x !== i) : [...d, i])} /><span>{t}</span></label>)}
    <p role="status">{percent === 100 ? 'All done. Nice work!' : 'Demo only, nothing is saved.'}</p>
  </div>
}

export default function Home() {
  const { user } = useAuth()
  const [open, setOpen] = useState(false)
  const close = () => setOpen(false)
  // Sections fade in as they scroll into view
  useEffect(() => {
    const watcher = new IntersectionObserver(entries => entries.forEach(e => e.isIntersecting && e.target.classList.add('seen')), { threshold: .15 })
    document.querySelectorAll('.reveal').forEach(el => watcher.observe(el))
    return () => watcher.disconnect()
  }, [])
  const links = user ? <Link className="btn" to="/dashboard">Open dashboard</Link>
    : <><Link className="btn ghost" to="/login">Log in</Link><Link className="btn" to="/register">Create account</Link></>
  return <div className="home" onKeyDown={e => e.key === 'Escape' && close()}>
    <nav className="top">
      <b className="logo"><img src="/logo.png" alt="" width="40" height="40" />Priorify</b>
      <IconButton label="Open menu" icon={Menu} onClick={() => setOpen(true)} />
    </nav>
    {open && <div className="overlay" onClick={close} />}
    <div className={open ? 'drawer open' : 'drawer'}>
      <IconButton label="Close menu" icon={X} onClick={close} />
      <a href="#top" onClick={close}>Home</a>
      <a href="#features" onClick={close}>Features</a>
      {links}
    </div>
    <div className="glow" aria-hidden="true"><i /><i /></div>
    <header className="hero" id="top">
      <h1>Put what matters first</h1>
      <p>Keep your tasks in clear lists, tick them off and see what is still open.</p>
      <div className="actions">{links}</div>
      <Demo />
    </header>
    <section className="features" id="features">{[
      [ListChecks, 'Separate lists', 'Group tasks by work, school, home or anything else.'],
      [CheckCircle2, 'See your progress', 'Know how many tasks are open and how many are done.'],
      [Smartphone, 'Fits your screen', 'Use it on a phone, tablet or computer.'],
    ].map(([Icon, title, text]) => <article className="card reveal" key={title}><Icon /><h2>{title}</h2><p>{text}</p></article>)}</section>
    <section className="steps reveal">
      <h2>Start in three steps</h2>
      <ol><li>Create your account</li><li>Make your first list</li><li>Add tasks and tick them off</li></ol>
      <div className="actions">{links}</div>
    </section>
  </div>
}
