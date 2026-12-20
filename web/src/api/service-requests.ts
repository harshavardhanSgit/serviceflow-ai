// The waiter's trip to the kitchen: every call to the service-requests API lives here.
// Screens import these functions and never build URLs themselves.

// The 5 statuses, copied from the enum in api/prisma/schema.prisma.
export type ServiceRequestStatus =
  | 'PENDING'
  | 'IN_PROGRESS'
  | 'ON_HOLD'
  | 'COMPLETED'
  | 'CANCELLED'

// One service request, as the API sends it (only the fields our screen uses).
export type ServiceRequest = {
  id: string
  description: string
  status: ServiceRequestStatus
  createdAt: string // JSON has no date type, so dates arrive as text: "2026-12-18T06:44:08.000Z"
  customer: {
    name: string
    phone: string
    email: string | null
  }
}

// What GET /service-requests returns: one page of jobs plus the total count.
export type ServiceRequestPage = {
  data: ServiceRequest[]
  page: number
  limit: number
  total: number
}

// The kitchen's address, read from web/.env.
const API_URL = import.meta.env.VITE_API_URL

export async function getServiceRequests(): Promise<ServiceRequestPage> {
  const response = await fetch(`${API_URL}/service-requests`)

  // fetch only throws when it cannot reach the server at all.
  // A 400 or 500 answer still arrives "successfully", so we must check it ourselves.
  if (!response.ok) {
    throw new Error(`Could not load service requests (HTTP ${response.status})`)
  }

  // Turn the JSON text from the server into a JavaScript object.
  return response.json()
}
