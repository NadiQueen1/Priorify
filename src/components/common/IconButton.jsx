export default function IconButton({ label, icon: Icon, onClick }) {
  return <button type="button" className="icon" aria-label={label} title={label} onClick={onClick}><Icon size={17} /></button>
}
