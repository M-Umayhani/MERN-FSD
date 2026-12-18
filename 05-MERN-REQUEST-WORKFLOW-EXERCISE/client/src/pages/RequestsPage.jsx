import { useCallback, useEffect, useState } from 'react'
import { Link, useLocation, useNavigate } from 'react-router'
import { useAuth } from '../context/AuthContext'
import { getAllRequestsApi, getMyRequestsApi } from '../api/requestApi'
import { getApiError } from '../utils/apiError'
import Loading from '../components/Loading'
import Message from '../components/Message'
import StatusBadge from '../components/StatusBadge'

const USER_FILTERS = ['All', 'DRAFT', 'PENDING', 'APPROVED', 'REJECTED', 'CANCELLED']
const ADMIN_FILTERS = ['All', 'PENDING', 'APPROVED', 'REJECTED', 'CANCELLED']

export default function RequestsPage() {
  const { user } = useAuth()
  const navigate = useNavigate()
  const location = useLocation()
  const isAdmin = user.role === 'ADMIN'
  const [requests, setRequests] = useState([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')
  const [filter, setFilter] = useState('All')
  const notice = location.state?.message

  const load = useCallback(async () => {
    try {
      const res = await (isAdmin ? getAllRequestsApi() : getMyRequestsApi())
      setRequests(res.data.data)
      setError('')
    } catch (err) {
      const info = getApiError(err)
      if (info.status !== 401) setError(info.message)
    } finally {
      setLoading(false)
    }
  }, [isAdmin])

  useEffect(() => {
    load()
  }, [load])

  const shown = filter === 'All' ? requests : requests.filter((r) => r.status === filter)

  return (
    <div>
      <h1>{isAdmin ? 'All requests' : 'My requests'}</h1>
      <p>
        <Link to="/dashboard">Dashboard</Link>
      </p>
      <Message type="success" text={notice} />

      {!isAdmin && (
        <button onClick={() => navigate('/requests/new')}>New request</button>
      )}

      <label>
        Status
        <select value={filter} onChange={(e) => setFilter(e.target.value)}>
          {(isAdmin ? ADMIN_FILTERS : USER_FILTERS).map((f) => (
            <option key={f} value={f}>
              {f}
            </option>
          ))}
        </select>
      </label>

      {loading && <Loading />}
      <Message type="error" text={error} />

      {!loading && !error && shown.length === 0 && <p>No requests yet.</p>}

      {shown.length > 0 && (
        <table>
          <thead>
            <tr>
              {isAdmin && <th>Requester</th>}
              <th>Loan type</th>
              <th>Amount</th>
              <th>Tenure</th>
              <th>Status</th>
              <th>Created</th>
            </tr>
          </thead>
          <tbody>
            {shown.map((r) => (
              <tr className="row" key={r._id} onClick={() => navigate(`/requests/${r._id}`)}>
                {isAdmin && (
                  <td>
                    {r.user?.name}
                    <br />
                    {r.user?.email}
                  </td>
                )}
                <td>
                  <Link to={`/requests/${r._id}`}>{r.loanType}</Link>
                </td>
                <td>{Number(r.amount).toLocaleString('en-IN')}</td>
                <td>{r.tenureMonths} months</td>
                <td>
                  <StatusBadge status={r.status} />
                </td>
                <td>{new Date(r.createdAt).toLocaleDateString()}</td>
              </tr>
            ))}
          </tbody>
        </table>
      )}
    </div>
  )
}
