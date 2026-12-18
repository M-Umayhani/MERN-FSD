const COLOURS = {
  DRAFT: '#1976d2',
  PENDING: '#e69500',
  APPROVED: '#2e7d32',
  REJECTED: '#c62828',
  CANCELLED: '#757575',
}

export default function StatusBadge({ status }) {
  return (
    <span className="badge" style={{ background: COLOURS[status] || '#555' }}>
      {status}
    </span>
  )
}
