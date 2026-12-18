import { useCallback, useEffect, useRef, useState } from 'react'
import { Link, useLocation, useNavigate, useParams } from 'react-router'
import { useAuth } from '../context/AuthContext'
import {
  cancelRequestApi,
  decideRequestApi,
  discardRequestApi,
  editRequestApi,
  getRequestApi,
  submitRequestApi,
} from '../api/requestApi'
import { LOAN_TYPES, validateRemarks, validateRequest } from '../utils/validators'
import { getApiError } from '../utils/apiError'
import Loading from '../components/Loading'
import Message from '../components/Message'
import StatusBadge from '../components/StatusBadge'
import ConfirmInline from '../components/ConfirmInline'

const when = (value) => (value ? new Date(value).toLocaleString() : '-')
const NO_FEEDBACK = { type: '', text: '', errors: [] }

export default function RequestDetailPage() {
  const { id } = useParams()
  const { user } = useAuth()
  const location = useLocation()
  const navigate = useNavigate()

  const [request, setRequest] = useState(null)
  const [loading, setLoading] = useState(true)
  const [loadError, setLoadError] = useState(null)
  const [mode, setMode] = useState('view') // view | edit
  const [confirming, setConfirming] = useState(null) // submit | discard | cancel | approve | reject
  const [running, setRunning] = useState(false)
  const [feedback, setFeedback] = useState(() =>
    location.state?.message
      ? { type: 'success', text: location.state.message, errors: [] }
      : NO_FEEDBACK
  )
  const [form, setForm] = useState({ loanType: '', amount: '', tenureMonths: '', purpose: '' })
  const [formErrors, setFormErrors] = useState({})
  const [remarks, setRemarks] = useState('')
  const [remarksError, setRemarksError] = useState('')
  const busy = useRef(false)

  // One function loads the request: used on open and after every action
  const fetchRequest = useCallback(async () => {
    try {
      const res = await getRequestApi(id)
      setRequest(res.data.data)
      setLoadError(null)
    } catch (error) {
      const info = getApiError(error)
      if (info.status !== 401) setLoadError(info)
    } finally {
      setLoading(false)
    }
  }, [id])

  useEffect(() => {
    fetchRequest()
  }, [fetchRequest])

  // Runs one action: guards double clicks, shows the backend message, re-fetches.
  const runAction = async (call, onDone) => {
    if (busy.current) return
    busy.current = true
    setRunning(true)
    setFeedback(NO_FEEDBACK)
    try {
      const res = await call()
      if (onDone) {
        onDone()
        return
      }
      setFeedback({ type: 'success', text: res.data.message, errors: [] })
      setMode('view')
      setConfirming(null)
      setRemarks('')
      await fetchRequest()
    } catch (error) {
      const info = getApiError(error)
      if (info.status === 401) return // the interceptor logs the user out
      setFeedback({ type: 'error', text: info.message, errors: info.errors })
      setConfirming(null)
      // 409 means the screen is out of date: show the message, then re-fetch
      if (info.status === 409 || info.status === 404) await fetchRequest()
    } finally {
      busy.current = false
      setRunning(false)
    }
  }

  if (loading) return <Loading />

  if (loadError && (!request || loadError.status === 404)) {
    return (
      <div>
        <h1>Request</h1>
        <Message type="error" text={loadError.message} />
        <p>
          <Link to="/requests">Back to requests</Link>
        </p>
      </div>
    )
  }

  const isAdmin = user.role === 'ADMIN'
  const isOwner = request.user?._id === user._id
  const canOwnerDraft = !isAdmin && isOwner && request.status === 'DRAFT'
  const canCancel = !isAdmin && isOwner && request.status === 'PENDING'
  const canDecide = isAdmin && request.status === 'PENDING'

  const startEdit = () => {
    setForm({
      loanType: request.loanType,
      amount: String(request.amount),
      tenureMonths: String(request.tenureMonths),
      purpose: request.purpose,
    })
    setFormErrors({})
    setFeedback(NO_FEEDBACK)
    setConfirming(null)
    setMode('edit')
  }

  const saveEdit = (e) => {
    e.preventDefault()
    const errors = validateRequest(form)
    setFormErrors(errors)
    if (Object.keys(errors).length > 0) return
    runAction(() =>
      editRequestApi(id, {
        loanType: form.loanType,
        amount: Number(form.amount),
        tenureMonths: Number(form.tenureMonths),
        purpose: form.purpose.trim(),
      })
    )
  }

  const askReject = () => {
    const problem = validateRemarks(remarks, true)
    setRemarksError(problem || '')
    if (!problem) setConfirming('reject')
  }

  const askApprove = () => {
    const problem = validateRemarks(remarks, false)
    setRemarksError(problem || '')
    if (!problem) setConfirming('approve')
  }

  const decide = (status) =>
    runAction(() => decideRequestApi(id, { status, remarks: remarks.trim() || undefined }))

  const editing = mode === 'edit' && request.status === 'DRAFT'

  return (
    <div>
      <h1>Request</h1>
      <p>
        <Link to="/requests">Back to requests</Link>
      </p>

      <p>
        Status: <StatusBadge status={request.status} />
      </p>
      {isAdmin && (
        <p>
          Requested by: {request.user?.name} ({request.user?.email})
        </p>
      )}

      {editing ? (
        <form onSubmit={saveEdit} noValidate>
          <label>
            Loan type
            <select
              value={form.loanType}
              onChange={(e) => setForm({ ...form, loanType: e.target.value })}
            >
              {LOAN_TYPES.map((t) => (
                <option key={t} value={t}>
                  {t}
                </option>
              ))}
            </select>
          </label>
          {formErrors.loanType && <p className="error">{formErrors.loanType}</p>}
          <label>
            Amount
            <input value={form.amount} onChange={(e) => setForm({ ...form, amount: e.target.value })} />
          </label>
          {formErrors.amount && <p className="error">{formErrors.amount}</p>}
          <label>
            Tenure (months)
            <input
              value={form.tenureMonths}
              onChange={(e) => setForm({ ...form, tenureMonths: e.target.value })}
            />
          </label>
          {formErrors.tenureMonths && <p className="error">{formErrors.tenureMonths}</p>}
          <label>
            Purpose
            <textarea
              rows="3"
              value={form.purpose}
              onChange={(e) => setForm({ ...form, purpose: e.target.value })}
            />
          </label>
          {formErrors.purpose && <p className="error">{formErrors.purpose}</p>}
          <button type="submit" disabled={running}>
            {running ? 'Please wait...' : 'Save changes'}
          </button>
          <button type="button" onClick={() => setMode('view')} disabled={running}>
            Cancel edit
          </button>
        </form>
      ) : (
        <div>
          <p>Loan type: {request.loanType}</p>
          <p>Amount: {Number(request.amount).toLocaleString('en-IN')}</p>
          <p>Tenure: {request.tenureMonths} months</p>
          <p>Purpose: {request.purpose}</p>
          <p>Created: {when(request.createdAt)}</p>
          <p>Submitted: {when(request.submittedAt)}</p>
          <p>Reviewed by: {request.reviewedBy?.name || '-'}</p>
          <p>Reviewed at: {when(request.reviewedAt)}</p>
          <p>Remarks: {request.remarks || '-'}</p>
        </div>
      )}

      {canOwnerDraft && !editing && !confirming && (
        <div>
          <button onClick={startEdit}>Edit</button>
          <button onClick={() => setConfirming('submit')}>Submit</button>
          <button onClick={() => setConfirming('discard')}>Discard</button>
        </div>
      )}

      {canCancel && !confirming && (
        <button onClick={() => setConfirming('cancel')}>Cancel request</button>
      )}

      {canDecide && !confirming && (
        <div>
          <label>
            Remarks (required to reject, max 300 characters)
            <textarea rows="3" value={remarks} onChange={(e) => setRemarks(e.target.value)} />
          </label>
          {remarksError && <p className="error">{remarksError}</p>}
          <button onClick={askApprove}>Approve</button>
          <button onClick={askReject}>Reject</button>
        </div>
      )}

      {confirming === 'submit' && (
        <ConfirmInline
          text="Submit this request? After submitting you cannot edit it."
          yesLabel="Yes, submit"
          disabled={running}
          onNo={() => setConfirming(null)}
          onYes={() => runAction(() => submitRequestApi(id))}
        />
      )}
      {confirming === 'discard' && (
        <ConfirmInline
          text="Discard this draft? It will be hidden everywhere."
          yesLabel="Yes, discard"
          disabled={running}
          onNo={() => setConfirming(null)}
          onYes={() =>
            runAction(
              () => discardRequestApi(id),
              () => navigate('/requests', { replace: true, state: { message: 'Draft discarded.' } })
            )
          }
        />
      )}
      {confirming === 'cancel' && (
        <ConfirmInline
          text="Cancel this request? This cannot be undone."
          yesLabel="Yes, cancel"
          disabled={running}
          onNo={() => setConfirming(null)}
          onYes={() => runAction(() => cancelRequestApi(id))}
        />
      )}
      {confirming === 'approve' && (
        <ConfirmInline
          text="Approve this request?"
          yesLabel="Yes, approve"
          disabled={running}
          onNo={() => setConfirming(null)}
          onYes={() => decide('APPROVED')}
        />
      )}
      {confirming === 'reject' && (
        <ConfirmInline
          text="Reject this request with the remarks you typed?"
          yesLabel="Yes, reject"
          disabled={running}
          onNo={() => setConfirming(null)}
          onYes={() => decide('REJECTED')}
        />
      )}

      <Message type={feedback.type} text={feedback.text} errors={feedback.errors} />
    </div>
  )
}
