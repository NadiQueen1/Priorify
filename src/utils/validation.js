export function validate(f, isRegister) {
  const e = {}
  if (isRegister && !f.name.trim()) e.name = 'Enter your full name.'
  if (!/^\S+@\S+\.\S+$/.test(f.email.trim())) e.email = 'Enter a valid email address.'
  if (!f.password) e.password = 'Enter your password.'
  if (isRegister && f.confirm !== f.password) e.confirm = 'Passwords do not match.'
  return e
}
