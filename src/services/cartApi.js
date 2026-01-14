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

export async function fetchCart() {
  const response = await fetch(`${API_BASE_URL}/api/cart`, {
    credentials: 'include',
  })
  return handleResponse(response)
}

export async function addToCart({ productId, quantity = 1 }) {
  const response = await fetch(`${API_BASE_URL}/api/cart/add`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ productId, quantity }),
    credentials: 'include',
  })
  return handleResponse(response)
}

export async function updateCartItem({ productId, quantity }) {
  const response = await fetch(`${API_BASE_URL}/api/cart/update`, {
    method: 'PUT',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ productId, quantity }),
    credentials: 'include',
  })
  return handleResponse(response)
}

export async function removeCartItem(productId) {
  const response = await fetch(`${API_BASE_URL}/api/cart/${productId}`, {
    method: 'DELETE',
    credentials: 'include',
  })
  return handleResponse(response)
}

export async function replaceCart(items) {
  const response = await fetch(`${API_BASE_URL}/api/cart`, {
    method: 'PUT',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ items }),
    credentials: 'include',
  })
  return handleResponse(response)
}
