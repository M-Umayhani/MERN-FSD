import { useRef, useState } from 'react'
import { Link, useNavigate } from 'react-router'
import { createRequestApi } from '../api/requestApi'
import { LOAN_TYPES, validateRequest } from '../utils/validators'
import { getApiError } from '../utils/apiError'
import Message from '../components/Message'

export default function RequestNewPage() {
  const navigate = useNavigate()
  const [values, setValues] = useState({ loanType: '', amount: '', tenureMonths: '', purpose: '' })
  const [fieldErrors, setFieldErrors] = useState({})
  const [apiError, setApiError] = useState({ message: '', errors: [] })
  const [submitting, setSubmitting] = useState(false)
  const busy = useRef(false)

  const onChange = (e) => setValues({ ...values, [e.target.name]: e.target.value })

  const onSubmit = async (e) => {
    e.preventDefault()
    if (busy.current) return
    setApiError({ message: '', errors: [] })

    const errors = validateRequest(values)
    setFieldErrors(errors)
    if (Object.keys(errors).length > 0) return

    busy.current = true
    setSubmitting(true)
    try {
      const res = await createRequestApi({
        loanType: values.loanType,
        amount: Number(values.amount),
        tenureMonths: Number(values.tenureMonths),
        purpose: values.purpose.trim(),
      })
      navigate(`/requests/${res.data.data._id}`, {
        replace: true,
        state: { message: 'Draft saved. Submit it when you are ready.' },
      })
    } catch (error) {
      const info = getApiError(error)
      if (info.status !== 401) setApiError(info)
      busy.current = false
      setSubmitting(false)
    }
  }

  return (
    <div>
      <h1>New request</h1>
      <p>
        <Link to="/requests">Back to requests</Link>
      </p>
      <form onSubmit={onSubmit} noValidate>
        <label>
          Loan type
          <select name="loanType" value={values.loanType} onChange={onChange}>
            <option value="">Select...</option>
            {LOAN_TYPES.map((t) => (
              <option key={t} value={t}>
                {t}
              </option>
            ))}
          </select>
        </label>
        {fieldErrors.loanType && <p className="error">{fieldErrors.loanType}</p>}

        <label>
          Amount
          <input name="amount" value={values.amount} onChange={onChange} />
        </label>
        {fieldErrors.amount && <p className="error">{fieldErrors.amount}</p>}

        <label>
          Tenure (months)
          <input name="tenureMonths" value={values.tenureMonths} onChange={onChange} />
        </label>
        {fieldErrors.tenureMonths && <p className="error">{fieldErrors.tenureMonths}</p>}

        <label>
          Purpose
          <textarea name="purpose" rows="3" value={values.purpose} onChange={onChange} />
        </label>
        {fieldErrors.purpose && <p className="error">{fieldErrors.purpose}</p>}

        <Message type="error" text={apiError.message} errors={apiError.errors} />

        <button type="submit" disabled={submitting}>
          {submitting ? 'Please wait...' : 'Save as draft'}
        </button>
      </form>
    </div>
  )
}
