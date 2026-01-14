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

export async function fetchProducts({ category, subcategory, q, featured, limit } = {}) {
  const params = new URLSearchParams()

  if (category && category !== 'all') params.set('category', category)
  if (subcategory) params.set('subcategory', subcategory)
  if (q) params.set('q', q)
  if (featured) params.set('featured', 'true')
  if (limit) params.set('limit', String(limit))

  const response = await fetch(`${API_BASE_URL}/api/products?${params.toString()}`, {
    credentials: 'include',
  })

  return handleResponse(response)
}

export async function fetchProductById(id) {
  const response = await fetch(`${API_BASE_URL}/api/products/${id}`, {
    credentials: 'include',
  })
  return handleResponse(response)
}

export async function searchProductsLive(q) {
	const params = new URLSearchParams()
	if (q) params.set('q', q)

	const response = await fetch(
		`${API_BASE_URL}/api/products/search?${params.toString()}`,
		{
			credentials: 'include',
		},
	)

	return handleResponse(response)
}

export async function rateProduct(id, value) {
	const response = await fetch(`${API_BASE_URL}/api/products/${id}/rate`, {
		method: 'POST',
		headers: { 'Content-Type': 'application/json' },
		body: JSON.stringify({ value }),
		credentials: 'include',
	})
	return handleResponse(response)
}
