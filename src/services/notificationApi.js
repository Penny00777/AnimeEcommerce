const API_BASE_URL = import.meta.env.VITE_API_BASE_URL || 'http://localhost:5000'

async function handleResponse(response) {
  const data = await response.json().catch(() => null)
  if (!response.ok) {
    const message = data?.message || 'Request failed'
    const error = new Error(message)
    error.status = response.status
    throw error
  }
  return data
}

export async function fetchNotifications() {
  const response = await fetch(`${API_BASE_URL}/api/notifications`, {
    method: 'GET',
    credentials: 'include',
  })
  return handleResponse(response)
}

export async function markNotificationRead(id) {
  const response = await fetch(`${API_BASE_URL}/api/notifications/${id}/read`, {
    method: 'POST',
    credentials: 'include',
  })
  return handleResponse(response)
}

export async function markAllNotificationsRead() {
  const response = await fetch(`${API_BASE_URL}/api/notifications/read-all`, {
    method: 'POST',
    credentials: 'include',
  })
  return handleResponse(response)
}

