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

export async function listUsers() {
  const response = await fetch(`${API_BASE_URL}/api/users`, {
    method: 'GET',
    credentials: 'include',
  })
  return handleResponse(response)
}

export async function getUser(id) {
  const response = await fetch(`${API_BASE_URL}/api/users/${id}`, {
    method: 'GET',
    credentials: 'include',
  })
  return handleResponse(response)
}

export async function updateUser(id, payload) {
  const response = await fetch(`${API_BASE_URL}/api/users/${id}`, {
    method: 'PUT',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(payload),
    credentials: 'include',
  })
  return handleResponse(response)
}

export async function deleteUser(id) {
  const response = await fetch(`${API_BASE_URL}/api/users/${id}`, {
    method: 'DELETE',
    credentials: 'include',
  })
  return handleResponse(response)
}
