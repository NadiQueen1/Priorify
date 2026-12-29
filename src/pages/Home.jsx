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
    <div className="row between"><h2>Try it out</h2><b>{percent}%</b></div>
    <progress aria-label="Demo progress" max="100" value={percent} />
    {sample.map((t, i) => <label key={t} className={done.includes(i) ? 'task done' : 'task'}>
      <input type="checkbox" checked={done.includes(i)} onChange={() => setDone(d => d.includes(i) ? d.filter(x => x !== i) : [...d, i])} /><span>{t}</span></label>)}
    <p role="status">{percent === 100 ? 'You’ve ticked everything off. Nice one!' : 'This is just a quick preview. Your changes here won’t be saved.'}</p>
  </div>
}

export default function Home() {
  const { user } = useAuth()
  const [open, setOpen] = useState(false)
  const close = () => setOpen(false)
  // Sections fade in as they scroll into view
  useEffect(() => {
    if (!('IntersectionObserver' in window)) {
      document.querySelectorAll('.reveal').forEach(el => el.classList.add('seen'))
      return
    }
    const watcher = new IntersectionObserver(entries => entries.forEach(e => e.isIntersecting && e.target.classList.add('seen')), { threshold: .15 })
    document.querySelectorAll('.reveal').forEach(el => watcher.observe(el))
    return () => watcher.disconnect()
  }, [])
  const links = user ? <Link className="btn" to="/dashboard">Go to my tasks</Link>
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
      <div className="hero-copy">
        <span className="eyebrow"><i /> A SIMPLE WAY TO STAY ON TOP OF THINGS</span>
        <h1>Got a lot to do? <em>Start here.</em></h1>
        <p>Keep all your to-dos in one place. Make a list, choose what needs doing first, and tick things off as you go. No more trying to remember everything.</p>
        <div className="actions">{links}</div>
        <div className="hero-proof"><span>✓ Know what to do next</span><span>✓ Keep everything in one place</span></div>
      </div>
      <div className="hero-visual" aria-label="Priorify task dashboard preview">
        <div className="visual-glow" />
        <div className="mini-stat"><small>YOUR PROGRESS</small><strong>78%</strong><div className="mini-bars"><i/><i/><i/><i/><i/><i/><i/></div></div>
        <div className="preview-card">
          <div className="preview-top"><b>Your tasks</b><span>3 OF 5 COMPLETED</span></div>
          <div className="preview-task complete"><i>✓</i><span><b>Review the project notes</b><small>Completed</small></span><strong>Done</strong></div>
          <div className="preview-task"><i/><span><b>Get the presentation ready</b><small>Important · Due today</small></span><strong className="due">Today</strong></div>
          <div className="preview-task"><i/><span><b>Send the weekly update</b><small>Work · Due tomorrow</small></span><strong>Next</strong></div>
          <div className="preview-progress"><span/><span/></div>
        </div>
        <div className="floating-note"><b>You’re getting there!</b><small>One task at a time.</small></div>
      </div>
    </header>
    <div className="demo-wrap"><Demo /></div>
    <section className="features" id="features">{[
      [ListChecks, 'Keep things organised', 'Create separate lists for school, work, home or personal plans. Everything stays easy to find.'],
      [CheckCircle2, 'Know how you’re doing', 'See what you’ve finished and what still needs your attention.'],
      [Smartphone, 'Take it with you', 'Use Priorify on your phone, tablet or computer, wherever you’re planning your day.'],
    ].map(([Icon, title, text]) => <article className="card reveal" key={title}><Icon /><h2>{title}</h2><p>{text}</p></article>)}</section>
    <section className="steps reveal">
      <h2>Getting started is easy</h2>
      <ol><li>Sign up for Priorify</li><li>Create a list for what you need to do</li><li>Add tasks and check them off as you finish</li></ol>
      <div className="actions">{links}</div>
    </section>
  </div>
}
