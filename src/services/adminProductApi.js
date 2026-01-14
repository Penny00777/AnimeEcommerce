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

export async function listProductsAdmin({
  page,
  limit,
  q,
  category,
  subcategory,
  featured,
  inStock,
} = {}) {
  const params = new URLSearchParams()

  if (page) params.set('page', String(page))
  if (limit) params.set('limit', String(limit))
  if (q) params.set('q', q)
  if (category && category !== 'all') params.set('category', category)
  if (subcategory) params.set('subcategory', subcategory)
  if (featured !== undefined) params.set('featured', featured ? 'true' : 'false')
  if (inStock !== undefined) params.set('inStock', inStock ? 'true' : 'false')

  const response = await fetch(`${API_BASE_URL}/api/products?${params.toString()}`, {
    credentials: 'include',
  })

  return handleResponse(response)
}

export async function createProduct(payload) {
  const response = await fetch(`${API_BASE_URL}/api/products`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(payload),
    credentials: 'include',
  })
  return handleResponse(response)
}

export async function updateProduct(id, payload) {
  const response = await fetch(`${API_BASE_URL}/api/products/${id}`, {
    method: 'PUT',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(payload),
    credentials: 'include',
  })
  return handleResponse(response)
}

export async function deleteProduct(id) {
  const response = await fetch(`${API_BASE_URL}/api/products/${id}`, {
    method: 'DELETE',
    credentials: 'include',
  })
  return handleResponse(response)
}
