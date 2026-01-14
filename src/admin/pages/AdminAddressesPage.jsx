import { useEffect, useState } from 'react'
import toast from 'react-hot-toast'
import {
  deleteAddressAdmin,
  listAllAddresses,
  updateAddressAdmin,
} from '../../services/adminAddressApi.js'

function AddressModal({ open, address, onClose, onSave, saving }) {
  const [form, setForm] = useState(address || {})

  useEffect(() => {
    setForm(address || {})
  }, [address])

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

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/60">
      <div className="w-full max-w-lg rounded-2xl border border-slate-800 bg-slate-950 p-5 text-sm shadow-2xl">
        <div className="mb-3 flex items-center justify-between">
          <h2 className="text-sm font-semibold text-slate-50">Edit address</h2>
          <button
            type="button"
            onClick={onClose}
            className="text-xs text-slate-400 hover:text-rose-300"
          >
            Close
          </button>
        </div>
        <form onSubmit={handleSubmit} className="grid gap-3 text-xs sm:grid-cols-2">
          <label className="space-y-1">
            <span className="text-slate-300">Full name</span>
            <input
              name="fullName"
              value={form.fullName || ''}
              onChange={handleChange}
              className="w-full rounded-lg border border-slate-700 bg-slate-900 px-2 py-1.5 text-xs text-slate-100 outline-none focus:border-rose-500"
            />
          </label>
          <label className="space-y-1">
            <span className="text-slate-300">Phone</span>
            <input
              name="phone"
              value={form.phone || ''}
              onChange={handleChange}
              className="w-full rounded-lg border border-slate-700 bg-slate-900 px-2 py-1.5 text-xs text-slate-100 outline-none focus:border-rose-500"
            />
          </label>
          <label className="col-span-2 space-y-1">
            <span className="text-slate-300">Address line 1</span>
            <input
              name="line1"
              value={form.line1 || ''}
              onChange={handleChange}
              className="w-full rounded-lg border border-slate-700 bg-slate-900 px-2 py-1.5 text-xs text-slate-100 outline-none focus:border-rose-500"
            />
          </label>
          <label className="space-y-1">
            <span className="text-slate-300">Address line 2</span>
            <input
              name="line2"
              value={form.line2 || ''}
              onChange={handleChange}
              className="w-full rounded-lg border border-slate-700 bg-slate-900 px-2 py-1.5 text-xs text-slate-100 outline-none focus:border-rose-500"
            />
          </label>
          <label className="space-y-1">
            <span className="text-slate-300">City</span>
            <input
              name="city"
              value={form.city || ''}
              onChange={handleChange}
              className="w-full rounded-lg border border-slate-700 bg-slate-900 px-2 py-1.5 text-xs text-slate-100 outline-none focus:border-rose-500"
            />
          </label>
          <label className="space-y-1">
            <span className="text-slate-300">State</span>
            <input
              name="state"
              value={form.state || ''}
              onChange={handleChange}
              className="w-full rounded-lg border border-slate-700 bg-slate-900 px-2 py-1.5 text-xs text-slate-100 outline-none focus:border-rose-500"
            />
          </label>
          <label className="space-y-1">
            <span className="text-slate-300">Postal code</span>
            <input
              name="postalCode"
              value={form.postalCode || ''}
              onChange={handleChange}
              className="w-full rounded-lg border border-slate-700 bg-slate-900 px-2 py-1.5 text-xs text-slate-100 outline-none focus:border-rose-500"
            />
          </label>
          <label className="space-y-1">
            <span className="text-slate-300">Country</span>
            <input
              name="country"
              value={form.country || ''}
              onChange={handleChange}
              className="w-full rounded-lg border border-slate-700 bg-slate-900 px-2 py-1.5 text-xs text-slate-100 outline-none focus:border-rose-500"
            />
          </label>
          <div className="col-span-2 flex items-center justify-between gap-3 pt-2 text-xs">
            <label className="inline-flex items-center gap-2">
              <input
                type="checkbox"
                name="isDefault"
                checked={Boolean(form.isDefault)}
                onChange={handleChange}
                className="h-3.5 w-3.5 rounded border-slate-600 bg-slate-900 text-emerald-500"
              />
              <span className="text-slate-300">Default for user</span>
            </label>
            <button
              type="submit"
              disabled={saving}
              className="ml-auto rounded-full bg-gradient-to-r from-rose-500 via-fuchsia-500 to-sky-400 px-4 py-1.5 text-xs font-semibold text-white shadow-soft-xl hover:brightness-110 disabled:opacity-60"
            >
              {saving ? 'Saving...' : 'Save changes'}
            </button>
          </div>
        </form>
      </div>
    </div>
  )
}

function AdminAddressesPage() {
  const [addresses, setAddresses] = useState([])
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState('')
  const [query, setQuery] = useState('')
  const [modalOpen, setModalOpen] = useState(false)
  const [selectedAddress, setSelectedAddress] = useState(null)
  const [saving, setSaving] = useState(false)

  useEffect(() => {
    let isMounted = true

    async function load() {
      try {
        setLoading(true)
        setError('')
        const data = await listAllAddresses()
        if (!isMounted) return
        setAddresses(data.addresses || [])
      } catch (err) {
        if (isMounted) setError(err.message || 'Failed to load addresses')
      } finally {
        if (isMounted) setLoading(false)
      }
    }

    load()

    return () => {
      isMounted = false
    }
  }, [])

  const filteredAddresses = addresses.filter((address) => {
    if (!query) return true
    const q = query.toLowerCase()
    return (
      address.fullName?.toLowerCase().includes(q) ||
      address.city?.toLowerCase().includes(q) ||
      address.state?.toLowerCase().includes(q) ||
      address.user?.email?.toLowerCase().includes(q)
    )
  })

  const openEdit = (address) => {
    setSelectedAddress(address)
    setModalOpen(true)
  }

  const closeModal = () => {
    setModalOpen(false)
    setSelectedAddress(null)
  }

  const handleSave = async (form) => {
    try {
      setSaving(true)
      await updateAddressAdmin(form._id, form)
      toast.success('Address updated')
      setAddresses((prev) =>
        prev.map((address) => (address._id === form._id ? { ...address, ...form } : address)),
      )
      closeModal()
    } catch (err) {
      toast.error(err.message || 'Failed to update address')
    } finally {
      setSaving(false)
    }
  }

  const handleDelete = async (address) => {
    if (
      !window.confirm(
        `Delete address for ${address.fullName || address.user?.email || 'user'}?`,
      )
    )
      return
    try {
      await deleteAddressAdmin(address._id)
      toast.success('Address deleted')
      setAddresses((prev) => prev.filter((item) => item._id !== address._id))
    } catch (err) {
      toast.error(err.message || 'Failed to delete address')
    }
  }

  return (
    <div className="space-y-4">
      <section className="flex flex-wrap items-center gap-3 rounded-2xl border border-slate-800 bg-slate-900/80 p-3 text-xs">
        <input
          placeholder="Search addresses or users..."
          value={query}
          onChange={(event) => setQuery(event.target.value)}
          className="w-full flex-1 rounded-full border border-slate-700 bg-slate-950 px-3 py-1.5 text-xs text-slate-100 outline-none focus:border-rose-500 sm:max-w-xs"
        />
        <span className="text-[11px] text-slate-400">{filteredAddresses.length} addresses</span>
      </section>

      <section className="overflow-hidden rounded-2xl border border-slate-800 bg-slate-950/80">
        <div className="overflow-x-auto">
          <table className="min-w-full text-left text-xs">
            <thead className="border-b border-slate-800 bg-slate-900/80 text-[11px] uppercase tracking-[0.16em] text-slate-400">
              <tr>
                <th className="px-3 py-2">User</th>
                <th className="px-3 py-2">Recipient</th>
                <th className="px-3 py-2">Address</th>
                <th className="px-3 py-2">City / State</th>
                <th className="px-3 py-2">Default</th>
                <th className="px-3 py-2 text-right">Actions</th>
              </tr>
            </thead>
            <tbody>
              {loading && (
                <tr>
                  <td colSpan={6} className="px-3 py-6 text-center text-xs text-slate-400">
                    Loading addresses...
                  </td>
                </tr>
              )}
              {!loading && error && (
                <tr>
                  <td colSpan={6} className="px-3 py-4 text-center text-xs text-rose-200">
                    {error}
                  </td>
                </tr>
              )}
              {!loading && !error && filteredAddresses.length === 0 && (
                <tr>
                  <td colSpan={6} className="px-3 py-4 text-center text-xs text-slate-400">
                    No addresses found.
                  </td>
                </tr>
              )}
              {!loading && !error &&
                filteredAddresses.map((address) => (
                  <tr
                    key={address._id}
                    className="border-t border-slate-800/80 hover:bg-slate-900/60"
                  >
                    <td className="px-3 py-2 text-xs text-slate-200">
                      <div>{address.user?.name || 'Unknown'}</div>
                      <div className="text-[10px] text-slate-400">{address.user?.email}</div>
                    </td>
                    <td className="px-3 py-2 text-xs text-slate-200">
                      <div>{address.fullName}</div>
                      <div className="text-[10px] text-slate-400">{address.phone}</div>
                    </td>
                    <td className="px-3 py-2 text-xs text-slate-200">
                      <div>{address.line1}</div>
                      {address.line2 && (
                        <div className="text-[10px] text-slate-400">{address.line2}</div>
                      )}
                    </td>
                    <td className="px-3 py-2 text-xs text-slate-200">
                      <div>{address.city}</div>
                      <div className="text-[10px] text-slate-400">
                        {address.state} {address.postalCode}
                      </div>
                    </td>
                    <td className="px-3 py-2 text-xs">
                      {address.isDefault ? (
                        <span className="rounded-full bg-emerald-500/20 px-2 py-0.5 text-[11px] text-emerald-200">
                          Default
                        </span>
                      ) : (
                        <span className="rounded-full bg-slate-700/60 px-2 py-0.5 text-[11px] text-slate-200">
                          Secondary
                        </span>
                      )}
                    </td>
                    <td className="px-3 py-2 text-right text-xs">
                      <button
                        type="button"
                        onClick={() => openEdit(address)}
                        className="mr-2 rounded-full border border-slate-600 px-3 py-1 text-[11px] text-slate-100 hover:border-sky-400 hover:text-sky-200"
                      >
                        Edit
                      </button>
                      <button
                        type="button"
                        onClick={() => handleDelete(address)}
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
      </section>

      <AddressModal
        open={modalOpen}
        address={selectedAddress}
        onClose={closeModal}
        onSave={handleSave}
        saving={saving}
      />
    </div>
  )
}

export default AdminAddressesPage
