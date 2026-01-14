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

export async function fetchWishlist() {
  const response = await fetch(`${API_BASE_URL}/api/wishlist`, {
    method: 'GET',
    credentials: 'include',
  })
  return handleResponse(response)
}

export async function addToWishlist({ productId }) {
  const response = await fetch(`${API_BASE_URL}/api/wishlist/add`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ productId }),
    credentials: 'include',
  })
  return handleResponse(response)
}

export async function removeFromWishlist({ productId }) {
  const response = await fetch(`${API_BASE_URL}/api/wishlist/remove`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ productId }),
    credentials: 'include',
  })
  return handleResponse(response)
}

export async function clearWishlist() {
  const response = await fetch(`${API_BASE_URL}/api/wishlist/clear`, {
    method: 'DELETE',
    credentials: 'include',
  })
  return handleResponse(response)
}

