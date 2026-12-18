const EMAIL = /^[^\s@]+@[^\s@]+\.[^\s@]+$/
const PASSWORD = /^(?=.*[a-z])(?=.*[A-Z])(?=.*[^A-Za-z0-9]).{8,}$/

export const LOAN_TYPES = ['HOME', 'PERSONAL', 'EDUCATION', 'VEHICLE']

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

export const validateRequest = ({ loanType, amount, tenureMonths, purpose }) => {
  const errors = {}
  if (!LOAN_TYPES.includes(loanType)) errors.loanType = 'Choose a loan type'

  if (String(amount).trim() === '') errors.amount = 'Amount is required'
  else if (Number.isNaN(Number(amount)) || Number(amount) < 10000 || Number(amount) > 10000000)
    errors.amount = 'Amount must be between 10,000 and 10,000,000'

  if (String(tenureMonths).trim() === '') errors.tenureMonths = 'Tenure is required'
  else if (
    !Number.isInteger(Number(tenureMonths)) ||
    Number(tenureMonths) < 6 ||
    Number(tenureMonths) > 360
  )
    errors.tenureMonths = 'Tenure must be a whole number from 6 to 360 months'

  const length = purpose.trim().length
  if (length === 0) errors.purpose = 'Purpose is required'
  else if (length < 10 || length > 200) errors.purpose = 'Purpose must be 10 to 200 characters'
  return errors
}

export const validateRemarks = (remarks, required) => {
  const text = remarks.trim()
  if (required && !text) return 'Remarks are required when rejecting a request'
  if (text.length > 300) return 'Remarks can be at most 300 characters'
}
