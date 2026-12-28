import { useEffect, useRef, useState } from 'react'
// Native dialog gives focus trapping and Escape to close
export default function Modal({ title, initial, text, action, onSubmit, onClose }) {
  const ref = useRef(), [value, setValue] = useState(initial ?? ''), [busy, setBusy] = useState(false)
  const needsInput = initial !== undefined
  useEffect(() => { ref.current.showModal() }, [])
  async function submit(e) {
    e.preventDefault(); setBusy(true)
    if (await onSubmit(value.trim())) onClose(); else setBusy(false)
  }
  return <dialog ref={ref} onClose={onClose}><form onSubmit={submit}>
    <h2>{title}</h2>{text && <p>{text}</p>}
    {needsInput && <input autoFocus aria-label={title} maxLength={200} value={value} onChange={e => setValue(e.target.value)} />}
    <div className="row end"><button type="button" className="link" onClick={onClose}>Cancel</button>
      <button className={needsInput ? 'btn' : 'btn danger'} disabled={busy || (needsInput && !value.trim())}>{action}</button></div>
  </form></dialog>
}
