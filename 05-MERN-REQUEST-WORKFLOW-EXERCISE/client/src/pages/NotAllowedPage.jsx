import { Link } from 'react-router'

export default function NotAllowedPage() {
  return (
    <div>
      <h1>Not allowed</h1>
      <p>Your role cannot open this page.</p>
      <p>
        <Link to="/dashboard">Go to dashboard</Link>
      </p>
    </div>
  )
}
