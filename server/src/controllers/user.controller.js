import User from '../models/User.js'

// Admin: list all users
export async function listUsers(req, res, next) {
  try {
    const users = await User.find().select('name email role avatar createdAt')
    return res.json({ users })
  } catch (error) {
    return next(error)
  }
}

// Admin: get a single user
export async function getUserById(req, res, next) {
  try {
    const { id } = req.params
    const user = await User.findById(id).select('name email role avatar bio createdAt')
    if (!user) {
      return res.status(404).json({ message: 'User not found' })
    }
    return res.json({ user })
  } catch (error) {
    return next(error)
  }
}

// Admin: update a user
export async function updateUserById(req, res, next) {
  try {
    const { id } = req.params
    const { name, email, role, avatar, bio } = req.body || {}

    const updates = {}
    if (typeof name === 'string' && name.trim()) updates.name = name.trim()
    if (typeof avatar === 'string') updates.avatar = avatar
    if (typeof bio === 'string') updates.bio = bio

    if (typeof email === 'string' && email.trim()) {
      const nextEmail = email.trim().toLowerCase()
      const existing = await User.findOne({ email: nextEmail, _id: { $ne: id } })
      if (existing) {
        return res.status(409).json({ message: 'Email is already in use' })
      }
      updates.email = nextEmail
    }

    if (typeof role === 'string' && ['user', 'admin'].includes(role)) {
      updates.role = role
    }

    const user = await User.findByIdAndUpdate(id, updates, {
      new: true,
      runValidators: true,
    }).select('name email role avatar bio')

    if (!user) {
      return res.status(404).json({ message: 'User not found' })
    }

    return res.json({ user })
  } catch (error) {
    return next(error)
  }
}

// Admin: delete a user
export async function deleteUserById(req, res, next) {
  try {
    const { id } = req.params
    const user = await User.findByIdAndDelete(id)
    if (!user) {
      return res.status(404).json({ message: 'User not found' })
    }
    return res.json({ message: 'User deleted' })
  } catch (error) {
    return next(error)
  }
}
