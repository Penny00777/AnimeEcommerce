import { useEffect, useState } from 'react'
import toast from 'react-hot-toast'
import { deleteUser, listUsers, updateUser } from '../../services/adminUserApi.js'

function UserModal({ open, user, onClose, onSave, saving }) {
  const [form, setForm] = useState(user || {})

  useEffect(() => {
    setForm(user || {})
  }, [user])

  if (!open) return null

  const handleChange = (event) => {
    const { name, value } = event.target
    setForm((prev) => ({ ...prev, [name]: value }))
  }

  const handleSubmit = (event) => {
    event.preventDefault()
    onSave(form)
  }

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/60">
      <div className="w-full max-w-md rounded-2xl border border-slate-800 bg-slate-950 p-5 text-sm shadow-2xl">
        <div className="mb-3 flex items-center justify-between">
          <h2 className="text-sm font-semibold text-slate-50">Edit user</h2>
          <button
            type="button"
            onClick={onClose}
            className="text-xs text-slate-400 hover:text-rose-300"
          >
            Close
          </button>
        </div>
        <form onSubmit={handleSubmit} className="space-y-3 text-xs">
          <label className="block space-y-1">
            <span className="text-slate-300">Name</span>
            <input
              name="name"
              value={form.name || ''}
              onChange={handleChange}
              className="w-full rounded-lg border border-slate-700 bg-slate-900 px-2 py-1.5 text-xs text-slate-100 outline-none focus:border-rose-500"
            />
          </label>
          <label className="block space-y-1">
            <span className="text-slate-300">Email</span>
            <input
              name="email"
              type="email"
              value={form.email || ''}
              onChange={handleChange}
              className="w-full rounded-lg border border-slate-700 bg-slate-900 px-2 py-1.5 text-xs text-slate-100 outline-none focus:border-rose-500"
            />
          </label>
          <label className="block space-y-1">
            <span className="text-slate-300">Role</span>
            <select
              name="role"
              value={form.role || 'user'}
              onChange={handleChange}
              className="w-full rounded-lg border border-slate-700 bg-slate-900 px-2 py-1.5 text-xs text-slate-100 outline-none focus:border-rose-500"
            >
              <option value="user">User</option>
              <option value="admin">Admin</option>
            </select>
          </label>
          <div className="flex justify-end gap-2 pt-1 text-xs">
            <button
              type="button"
              onClick={onClose}
              className="rounded-full border border-slate-700 px-3 py-1 text-[11px] text-slate-200"
            >
              Cancel
            </button>
            <button
              type="submit"
              disabled={saving}
              className="rounded-full bg-gradient-to-r from-rose-500 via-fuchsia-500 to-sky-400 px-4 py-1.5 text-[11px] font-semibold text-white shadow-soft-xl hover:brightness-110 disabled:opacity-60"
            >
              {saving ? 'Saving...' : 'Save changes'}
            </button>
          </div>
        </form>
      </div>
    </div>
  )
}

function AdminUsersPage() {
  const [users, setUsers] = useState([])
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState('')
  const [query, setQuery] = useState('')
  const [modalOpen, setModalOpen] = useState(false)
  const [selectedUser, setSelectedUser] = useState(null)
  const [saving, setSaving] = useState(false)

  useEffect(() => {
    let isMounted = true

    async function load() {
      try {
        setLoading(true)
        setError('')
        const data = await listUsers()
        if (!isMounted) return
        setUsers(data.users || [])
      } catch (err) {
        if (isMounted) setError(err.message || 'Failed to load users')
      } finally {
        if (isMounted) setLoading(false)
      }
    }

    load()

    return () => {
      isMounted = false
    }
  }, [])

  const filteredUsers = users.filter((user) => {
    if (!query) return true
    const q = query.toLowerCase()
    return (
      user.name?.toLowerCase().includes(q) ||
      user.email?.toLowerCase().includes(q)
    )
  })

  const openEdit = (user) => {
    setSelectedUser(user)
    setModalOpen(true)
  }

  const closeModal = () => {
    setModalOpen(false)
    setSelectedUser(null)
  }

  const handleSave = async (form) => {
    try {
      setSaving(true)
      await updateUser(form._id, {
        name: form.name,
        email: form.email,
        role: form.role,
      })
      toast.success('User updated')
      setUsers((prev) =>
        prev.map((user) => (user._id === form._id ? { ...user, ...form } : user)),
      )
      closeModal()
    } catch (err) {
      toast.error(err.message || 'Failed to update user')
    } finally {
      setSaving(false)
    }
  }

  const handleDelete = async (user) => {
    if (!window.confirm(`Delete/block user "${user.email}"?`)) return
    try {
      await deleteUser(user._id)
      toast.success('User deleted')
      setUsers((prev) => prev.filter((item) => item._id !== user._id))
    } catch (err) {
      toast.error(err.message || 'Failed to delete user')
    }
  }

  return (
    <div className="space-y-4">
      <section className="flex flex-wrap items-center gap-3 rounded-2xl border border-slate-800 bg-slate-900/80 p-3 text-xs">
        <input
          placeholder="Search users..."
          value={query}
          onChange={(event) => setQuery(event.target.value)}
          className="w-full flex-1 rounded-full border border-slate-700 bg-slate-950 px-3 py-1.5 text-xs text-slate-100 outline-none focus:border-rose-500 sm:max-w-xs"
        />
        <span className="text-[11px] text-slate-400">{filteredUsers.length} users</span>
      </section>

      <section className="overflow-hidden rounded-2xl border border-slate-800 bg-slate-950/80">
        <div className="overflow-x-auto">
          <table className="min-w-full text-left text-xs">
            <thead className="border-b border-slate-800 bg-slate-900/80 text-[11px] uppercase tracking-[0.16em] text-slate-400">
              <tr>
                <th className="px-3 py-2">User</th>
                <th className="px-3 py-2">Email</th>
                <th className="px-3 py-2">Role</th>
                <th className="px-3 py-2">Joined</th>
                <th className="px-3 py-2 text-right">Actions</th>
              </tr>
            </thead>
            <tbody>
              {loading && (
                <tr>
                  <td colSpan={5} className="px-3 py-6 text-center text-xs text-slate-400">
                    Loading users...
                  </td>
                </tr>
              )}
              {!loading && error && (
                <tr>
                  <td colSpan={5} className="px-3 py-4 text-center text-xs text-rose-200">
                    {error}
                  </td>
                </tr>
              )}
              {!loading && !error && filteredUsers.length === 0 && (
                <tr>
                  <td colSpan={5} className="px-3 py-4 text-center text-xs text-slate-400">
                    No users found.
                  </td>
                </tr>
              )}
              {!loading && !error &&
                filteredUsers.map((user) => (
                  <tr key={user._id} className="border-t border-slate-800/80 hover:bg-slate-900/60">
                    <td className="px-3 py-2 text-xs text-slate-100">{user.name}</td>
                    <td className="px-3 py-2 text-xs text-slate-300">{user.email}</td>
                    <td className="px-3 py-2 text-xs text-slate-100">
                      <span className="rounded-full bg-slate-800 px-2 py-0.5 text-[11px] capitalize text-slate-100">
                        {user.role}
                      </span>
                    </td>
                    <td className="px-3 py-2 text-xs text-slate-400">
                      {user.createdAt
                        ? new Date(user.createdAt).toLocaleDateString()
                        : '-'}
                    </td>
                    <td className="px-3 py-2 text-right text-xs">
                      <button
                        type="button"
                        onClick={() => openEdit(user)}
                        className="mr-2 rounded-full border border-slate-600 px-3 py-1 text-[11px] text-slate-100 hover:border-sky-400 hover:text-sky-200"
                      >
                        Edit
                      </button>
                      <button
                        type="button"
                        onClick={() => handleDelete(user)}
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

      <UserModal
        open={modalOpen}
        user={selectedUser}
        onClose={closeModal}
        onSave={handleSave}
        saving={saving}
      />
    </div>
  )
}

export default AdminUsersPage
