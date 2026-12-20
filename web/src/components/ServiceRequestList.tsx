import { useEffect, useState } from 'react'
import { getServiceRequests, type ServiceRequestPage } from '../api/service-requests'

// The service requests screen. It shows one of 4 things: Loading, Error, Empty or the list.
export function ServiceRequestList() {
  // 3 scoreboards. When one changes, React draws the screen again.
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)
  const [result, setResult] = useState<ServiceRequestPage | null>(null)

  // Runs right after the first draw. [] = only once, not after every redraw.
  useEffect(() => {
    getServiceRequests()
      .then((data) => setResult(data))
      .catch((err) => setError(err.message))
      .finally(() => setLoading(false))
  }, [])

  // Pick ONE screen. The first "return" that matches wins; the rest is skipped.
  if (loading) {
    return <p>Loading service requests...</p>
  }

  if (error) {
    return <p>Error: {error}</p>
  }

  // "!result" is only a safety check for TypeScript: by now we always have a result.
  if (!result || result.total === 0) {
    return <p>No service requests yet.</p>
  }

  return (
    <table>
      <thead>
        <tr>
          <th>Customer</th>
          <th>Phone</th>
          <th>Problem</th>
          <th>Status</th>
          <th>Created</th>
        </tr>
      </thead>
      <tbody>
        {result.data.map((request) => (
          // key: a unique name tag for each row, so React can tell the rows apart.
          <tr key={request.id}>
            <td>{request.customer.name}</td>
            <td>{request.customer.phone}</td>
            <td>{request.description}</td>
            <td>{request.status}</td>
            <td>{new Date(request.createdAt).toLocaleString()}</td>
          </tr>
        ))}
      </tbody>
    </table>
  )
}
