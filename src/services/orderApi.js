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

export async function createOrder(payload) {
  const response = await fetch(`${API_BASE_URL}/api/orders`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(payload),
    credentials: 'include',
  })
  return handleResponse(response)
}

export async function getMyOrders() {
  const response = await fetch(`${API_BASE_URL}/api/orders/mine`, {
    method: 'GET',
    credentials: 'include',
  })
  return handleResponse(response)
}

export async function getOrderById(id) {
  const response = await fetch(`${API_BASE_URL}/api/orders/${id}`, {
    method: 'GET',
    credentials: 'include',
  })
  return handleResponse(response)
}

export async function payForOrder(id, payload = {}) {
  const response = await fetch(`${API_BASE_URL}/api/orders/${id}/pay`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(payload),
    credentials: 'include',
  })
  return handleResponse(response)
}

export async function requestCancelOrder(id, payload = {}) {
  const response = await fetch(`${API_BASE_URL}/api/orders/${id}/cancel`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(payload),
    credentials: 'include',
  })
  return handleResponse(response)
}

export async function markOrderReceived(id) {
  const response = await fetch(`${API_BASE_URL}/api/orders/${id}/received`, {
    method: 'POST',
    credentials: 'include',
  })
  return handleResponse(response)
}

export async function requestReturn(id, payload) {
  const response = await fetch(`${API_BASE_URL}/api/orders/${id}/return`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(payload),
    credentials: 'include',
  })
  return handleResponse(response)
}

export async function addOrderItemReview(orderId, itemId, payload) {
  const response = await fetch(`${API_BASE_URL}/api/orders/${orderId}/items/${itemId}/review`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(payload),
    credentials: 'include',
  })
  return handleResponse(response)
}

export async function verifyEsewaPayment(id, payload = {}) {
  const response = await fetch(`${API_BASE_URL}/api/orders/${id}/esewa-verify`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(payload),
    credentials: 'include',
  })
  return handleResponse(response)
}

// Admin helpers
export async function listAllOrders() {
  const response = await fetch(`${API_BASE_URL}/api/orders`, {
    method: 'GET',
    credentials: 'include',
  })
  return handleResponse(response)
}

export async function adminUpdateOrderStatus(id, payload) {
  const response = await fetch(`${API_BASE_URL}/api/orders/${id}/status`, {
    method: 'PATCH',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(payload),
    credentials: 'include',
  })
  return handleResponse(response)
}

export async function approveCancelOrderAdmin(id) {
  const response = await fetch(`${API_BASE_URL}/api/orders/${id}/approve-cancel`, {
    method: 'POST',
    credentials: 'include',
  })
  return handleResponse(response)
}

export async function approveReturnOrderAdmin(id) {
  const response = await fetch(`${API_BASE_URL}/api/orders/${id}/approve-return`, {
    method: 'POST',
    credentials: 'include',
  })
  return handleResponse(response)
}

export async function approveRefundOrderAdmin(id) {
  const response = await fetch(`${API_BASE_URL}/api/orders/${id}/approve-refund`, {
    method: 'POST',
    credentials: 'include',
  })
  return handleResponse(response)
}
