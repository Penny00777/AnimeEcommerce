import { useEffect, useState } from 'react'
import { useNavigate } from 'react-router-dom'
import toast from 'react-hot-toast'
import { useAuth } from '../context/AuthContext.jsx'
import {
  fetchAddresses,
  createAddress,
  updateAddress,
  deleteAddress,
} from '../services/addressApi.js'
import {
  fetchNotifications,
  markAllNotificationsRead,
  markNotificationRead,
} from '../services/notificationApi.js'
import PasswordInput from '../components/PasswordInput.jsx'

export function AccountInfoTab() {
  const { user, updateProfile } = useAuth()
  const [name, setName] = useState('')
  const [email, setEmail] = useState('')
  const [phone, setPhone] = useState('')
  const [gender, setGender] = useState('prefer_not_to_say')
  const [birthday, setBirthday] = useState('')
  const [currentPassword, setCurrentPassword] = useState('')
  const [newPassword, setNewPassword] = useState('')
  const [confirmPassword, setConfirmPassword] = useState('')
  const [saving, setSaving] = useState(false)

  useEffect(() => {
    if (user) {
      setName(user.name || '')
      setEmail(user.email || '')
      setPhone(user.phone || '')
      setGender(user.gender || 'prefer_not_to_say')
      if (user.birthday) {
        const iso =
          typeof user.birthday === 'string'
            ? user.birthday
            : new Date(user.birthday).toISOString()
        setBirthday(iso.slice(0, 10))
      } else {
        setBirthday('')
      }
    }
  }, [user])

  const handleSubmit = async (event) => {
    event.preventDefault()
    if (!name.trim() || !email.trim()) {
      toast.error('Name and email are required')
      return
    }

    const wantsPasswordChange = currentPassword || newPassword || confirmPassword
    if (wantsPasswordChange) {
      if (!currentPassword) {
        toast.error('Enter your current password')
        return
      }
      if (!newPassword) {
        toast.error('Enter a new password')
        return
      }
      if (newPassword.length < 6) {
        toast.error('New password must be at least 6 characters long')
        return
      }
      if (newPassword !== confirmPassword) {
        toast.error('New passwords do not match')
        return
      }
    }

    const payload = {
      name: name.trim(),
      email: email.trim(),
      phone: phone.trim(),
      gender,
      birthday: birthday || undefined,
    }

    if (wantsPasswordChange) {
      payload.currentPassword = currentPassword
      payload.newPassword = newPassword
    }

    try {
      setSaving(true)
      await updateProfile(payload)
      toast.success('Account details updated')
      setCurrentPassword('')
      setNewPassword('')
      setConfirmPassword('')
    } catch (error) {
      const message = error?.message || 'Failed to update account'
      toast.error(message)
    } finally {
      setSaving(false)
    }
  }

  return (
    <div className="space-y-6">
      <div>
        <h2 className="text-sm font-semibold text-slate-50">Account information</h2>
        <p className="mt-1 text-[11px] text-slate-400">
          Update your basic profile details and login information.
        </p>
      </div>

      <form onSubmit={handleSubmit} className="space-y-5 text-xs">
        <div className="grid gap-4 sm:grid-cols-2">
          <div className="space-y-1">
            <label className="text-[11px] font-medium text-slate-300" htmlFor="account-name">
              Full name
            </label>
            <input
              id="account-name"
              type="text"
              value={name}
              onChange={(event) => setName(event.target.value)}
              className="w-full rounded-xl border border-white/10 bg-slate-900/80 px-3 py-2 text-xs text-slate-100 outline-none ring-0 ring-rose-500/40 placeholder:text-slate-500 focus:border-rose-500/70 focus:ring-1"
              placeholder="Your full name"
            />
          </div>

          <div className="space-y-1">
            <label className="text-[11px] font-medium text-slate-300" htmlFor="account-email">
              Email address
            </label>
            <input
              id="account-email"
              type="email"
              value={email}
              onChange={(event) => setEmail(event.target.value)}
              className="w-full rounded-xl border border-white/10 bg-slate-900/80 px-3 py-2 text-xs text-slate-100 outline-none ring-0 ring-rose-500/40 placeholder:text-slate-500 focus:border-rose-500/70 focus:ring-1"
              placeholder="you@example.com"
            />
          </div>
        </div>

        <div className="grid gap-4 sm:grid-cols-3">
          <div className="space-y-1">
            <label className="text-[11px] font-medium text-slate-300" htmlFor="account-phone">
              Mobile number
            </label>
            <input
              id="account-phone"
              type="tel"
              value={phone}
              onChange={(event) => setPhone(event.target.value)}
              className="w-full rounded-xl border border-white/10 bg-slate-900/80 px-3 py-2 text-xs text-slate-100 outline-none ring-0 ring-rose-500/40 placeholder:text-slate-500 focus:border-rose-500/70 focus:ring-1"
              placeholder="e.g. +91 98765 43210"
            />
          </div>

          <div className="space-y-1">
            <label className="text-[11px] font-medium text-slate-300" htmlFor="account-gender">
              Gender
            </label>
            <select
              id="account-gender"
              value={gender}
              onChange={(event) => setGender(event.target.value)}
              className="w-full rounded-xl border border-white/10 bg-slate-900/80 px-3 py-2 text-xs text-slate-100 outline-none ring-0 ring-rose-500/40 focus:border-rose-500/70 focus:ring-1"
            >
              <option value="prefer_not_to_say">Prefer not to say</option>
              <option value="male">Male</option>
              <option value="female">Female</option>
              <option value="other">Other</option>
            </select>
          </div>

          <div className="space-y-1">
            <label className="text-[11px] font-medium text-slate-300" htmlFor="account-birthday">
              Birthday
            </label>
            <input
              id="account-birthday"
              type="date"
              value={birthday}
              onChange={(event) => setBirthday(event.target.value)}
              className="w-full rounded-xl border border-white/10 bg-slate-900/80 px-3 py-2 text-xs text-slate-100 outline-none ring-0 ring-rose-500/40 focus:border-rose-500/70 focus:ring-1"
            />
          </div>
        </div>

        <div className="space-y-3 rounded-2xl border border-white/10 bg-slate-950/70 p-3">
          <div>
            <h3 className="text-[11px] font-semibold text-slate-100">Change password</h3>
            <p className="mt-1 text-[11px] text-slate-400">
              Leave these fields empty if you do not want to change your password.
            </p>
          </div>
          <div className="grid gap-3 sm:grid-cols-3">
            <div className="space-y-1">
              <label
                className="text-[11px] font-medium text-slate-300"
                htmlFor="account-current-password"
              >
                Current password
              </label>
              <PasswordInput
                id="account-current-password"
                value={currentPassword}
                onChange={(event) => setCurrentPassword(event.target.value)}
                placeholder="••••••••"
                textSize="text-xs"
              />
            </div>

            <div className="space-y-1">
              <label
                className="text-[11px] font-medium text-slate-300"
                htmlFor="account-new-password"
              >
                New password
              </label>
              <PasswordInput
                id="account-new-password"
                value={newPassword}
                onChange={(event) => setNewPassword(event.target.value)}
                placeholder="At least 6 characters"
                textSize="text-xs"
              />
            </div>

            <div className="space-y-1">
              <label
                className="text-[11px] font-medium text-slate-300"
                htmlFor="account-confirm-password"
              >
                Confirm new password
              </label>
              <PasswordInput
                id="account-confirm-password"
                value={confirmPassword}
                onChange={(event) => setConfirmPassword(event.target.value)}
                placeholder="Repeat new password"
                textSize="text-xs"
              />
            </div>
          </div>
        </div>

        <div className="flex justify-end">
          <button
            type="submit"
            disabled={saving}
            className="rounded-full bg-gradient-to-r from-rose-500 via-fuchsia-500 to-sky-400 px-4 py-2 text-xs font-semibold text-white shadow-soft-xl hover:brightness-110 disabled:opacity-60"
          >
            {saving ? 'Saving...' : 'Save changes'}
          </button>
        </div>
      </form>
    </div>
  )
}

export function AddressBookTab() {
  const [addresses, setAddresses] = useState([])
  const [loading, setLoading] = useState(false)
  const [saving, setSaving] = useState(false)
  const [editingId, setEditingId] = useState(null)
  const [fullName, setFullName] = useState('')
  const [phone, setPhone] = useState('')
  const [line1, setLine1] = useState('')
  const [line2, setLine2] = useState('')
  const [landmark, setLandmark] = useState('')
  const [city, setCity] = useState('')
  const [state, setState] = useState('')
  const [postalCode, setPostalCode] = useState('')
  const [country, setCountry] = useState('India')
  const [label, setLabel] = useState('home')
  const [isDefault, setIsDefault] = useState(false)

  const resetForm = () => {
    setEditingId(null)
    setFullName('')
    setPhone('')
    setLine1('')
    setLine2('')
    setLandmark('')
    setCity('')
    setState('')
    setPostalCode('')
    setCountry('India')
    setLabel('home')
    setIsDefault(addresses.length === 0)
  }

  useEffect(() => {
    let isMounted = true

    const load = async () => {
      try {
        setLoading(true)
        const data = await fetchAddresses()
        if (isMounted && Array.isArray(data?.addresses)) {
          setAddresses(data.addresses)
        }
      } catch (error) {
        const message = error?.message || 'Failed to load addresses'
        toast.error(message)
      } finally {
        if (isMounted) setLoading(false)
      }
    }

    load()

    return () => {
      isMounted = false
    }
  }, [])

  const startAdd = () => {
    resetForm()
  }

  const startEdit = (address) => {
    setEditingId(address._id)
    setFullName(address.fullName || '')
    setPhone(address.phone || '')
    setLine1(address.line1 || '')
    setLine2(address.line2 || '')
    setLandmark(address.landmark || '')
    setCity(address.city || '')
    setState(address.state || '')
    setPostalCode(address.postalCode || '')
    setCountry(address.country || 'India')
    setLabel(address.label || 'home')
    setIsDefault(!!address.isDefault)
  }

  const handleSubmit = async (event) => {
    event.preventDefault()

    if (
      !fullName.trim() ||
      !phone.trim() ||
      !line1.trim() ||
      !city.trim() ||
      !state.trim() ||
      !postalCode.trim()
    ) {
      toast.error('Please fill all required fields')
      return
    }

    const payload = {
      fullName: fullName.trim(),
      phone: phone.trim(),
      line1: line1.trim(),
      line2: line2.trim(),
      landmark: landmark.trim(),
      city: city.trim(),
      state: state.trim(),
      postalCode: postalCode.trim(),
      country: country.trim() || 'India',
      label,
      isDefault,
    }

    try {
      setSaving(true)
      if (editingId) {
        const data = await updateAddress(editingId, payload)
        const updated = data?.address
        if (updated) {
          setAddresses((prev) => prev.map((addr) => (addr._id === updated._id ? updated : addr)))
        }
        toast.success('Address updated')
      } else {
        const data = await createAddress(payload)
        const created = data?.address
        if (created) {
          setAddresses((prev) => [created, ...prev])
        }
        toast.success('Address added')
      }
      resetForm()
    } catch (error) {
      const message = error?.message || 'Failed to save address'
      toast.error(message)
    } finally {
      setSaving(false)
    }
  }

  const handleDelete = async (id) => {
    try {
      await deleteAddress(id)
      setAddresses((prev) => prev.filter((addr) => addr._id !== id))
      toast.success('Address deleted')
      if (editingId === id) {
        resetForm()
      }
    } catch (error) {
      const message = error?.message || 'Failed to delete address'
      toast.error(message)
    }
  }

  const handleSetDefault = async (address) => {
    try {
      const data = await updateAddress(address._id, { isDefault: true })
      const updated = data?.address
      if (updated) {
        setAddresses((prev) =>
          prev.map((addr) => (addr._id === updated._id ? updated : { ...addr, isDefault: false })),
        )
      }
      toast.success('Default address updated')
    } catch (error) {
      const message = error?.message || 'Failed to set default address'
      toast.error(message)
    }
  }

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between gap-2">
        <div>
          <h2 className="text-sm font-semibold text-slate-50">Address book</h2>
          <p className="mt-1 text-[11px] text-slate-400">
            Manage shipping addresses for your orders.
          </p>
        </div>
        <button
          type="button"
          onClick={startAdd}
          className="rounded-full bg-slate-900 px-3 py-1.5 text-[11px] font-medium text-slate-100 ring-1 ring-white/15 hover:bg-slate-800"
        >
          Add new address
        </button>
      </div>

      <div className="grid gap-4 md:grid-cols-[minmax(0,1.5fr),minmax(0,1.3fr)]">
        <div className="space-y-3">
          {loading ? (
            <p className="text-[11px] text-slate-400">Loading addresses...</p>
          ) : addresses.length === 0 ? (
            <p className="text-[11px] text-slate-400">No saved addresses yet.</p>
          ) : (
            addresses.map((address) => (
              <div
                key={address._id}
                className="flex items-start justify-between gap-3 rounded-2xl border border-white/10 bg-slate-950/70 p-3"
              >
                <div className="text-[11px] leading-relaxed text-slate-200">
                  <div className="flex items-center gap-2">
                    <span className="font-semibold">{address.fullName}</span>
                    {address.isDefault && (
                      <span className="rounded-full bg-emerald-500/15 px-2 py-0.5 text-[10px] font-semibold text-emerald-300">
                        Default
                      </span>
                    )}
                    {address.label && (
                      <span className="rounded-full bg-slate-800 px-2 py-0.5 text-[10px] capitalize text-slate-200">
                        {address.label}
                      </span>
                    )}
                  </div>
                  <p className="mt-1 text-slate-300">
                    {address.line1}
                    {address.line2 ? `, ${address.line2}` : ''}
                  </p>
                  {address.landmark && <p className="text-slate-400">{address.landmark}</p>}
                  <p className="text-slate-300">
                    {address.city}, {address.state} {address.postalCode}
                  </p>
                  <p className="text-slate-400">
                    {address.country} · {address.phone}
                  </p>
                </div>
                <div className="flex flex-col items-end gap-1 text-[11px]">
                  {!address.isDefault && (
                    <button
                      type="button"
                      onClick={() => handleSetDefault(address)}
                      className="rounded-full px-2 py-1 text-[10px] font-medium text-sky-300 hover:text-sky-200"
                    >
                      Set default
                    </button>
                  )}
                  <button
                    type="button"
                    onClick={() => startEdit(address)}
                    className="rounded-full px-2 py-1 text-[10px] font-medium text-slate-200 hover:text-rose-200"
                  >
                    Edit
                  </button>
                  <button
                    type="button"
                    onClick={() => handleDelete(address._id)}
                    className="rounded-full px-2 py-1 text-[10px] font-medium text-rose-400 hover:text-rose-300"
                  >
                    Delete
                  </button>
                </div>
              </div>
            ))
          )}
        </div>

        <form
          onSubmit={handleSubmit}
          className="space-y-3 rounded-2xl border border-white/10 bg-slate-950/70 p-3 text-xs"
        >
          <p className="text-[11px] font-medium text-slate-200">
            {editingId ? 'Edit address' : 'Add a new address'}
          </p>
          <div className="grid gap-3 sm:grid-cols-2">
            <div className="space-y-1">
              <label className="text-[11px] font-medium text-slate-300" htmlFor="addr-full-name">
                Full name
              </label>
              <input
                id="addr-full-name"
                type="text"
                value={fullName}
                onChange={(event) => setFullName(event.target.value)}
                className="w-full rounded-xl border border-white/10 bg-slate-900/80 px-3 py-2 text-xs text-slate-100 outline-none ring-0 ring-rose-500/40 placeholder:text-slate-500 focus:border-rose-500/70 focus:ring-1"
              />
            </div>
            <div className="space-y-1">
              <label className="text-[11px] font-medium text-slate-300" htmlFor="addr-phone">
                Mobile number
              </label>
              <input
                id="addr-phone"
                type="tel"
                value={phone}
                onChange={(event) => setPhone(event.target.value)}
                className="w-full rounded-xl border border-white/10 bg-slate-900/80 px-3 py-2 text-xs text-slate-100 outline-none ring-0 ring-rose-500/40 placeholder:text-slate-500 focus:border-rose-500/70 focus:ring-1"
              />
            </div>
          </div>

          <div className="space-y-1">
            <label className="text-[11px] font-medium text-slate-300" htmlFor="addr-line1">
              Address line 1
            </label>
            <input
              id="addr-line1"
              type="text"
              value={line1}
              onChange={(event) => setLine1(event.target.value)}
              className="w-full rounded-xl border border-white/10 bg-slate-900/80 px-3 py-2 text-xs text-slate-100 outline-none ring-0 ring-rose-500/40 placeholder:text-slate-500 focus:border-rose-500/70 focus:ring-1"
            />
          </div>

          <div className="space-y-1">
            <label className="text-[11px] font-medium text-slate-300" htmlFor="addr-line2">
              Address line 2 (optional)
            </label>
            <input
              id="addr-line2"
              type="text"
              value={line2}
              onChange={(event) => setLine2(event.target.value)}
              className="w-full rounded-xl border border-white/10 bg-slate-900/80 px-3 py-2 text-xs text-slate-100 outline-none ring-0 ring-rose-500/40 placeholder:text-slate-500 focus:border-rose-500/70 focus:ring-1"
            />
          </div>

          <div className="space-y-1">
            <label className="text-[11px] font-medium text-slate-300" htmlFor="addr-landmark">
              Landmark (optional)
            </label>
            <input
              id="addr-landmark"
              type="text"
              value={landmark}
              onChange={(event) => setLandmark(event.target.value)}
              className="w-full rounded-xl border border-white/10 bg-slate-900/80 px-3 py-2 text-xs text-slate-100 outline-none ring-0 ring-rose-500/40 placeholder:text-slate-500 focus:border-rose-500/70 focus:ring-1"
            />
          </div>

          <div className="grid gap-3 sm:grid-cols-3">
            <div className="space-y-1">
              <label className="text-[11px] font-medium text-slate-300" htmlFor="addr-city">
                City
              </label>
              <input
                id="addr-city"
                type="text"
                value={city}
                onChange={(event) => setCity(event.target.value)}
                className="w-full rounded-xl border border-white/10 bg-slate-900/80 px-3 py-2 text-xs text-slate-100 outline-none ring-0 ring-rose-500/40 placeholder:text-slate-500 focus:border-rose-500/70 focus:ring-1"
              />
            </div>
            <div className="space-y-1">
              <label className="text-[11px] font-medium text-slate-300" htmlFor="addr-state">
                State
              </label>
              <input
                id="addr-state"
                type="text"
                value={state}
                onChange={(event) => setState(event.target.value)}
                className="w-full rounded-xl border border-white/10 bg-slate-900/80 px-3 py-2 text-xs text-slate-100 outline-none ring-0 ring-rose-500/40 placeholder:text-slate-500 focus:border-rose-500/70 focus:ring-1"
              />
            </div>
            <div className="space-y-1">
              <label className="text-[11px] font-medium text-slate-300" htmlFor="addr-postal">
                PIN code
              </label>
              <input
                id="addr-postal"
                type="text"
                value={postalCode}
                onChange={(event) => setPostalCode(event.target.value)}
                className="w-full rounded-xl border border-white/10 bg-slate-900/80 px-3 py-2 text-xs text-slate-100 outline-none ring-0 ring-rose-500/40 placeholder:text-slate-500 focus:border-rose-500/70 focus:ring-1"
              />
            </div>
          </div>

          <div className="grid gap-3 sm:grid-cols-3">
            <div className="space-y-1">
              <label className="text-[11px] font-medium text-slate-300" htmlFor="addr-country">
                Country
              </label>
              <input
                id="addr-country"
                type="text"
                value={country}
                onChange={(event) => setCountry(event.target.value)}
                className="w-full rounded-xl border border-white/10 bg-slate-900/80 px-3 py-2 text-xs text-slate-100 outline-none ring-0 ring-rose-500/40 placeholder:text-slate-500 focus:border-rose-500/70 focus:ring-1"
              />
            </div>

            <div className="space-y-1">
              <label className="text-[11px] font-medium text-slate-300" htmlFor="addr-label">
                Label
              </label>
              <select
                id="addr-label"
                value={label}
                onChange={(event) => setLabel(event.target.value)}
                className="w-full rounded-xl border border-white/10 bg-slate-900/80 px-3 py-2 text-xs text-slate-100 outline-none ring-0 ring-rose-500/40 focus:border-rose-500/70 focus:ring-1"
              >
                <option value="home">Home</option>
                <option value="work">Work</option>
                <option value="other">Other</option>
              </select>
            </div>

            <div className="flex items-center gap-2 pt-5 text-[11px]">
              <input
                id="addr-default"
                type="checkbox"
                checked={isDefault}
                onChange={(event) => setIsDefault(event.target.checked)}
                className="h-3 w-3 rounded border-white/30 bg-slate-900 text-rose-500"
              />
              <label htmlFor="addr-default" className="text-slate-300">
                Set as default address
              </label>
            </div>
          </div>

          <div className="flex items-center justify-end gap-2">
            {editingId && (
              <button
                type="button"
                onClick={resetForm}
                className="rounded-full border border-white/15 bg-slate-900/80 px-3 py-1.5 text-[11px] font-medium text-slate-200 hover:border-rose-400/70 hover:text-rose-100"
              >
                Cancel
              </button>
            )}
            <button
              type="submit"
              disabled={saving}
              className="rounded-full bg-gradient-to-r from-rose-500 via-fuchsia-500 to-sky-400 px-4 py-1.5 text-[11px] font-semibold text-white shadow-soft-xl hover:brightness-110 disabled:opacity-60"
            >
              {saving ? 'Saving...' : editingId ? 'Update address' : 'Save address'}
            </button>
          </div>
        </form>
      </div>
    </div>
  )
}

export function SecurityTab() {
  return (
    <div className="space-y-2 text-[11px] text-slate-300">
      <h2 className="text-sm font-semibold text-slate-50">Security settings</h2>
      <p>
        You can change your password and manage security information from the Account information
        tab.
      </p>
    </div>
  )
}

export function ProfileOrdersTab() {
  const navigate = useNavigate()

  return (
    <div className="space-y-3 text-[11px] text-slate-300">
      <h2 className="text-sm font-semibold text-slate-50">Your orders</h2>
      <p>View and manage all your orders from the dedicated orders page.</p>
      <button
        type="button"
        onClick={() => navigate('/account/orders')}
        className="rounded-full bg-slate-900 px-4 py-1.5 text-[11px] font-semibold text-slate-100 ring-1 ring-white/15 hover:bg-slate-800"
      >
        Go to orders
      </button>
    </div>
  )
}

export function NotificationsTab() {
  const [notifications, setNotifications] = useState([])
  const [loading, setLoading] = useState(false)
  const [updating, setUpdating] = useState(false)

  useEffect(() => {
    let cancelled = false

    const load = async () => {
      try {
        setLoading(true)
        const data = await fetchNotifications()
        if (!cancelled && Array.isArray(data?.notifications)) {
          setNotifications(data.notifications)
        }
      } catch (error) {
        const message = error?.message || 'Failed to load notifications'
        toast.error(message)
      } finally {
        if (!cancelled) setLoading(false)
      }
    }

    load()

    return () => {
      cancelled = true
    }
  }, [])

  const handleMarkAllRead = async () => {
    if (notifications.length === 0) return
    try {
      setUpdating(true)
      await markAllNotificationsRead()
      setNotifications((prev) => prev.map((n) => ({ ...n, read: true })))
    } catch (error) {
      const message = error?.message || 'Failed to update notifications'
      toast.error(message)
    } finally {
      setUpdating(false)
    }
  }

  const handleMarkSingleRead = async (id) => {
    try {
      await markNotificationRead(id)
      setNotifications((prev) => prev.map((n) => (n._id === id ? { ...n, read: true } : n)))
    } catch (error) {
      const message = error?.message || 'Failed to update notification'
      toast.error(message)
    }
  }

  return (
    <div className="space-y-4 text-[11px] text-slate-300">
      <div className="flex items-center justify-between gap-2">
        <div>
          <h2 className="text-sm font-semibold text-slate-50">Notifications</h2>
          <p className="mt-1 text-[11px] text-slate-400">
            Order updates and important security alerts appear here.
          </p>
        </div>
        {notifications.length > 0 && (
          <button
            type="button"
            disabled={updating}
            onClick={handleMarkAllRead}
            className="rounded-full bg-slate-900 px-3 py-1.5 text-[11px] font-medium text-slate-100 ring-1 ring-white/15 hover:bg-slate-800 disabled:opacity-60"
          >
            Mark all as read
          </button>
        )}
      </div>

      {loading ? (
        <p className="text-[11px] text-slate-400">Loading notifications…</p>
      ) : notifications.length === 0 ? (
        <p className="text-[11px] text-slate-400">You do not have any notifications yet.</p>
      ) : (
        <div className="space-y-2">
          {notifications.map((notification) => (
            <div
              key={notification._id}
              className={`flex items-start justify-between gap-2 rounded-2xl border px-3 py-2 ${
                notification.read
                  ? 'border-white/10 bg-slate-950/60 text-slate-400'
                  : 'border-emerald-400/60 bg-emerald-500/10 text-slate-100'
              }`}
            >
              <div className="space-y-1">
                <p className="font-semibold">{notification.title}</p>
                <p className="text-[11px] text-slate-300">{notification.message}</p>
                {notification.createdAt && (
                  <p className="text-[10px] text-slate-500">
                    {new Date(notification.createdAt).toLocaleString()}
                  </p>
                )}
              </div>
              {!notification.read && (
                <button
                  type="button"
                  onClick={() => handleMarkSingleRead(notification._id)}
                  className="rounded-full px-2 py-1 text-[10px] font-medium text-emerald-300 hover:text-emerald-200"
                >
                  Mark read
                </button>
              )}
            </div>
          ))}
        </div>
      )}
    </div>
  )
}

export function SupportTab() {
  return (
    <div className="space-y-2 text-[11px] text-slate-300">
      <h2 className="text-sm font-semibold text-slate-50">Help &amp; support</h2>
      <p>Support tickets and chat will be available here in a later step.</p>
    </div>
  )
}

export function FeedbackTab() {
  return (
    <div className="space-y-2 text-[11px] text-slate-300">
      <h2 className="text-sm font-semibold text-slate-50">Feedback</h2>
      <p>App feedback and feature suggestions will be available here.</p>
    </div>
  )
}
