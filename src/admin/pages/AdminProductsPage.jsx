import { useEffect, useMemo, useState } from 'react'
import toast from 'react-hot-toast'
import {
  createProduct,
  deleteProduct,
  listProductsAdmin,
  updateProduct,
} from '../../services/adminProductApi.js'

const CATEGORIES = [
  'all',
  'anime',
  'marvel',
  'cartoons',
  'gods',
  'mythology',
  'accessories',
]

function ProductModal({ open, initialProduct, onClose, onSave, saving }) {
  const [form, setForm] = useState(initialProduct || {})

  useEffect(() => {
    setForm(initialProduct || {})
  }, [initialProduct])

  if (!open) return null

  const handleChange = (event) => {
    const { name, value, type, checked } = event.target
    setForm((prev) => ({
      ...prev,
      [name]: type === 'checkbox' ? checked : value,
    }))
  }

  const handleSubmit = (event) => {
    event.preventDefault()
    onSave(form)
  }

  const tagsString = Array.isArray(form.tags) ? form.tags.join(', ') : form.tags || ''

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/60">
      <div className="w-full max-w-xl rounded-2xl border border-slate-800 bg-slate-950 p-5 text-sm shadow-2xl">
        <div className="mb-3 flex items-center justify-between">
          <h2 className="text-sm font-semibold text-slate-50">
            {form._id ? 'Edit product' : 'Add product'}
          </h2>
          <button
            type="button"
            onClick={onClose}
            className="text-xs text-slate-400 hover:text-rose-300"
          >
            Close
          </button>
        </div>
        <form onSubmit={handleSubmit} className="grid gap-3 sm:grid-cols-2">
          <label className="space-y-1 text-xs">
            <span className="text-slate-300">Name</span>
            <input
              name="name"
              value={form.name || ''}
              onChange={handleChange}
              className="w-full rounded-lg border border-slate-700 bg-slate-900 px-2 py-1.5 text-xs text-slate-100 outline-none focus:border-rose-500"
              required
            />
          </label>
          <label className="space-y-1 text-xs">
            <span className="text-slate-300">Price (USD)</span>
            <input
              name="price"
              type="number"
              min="0"
              step="0.01"
              value={form.price ?? ''}
              onChange={handleChange}
              className="w-full rounded-lg border border-slate-700 bg-slate-900 px-2 py-1.5 text-xs text-slate-100 outline-none focus:border-rose-500"
              required
            />
          </label>
          <label className="space-y-1 text-xs">
            <span className="text-slate-300">Category</span>
            <select
              name="category"
              value={form.category || 'anime'}
              onChange={handleChange}
              className="w-full rounded-lg border border-slate-700 bg-slate-900 px-2 py-1.5 text-xs text-slate-100 outline-none focus:border-rose-500"
              required
            >
              {CATEGORIES.filter((category) => category !== 'all').map((category) => (
                <option key={category} value={category}>
                  {category}
                </option>
              ))}
            </select>
          </label>
          <label className="space-y-1 text-xs">
            <span className="text-slate-300">Subcategory</span>
            <input
              name="subcategory"
              value={form.subcategory || ''}
              onChange={handleChange}
              className="w-full rounded-lg border border-slate-700 bg-slate-900 px-2 py-1.5 text-xs text-slate-100 outline-none focus:border-rose-500"
            />
          </label>
          <label className="col-span-2 space-y-1 text-xs">
            <span className="text-slate-300">Description</span>
            <textarea
              name="description"
              rows={3}
              value={form.description || ''}
              onChange={handleChange}
              className="w-full rounded-lg border border-slate-700 bg-slate-900 px-2 py-1.5 text-xs text-slate-100 outline-none focus:border-rose-500"
            />
          </label>
          <label className="space-y-1 text-xs">
            <span className="text-slate-300">Image URL</span>
            <input
              name="imageUrl"
              value={form.imageUrl || ''}
              onChange={handleChange}
              className="w-full rounded-lg border border-slate-700 bg-slate-900 px-2 py-1.5 text-xs text-slate-100 outline-none focus:border-rose-500"
            />
          </label>
          <label className="space-y-1 text-xs">
            <span className="text-slate-300">Tags (comma separated)</span>
            <input
              name="tags"
              value={tagsString}
              onChange={(event) =>
                setForm((prev) => ({
                  ...prev,
                  tags: event.target.value,
                }))
              }
              className="w-full rounded-lg border border-slate-700 bg-slate-900 px-2 py-1.5 text-xs text-slate-100 outline-none focus:border-rose-500"
            />
          </label>
          <div className="col-span-2 flex items-center justify-between gap-3 pt-2 text-xs">
            <label className="inline-flex items-center gap-2">
              <input
                type="checkbox"
                name="featured"
                checked={Boolean(form.featured)}
                onChange={handleChange}
                className="h-3.5 w-3.5 rounded border-slate-600 bg-slate-900 text-rose-500"
              />
              <span className="text-slate-300">Featured</span>
            </label>
            <label className="inline-flex items-center gap-2">
              <input
                type="checkbox"
                name="inStock"
                checked={form.inStock !== false}
                onChange={handleChange}
                className="h-3.5 w-3.5 rounded border-slate-600 bg-slate-900 text-emerald-500"
              />
              <span className="text-slate-300">In stock</span>
            </label>
            <button
              type="submit"
              disabled={saving}
              className="ml-auto rounded-full bg-gradient-to-r from-rose-500 via-fuchsia-500 to-sky-400 px-4 py-1.5 text-xs font-semibold text-white shadow-soft-xl hover:brightness-110 disabled:opacity-60"
            >
              {saving ? 'Saving...' : form._id ? 'Save changes' : 'Create product'}
            </button>
          </div>
        </form>
      </div>
    </div>
  )
}

function AdminProductsPage() {
  const [filters, setFilters] = useState({
    q: '',
    category: 'all',
    inStock: 'all',
    featured: 'all',
    page: 1,
  })
  const [products, setProducts] = useState([])
  const [total, setTotal] = useState(0)
  const [pageInfo, setPageInfo] = useState({ page: 1, limit: 20 })
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState('')
  const [modalOpen, setModalOpen] = useState(false)
  const [editingProduct, setEditingProduct] = useState(null)
  const [saving, setSaving] = useState(false)

  const totalPages = useMemo(() => {
    if (!pageInfo.limit) return 1
    return Math.max(1, Math.ceil(total / pageInfo.limit))
  }, [total, pageInfo.limit])

  useEffect(() => {
    let isMounted = true

    async function load() {
      try {
        setLoading(true)
        setError('')

        const response = await listProductsAdmin({
          page: filters.page,
          limit: 20,
          q: filters.q || undefined,
          category: filters.category !== 'all' ? filters.category : undefined,
          featured:
            filters.featured === 'all'
              ? undefined
              : filters.featured === 'true',
          inStock:
            filters.inStock === 'all'
              ? undefined
              : filters.inStock === 'true',
        })

        if (!isMounted) return

        setProducts(response.products || [])
        setTotal(response.total || 0)
        setPageInfo({ page: response.page || filters.page, limit: response.limit || 20 })
      } catch (err) {
        if (isMounted) setError(err.message || 'Failed to load products')
      } finally {
        if (isMounted) setLoading(false)
      }
    }

    load()

    return () => {
      isMounted = false
    }
  }, [filters.page, filters.q, filters.category, filters.inStock, filters.featured])

  const openCreateModal = () => {
    setEditingProduct({
      name: '',
      price: 0,
      category: 'anime',
      subcategory: '',
      description: '',
      imageUrl: '',
      tags: [],
      featured: false,
      inStock: true,
    })
    setModalOpen(true)
  }

  const openEditModal = (product) => {
    setEditingProduct(product)
    setModalOpen(true)
  }

  const closeModal = () => {
    setModalOpen(false)
    setEditingProduct(null)
  }

  const handleSave = async (form) => {
    try {
      setSaving(true)
      const payload = {
        ...form,
        price: Number(form.price),
      }

      if (typeof form.tags === 'string') {
        payload.tags = form.tags
          .split(',')
          .map((tag) => tag.trim())
          .filter(Boolean)
      }

      if (editingProduct && editingProduct._id) {
        await updateProduct(editingProduct._id, payload)
        toast.success('Product updated')
      } else {
        await createProduct(payload)
        toast.success('Product created')
      }

      closeModal()
      setFilters((prev) => ({ ...prev }))
    } catch (err) {
      toast.error(err.message || 'Failed to save product')
    } finally {
      setSaving(false)
    }
  }

  const handleDelete = async (product) => {
    if (!window.confirm(`Delete product "${product.name}"?`)) return
    try {
      await deleteProduct(product._id)
      toast.success('Product deleted')
      setFilters((prev) => ({ ...prev }))
    } catch (err) {
      toast.error(err.message || 'Failed to delete product')
    }
  }

  return (
    <div className="space-y-4">
      <section className="flex flex-wrap items-center gap-3 rounded-2xl border border-slate-800 bg-slate-900/80 p-3 text-xs">
        <input
          placeholder="Search products..."
          value={filters.q}
          onChange={(event) =>
            setFilters((prev) => ({ ...prev, q: event.target.value, page: 1 }))
          }
          className="w-full flex-1 rounded-full border border-slate-700 bg-slate-950 px-3 py-1.5 text-xs text-slate-100 outline-none focus:border-rose-500 sm:max-w-xs"
        />
        <select
          value={filters.category}
          onChange={(event) =>
            setFilters((prev) => ({ ...prev, category: event.target.value, page: 1 }))
          }
          className="rounded-full border border-slate-700 bg-slate-950 px-3 py-1.5 text-xs text-slate-100 outline-none focus:border-rose-500"
        >
          {CATEGORIES.map((category) => (
            <option key={category} value={category}>
              {category === 'all' ? 'All categories' : category}
            </option>
          ))}
        </select>
        <select
          value={filters.inStock}
          onChange={(event) =>
            setFilters((prev) => ({ ...prev, inStock: event.target.value, page: 1 }))
          }
          className="rounded-full border border-slate-700 bg-slate-950 px-3 py-1.5 text-xs text-slate-100 outline-none focus:border-rose-500"
        >
          <option value="all">Stock: All</option>
          <option value="true">In stock</option>
          <option value="false">Out of stock</option>
        </select>
        <select
          value={filters.featured}
          onChange={(event) =>
            setFilters((prev) => ({ ...prev, featured: event.target.value, page: 1 }))
          }
          className="rounded-full border border-slate-700 bg-slate-950 px-3 py-1.5 text-xs text-slate-100 outline-none focus:border-rose-500"
        >
          <option value="all">Featured: All</option>
          <option value="true">Featured only</option>
          <option value="false">Non-featured</option>
        </select>
        <button
          type="button"
          onClick={openCreateModal}
          className="ml-auto rounded-full bg-gradient-to-r from-rose-500 via-fuchsia-500 to-sky-400 px-4 py-1.5 text-xs font-semibold text-white shadow-soft-xl hover:brightness-110"
        >
          Add product
        </button>
      </section>

      <section className="overflow-hidden rounded-2xl border border-slate-800 bg-slate-950/80">
        <div className="overflow-x-auto">
          <table className="min-w-full text-left text-xs">
            <thead className="border-b border-slate-800 bg-slate-900/80 text-[11px] uppercase tracking-[0.16em] text-slate-400">
              <tr>
                <th className="px-3 py-2">Name</th>
                <th className="px-3 py-2">Category</th>
                <th className="px-3 py-2">Price</th>
                <th className="px-3 py-2">Featured</th>
                <th className="px-3 py-2">Stock</th>
                <th className="px-3 py-2">Created</th>
                <th className="px-3 py-2 text-right">Actions</th>
              </tr>
            </thead>
            <tbody>
              {loading && (
                <tr>
                  <td colSpan={7} className="px-3 py-6 text-center text-xs text-slate-400">
                    Loading products...
                  </td>
                </tr>
              )}
              {!loading && error && (
                <tr>
                  <td colSpan={7} className="px-3 py-4 text-center text-xs text-rose-200">
                    {error}
                  </td>
                </tr>
              )}
              {!loading && !error && products.length === 0 && (
                <tr>
                  <td colSpan={7} className="px-3 py-4 text-center text-xs text-slate-400">
                    No products found.
                  </td>
                </tr>
              )}
              {!loading && !error &&
                products.map((product) => (
                  <tr key={product._id} className="border-t border-slate-800/80 hover:bg-slate-900/60">
                    <td className="max-w-xs px-3 py-2 text-xs text-slate-100">
                      <div className="truncate font-medium">{product.name}</div>
                      {product.subcategory && (
                        <div className="truncate text-[10px] text-slate-400">{product.subcategory}</div>
                      )}
                    </td>
                    <td className="px-3 py-2 text-xs text-slate-300">{product.category}</td>
                    <td className="px-3 py-2 text-xs text-slate-100">
                      ${product.price?.toFixed ? product.price.toFixed(2) : product.price}
                    </td>
                    <td className="px-3 py-2 text-xs">
                      {product.featured ? (
                        <span className="rounded-full bg-amber-500/20 px-2 py-0.5 text-[11px] text-amber-200">
                          Featured
                        </span>
                      ) : (
                        <span className="rounded-full bg-slate-700/60 px-2 py-0.5 text-[11px] text-slate-200">
                          Standard
                        </span>
                      )}
                    </td>
                    <td className="px-3 py-2 text-xs">
                      {product.inStock ? (
                        <span className="rounded-full bg-emerald-500/20 px-2 py-0.5 text-[11px] text-emerald-200">
                          In stock
                        </span>
                      ) : (
                        <span className="rounded-full bg-rose-500/20 px-2 py-0.5 text-[11px] text-rose-100">
                          Out of stock
                        </span>
                      )}
                    </td>
                    <td className="px-3 py-2 text-xs text-slate-400">
                      {product.createdAt
                        ? new Date(product.createdAt).toLocaleDateString()
                        : '-'}
                    </td>
                    <td className="px-3 py-2 text-right text-xs">
                      <button
                        type="button"
                        onClick={() => openEditModal(product)}
                        className="mr-2 rounded-full border border-slate-600 px-3 py-1 text-[11px] text-slate-100 hover:border-sky-400 hover:text-sky-200"
                      >
                        Edit
                      </button>
                      <button
                        type="button"
                        onClick={() => handleDelete(product)}
                        className="rounded-full border border-rose-500/70 px-3 py-1 text-[11px] text-rose-200 hover:bg-rose-500/10"
                      >
                        Delete
                      </button>
                    </td>
                  </tr>
                ))}
            </tbody>
          </table>
        </div>
        <div className="flex items-center justify-between border-t border-slate-800 px-3 py-2 text-[11px] text-slate-400">
          <span>
            Page {pageInfo.page} of {totalPages} • {total} products
          </span>
          <div className="flex items-center gap-2">
            <button
              type="button"
              disabled={pageInfo.page <= 1}
              onClick={() =>
                setFilters((prev) => ({ ...prev, page: Math.max(1, prev.page - 1) }))
              }
              className="rounded-full border border-slate-700 px-3 py-1 text-[11px] disabled:opacity-40"
            >
              Previous
            </button>
            <button
              type="button"
              disabled={pageInfo.page >= totalPages}
              onClick={() =>
                setFilters((prev) => ({ ...prev, page: Math.min(totalPages, prev.page + 1) }))
              }
              className="rounded-full border border-slate-700 px-3 py-1 text-[11px] disabled:opacity-40"
            >
              Next
            </button>
          </div>
        </div>
      </section>

      <ProductModal
        open={modalOpen}
        initialProduct={editingProduct}
        onClose={closeModal}
        onSave={handleSave}
        saving={saving}
      />
    </div>
  )
}

export default AdminProductsPage
