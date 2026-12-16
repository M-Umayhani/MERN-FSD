const EMAIL = /^[^\s@]+@[^\s@]+\.[^\s@]+$/
const PASSWORD = /^(?=.*[a-z])(?=.*[A-Z])(?=.*[^A-Za-z0-9]).{8,}$/

const checkEmail = (email) => {
  if (!email.trim()) return 'Email is required'
  if (!EMAIL.test(email.trim())) return 'Enter a valid email address'
}

export const validateRegister = ({ name, email, password, age }) => {
  const errors = {}
  if (!name.trim()) errors.name = 'Name is required'

  const emailError = checkEmail(email)
  if (emailError) errors.email = emailError

  if (!password) errors.password = 'Password is required'
  else if (!PASSWORD.test(password))
    errors.password =
      'Password needs 8+ characters with an uppercase, a lowercase and a special character'

  if (String(age).trim() === '') errors.age = 'Age is required'
  else if (!Number.isInteger(Number(age))) errors.age = 'Age must be a whole number'
  else if (Number(age) < 18) errors.age = 'Age must be 18 or above'

  return errors
}

export const validateLogin = ({ email, password }) => {
  const errors = {}
  const emailError = checkEmail(email)
  if (emailError) errors.email = emailError
  if (!password) errors.password = 'Password is required'
  return errors
}
