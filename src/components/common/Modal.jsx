import { useEffect, useRef, useState } from 'react'
import { validateItemName } from '../../utils/validation'
// Native dialog gives focus trapping and Escape to close
export default function Modal({ title, initial, text, action, onSubmit, onClose }) {
  const ref = useRef(), [value, setValue] = useState(initial ?? ''), [busy, setBusy] = useState(false)
  const [error, setError] = useState('')
  const needsInput = initial !== undefined
  useEffect(() => { ref.current.showModal() }, [])
  async function submit(e) {
    e.preventDefault()
    if (needsInput) {
      const message = validateItemName(value, 'List name')
      setError(message)
      if (message) return
    }
    setBusy(true)
    if (await onSubmit(value.trim())) onClose(); else setBusy(false)
  }
  return <dialog ref={ref} onClose={onClose}><form onSubmit={submit}>
    <h2>{title}</h2>{text && <p>{text}</p>}
    {needsInput && <><input autoFocus aria-label={title} aria-invalid={!!error} aria-describedby={error ? "list-name-error" : undefined} maxLength={200} value={value} onChange={e => { setValue(e.target.value); setError('') }} />{error && <p id="list-name-error" role="alert" className="error">{error}</p>}</>}
    <div className="row end"><button type="button" className="link" onClick={onClose}>Cancel</button>
      <button className={needsInput ? 'btn' : 'btn danger'} disabled={busy}>{action}</button></div>
  </form></dialog>
}
