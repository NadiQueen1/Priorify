export function validate(f, isRegister) {
  const e = {}
  if (isRegister && !f.name.trim()) e.name = 'Enter your full name.'
  else if (isRegister && f.name.trim().length > 80) e.name = 'Your name must be 80 characters or fewer.'
  if (!/^\S+@\S+\.\S+$/.test(f.email.trim())) e.email = 'Enter a valid email address.'
  if (!f.password) e.password = 'Enter your password.'
  else if (isRegister && f.password.length < 8) e.password = 'Use at least 8 characters.'
  else if (isRegister && f.password.length > 128) e.password = 'Use 128 characters or fewer.'
  if (isRegister && f.confirm !== f.password) e.confirm = 'Passwords do not match.'
  return e
}

// List names and task titles must contain something other than spaces.
export function validateItemName(value, label) {
  if (typeof value !== 'string' || !value.trim()) return label + ' cannot be blank.'
  if (value.trim().length > 200) return label + ' must be 200 characters or fewer.'
  return ''
}
