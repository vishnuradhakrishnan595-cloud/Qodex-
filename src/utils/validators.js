export function isValidEmail(email) {
  return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email.trim())
}

export function isValidPassword(password) {
  return typeof password === 'string' && password.length >= 6
}

export function isValidUrl(value) {
  try {
    const url = new URL(value)
    return url.protocol === 'http:' || url.protocol === 'https:'
  } catch {
    return false
  }
}

export function validateRegisterForm({ fullName, email, password, confirmPassword }) {
  const errors = {}
  if (!fullName || fullName.trim().length < 2) errors.fullName = 'Full name must be at least 2 characters.'
  if (!email || !isValidEmail(email)) errors.email = 'Enter a valid email address.'
  if (!password || !isValidPassword(password)) errors.password = 'Password must be at least 6 characters.'
  if (password !== confirmPassword) errors.confirmPassword = 'Passwords do not match.'
  return errors
}

export function validateLoginForm({ email, password }) {
  const errors = {}
  if (!email || !isValidEmail(email)) errors.email = 'Enter a valid email address.'
  if (!password) errors.password = 'Password is required.'
  return errors
}
