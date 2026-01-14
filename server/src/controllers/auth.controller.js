import bcrypt from 'bcryptjs'
import crypto from 'crypto'
import User from '../models/User.js'
import { signToken } from '../utils/jwt.js'
import { CLIENT_ORIGIN } from '../config/env.js'
import {
  sendEmail,
  passwordResetEmail,
  passwordChangedEmail,
  welcomeEmail,
  emailVerificationEmail,
  emailChangedEmail,
  newLoginAlertEmail,
} from '../utils/email.js'
import { createNotification } from '../utils/notifications.js'

function setAuthCookie(res, userId) {
  const token = signToken({ sub: userId })
  const isProduction = process.env.NODE_ENV === 'production'
  res.cookie('token', token, {
    httpOnly: true,
    sameSite: isProduction ? 'none' : 'lax',
    secure: isProduction, // set true behind HTTPS in production
    maxAge: 7 * 24 * 60 * 60 * 1000, // 7 days
    path: '/', // Ensure cookie is available for all paths
  })
}

export async function updateMe(req, res, next) {
  try {
    const {
      name,
      email,
      avatar,
      bio,
      phone,
      gender,
      birthday,
      password,
      currentPassword,
      newPassword,
    } = req.body || {}

    const user = await User.findById(req.userId)
    if (!user) {
      return res.status(404).json({ message: 'User not found' })
    }

    const oldEmail = user.email

    if (typeof name === 'string' && name.trim()) {
      user.name = name.trim()
    }
    if (typeof avatar === 'string') {
      user.avatar = avatar
    }
    if (typeof bio === 'string') {
      user.bio = bio
    }

    if (typeof phone === 'string') {
      user.phone = phone.trim()
    }

    if (typeof gender === 'string') {
      const allowedGenders = ['male', 'female', 'other', 'prefer_not_to_say']
      if (allowedGenders.includes(gender)) {
        user.gender = gender
      }
    }

    if (typeof birthday === 'string' && birthday) {
      const parsed = new Date(birthday)
      if (!Number.isNaN(parsed.getTime())) {
        user.birthday = parsed
      }
    }

    if (typeof email === 'string' && email.trim()) {
      const nextEmail = email.trim().toLowerCase()
      const existing = await User.findOne({ email: nextEmail, _id: { $ne: req.userId } })
      if (existing) {
        return res.status(409).json({ message: 'Email is already in use' })
      }
      user.email = nextEmail
    }

    const effectiveNewPassword = newPassword || password

    if (typeof effectiveNewPassword === 'string' && effectiveNewPassword.length > 0) {
      if (effectiveNewPassword.length < 6) {
        return res
          .status(400)
          .json({ message: 'New password must be at least 6 characters long' })
      }

      if (newPassword) {
        if (!currentPassword) {
          return res.status(400).json({ message: 'Current password is required' })
        }

        const isMatch = await bcrypt.compare(currentPassword, user.passwordHash)
        if (!isMatch) {
          return res.status(400).json({ message: 'Current password is incorrect' })
        }
      }

      user.passwordHash = await bcrypt.hash(effectiveNewPassword, 10)
    }

    await user.save()

    if (oldEmail && user.email !== oldEmail) {
      try {
        const template = emailChangedEmail({ oldEmail, newEmail: user.email })
        await sendEmail({ to: oldEmail, ...template })
      } catch (error) {
        // ignore email failures
      }

      await createNotification(user.id, {
        title: 'Email address updated',
        message: 'Your sign-in email address was changed.',
        type: 'security',
      })
    }

    if (typeof effectiveNewPassword === 'string' && effectiveNewPassword.length > 0) {
      try {
        const template = passwordChangedEmail()
        await sendEmail({ to: user.email, ...template })
      } catch (error) {
        // ignore email failures
      }

      await createNotification(user.id, {
        title: 'Password changed',
        message: 'Your account password was recently updated.',
        type: 'security',
      })
    }

    return res.json({
      user: {
        id: user.id,
        name: user.name,
        email: user.email,
        bio: user.bio,
        role: user.role,
        avatar: user.avatar,
        phone: user.phone,
        gender: user.gender,
        birthday: user.birthday,
      },
    })
  } catch (error) {
    return next(error)
  }
}

export async function requestPasswordReset(req, res, next) {
  try {
    const { email } = req.body || {}

    if (!email || typeof email !== 'string') {
      return res.status(400).json({ message: 'Email is required' })
    }

    const normalizedEmail = email.trim().toLowerCase()
    const user = await User.findOne({ email: normalizedEmail })

    if (user) {
      try {
        const rawToken = crypto.randomBytes(32).toString('hex')
        const hashedToken = crypto.createHash('sha256').update(rawToken).digest('hex')

        user.passwordResetToken = hashedToken
        user.passwordResetExpires = new Date(Date.now() + 15 * 60 * 1000)
        await user.save()

        const resetUrl = `${CLIENT_ORIGIN}/reset-password?token=${encodeURIComponent(rawToken)}`
        const template = passwordResetEmail({ resetUrl })
        await sendEmail({ to: user.email, ...template })

        await createNotification(user.id, {
          title: 'Password reset requested',
          message: 'If this was you, check your email for a reset link.',
          type: 'security',
        })
      } catch (emailError) {
        // Log the error for debugging
        console.error('Failed to send password reset email:', {
          email: user.email,
          error: emailError.message,
          stack: emailError.stack,
        })
        // do not leak error details to client
      }
    }

    return res.json({
      message: 'If an account exists for this email, a password reset link has been sent.',
    })
  } catch (error) {
    return next(error)
  }
}

export async function resetPassword(req, res, next) {
  try {
    const { token, password } = req.body || {}

    if (!token || typeof token !== 'string') {
      return res.status(400).json({ message: 'Reset token is required' })
    }

    if (!password || typeof password !== 'string') {
      return res.status(400).json({ message: 'New password is required' })
    }

    const strongPassword = /^(?=.*[A-Za-z])(?=.*\d).{8,}$/
    if (!strongPassword.test(password)) {
      return res.status(400).json({
        message: 'Password must be at least 8 characters and include a letter and a number',
      })
    }

    const hashedToken = crypto.createHash('sha256').update(token).digest('hex')
    const now = new Date()

    const user = await User.findOne({
      passwordResetToken: hashedToken,
      passwordResetExpires: { $gt: now },
    })

    if (!user) {
      return res.status(400).json({ message: 'Reset link is invalid or has expired' })
    }

    user.passwordHash = await bcrypt.hash(password, 10)
    user.passwordResetToken = ''
    user.passwordResetExpires = undefined

    await user.save()

    try {
      const template = passwordChangedEmail()
      await sendEmail({ to: user.email, ...template })
    } catch (error) {
      // ignore email failures
    }

    await createNotification(user.id, {
      title: 'Password reset successful',
      message: 'Your password was reset using a secure link.',
      type: 'security',
    })

    return res.json({ message: 'Password has been reset. You can now log in with the new password.' })
  } catch (error) {
    return next(error)
  }
}

export async function verifyEmail(req, res, next) {
  try {
    const { token } = req.body || {}

    if (!token || typeof token !== 'string') {
      return res.status(400).json({ message: 'Verification token is required' })
    }

    const hashedToken = crypto.createHash('sha256').update(token).digest('hex')
    const now = new Date()

    const user = await User.findOne({
      emailVerificationToken: hashedToken,
      emailVerificationExpires: { $gt: now },
    })

    if (!user) {
      return res.status(400).json({ message: 'Verification link is invalid or has expired' })
    }

    user.emailVerified = true
    user.emailVerificationToken = ''
    user.emailVerificationExpires = undefined
    await user.save()

    await createNotification(user.id, {
      title: 'Email verified',
      message: 'Your email address has been successfully verified.',
      type: 'info',
    })

    return res.json({
      message: 'Email verified successfully',
      user: {
        id: user.id,
        name: user.name,
        email: user.email,
        bio: user.bio,
        role: user.role,
        avatar: user.avatar,
        phone: user.phone,
        gender: user.gender,
        birthday: user.birthday,
      },
    })
  } catch (error) {
    return next(error)
  }
}

export async function signup(req, res, next) {
  try {
    const { name, email, password } = req.body || {}

    if (!name || !email || !password) {
      return res.status(400).json({ message: 'Name, email and password are required' })
    }

    const emailRegex = /.+@.+\..+/
    if (!emailRegex.test(email)) {
      return res.status(400).json({ message: 'Invalid email address' })
    }

    if (password.length < 6) {
      return res.status(400).json({ message: 'Password must be at least 6 characters' })
    }

    const existing = await User.findOne({ email })
    if (existing) {
      return res.status(409).json({ message: 'Email is already registered' })
    }

    const passwordHash = await bcrypt.hash(password, 10)

    const user = await User.create({ name, email, passwordHash })

    setAuthCookie(res, user.id)

    try {
      const verifyTokenRaw = crypto.randomBytes(32).toString('hex')
      const verifyTokenHashed = crypto.createHash('sha256').update(verifyTokenRaw).digest('hex')
      user.emailVerificationToken = verifyTokenHashed
      user.emailVerificationExpires = new Date(Date.now() + 24 * 60 * 60 * 1000)
      await user.save()

      const verifyUrl = `${CLIENT_ORIGIN}/verify-email?token=${encodeURIComponent(verifyTokenRaw)}`

      const welcome = welcomeEmail({ name: user.name })
      const verifyEmail = emailVerificationEmail({ verifyUrl })

      await sendEmail({ to: user.email, ...welcome })
      await sendEmail({ to: user.email, ...verifyEmail })
    } catch (error) {
      // ignore email failures
    }

    await createNotification(user.id, {
      title: 'Welcome to your new account',
      message: 'Your profile is ready. You can now place orders and track them here.',
      type: 'info',
    })

    return res.status(201).json({
      user: {
        id: user.id,
        name: user.name,
        email: user.email,
        bio: user.bio,
        role: user.role,
        avatar: user.avatar,
        phone: user.phone,
        gender: user.gender,
        birthday: user.birthday,
      },
    })
  } catch (error) {
    return next(error)
  }
}

export async function login(req, res, next) {
  try {
    const { email, password } = req.body || {}

    if (!email || !password) {
      return res.status(400).json({ message: 'Email and password are required' })
    }

    const user = await User.findOne({ email })
    if (!user) {
      return res.status(401).json({ message: 'Invalid email or password' })
    }

    const isMatch = await bcrypt.compare(password, user.passwordHash)
    if (!isMatch) {
      return res.status(401).json({ message: 'Invalid email or password' })
    }

    setAuthCookie(res, user.id)

    const now = new Date()
    const ip = req.ip || req.headers['x-forwarded-for'] || ''
    const userAgent = req.get('user-agent') || ''

    const isNewLogin = Boolean(
      user.lastLoginAt && (ip !== user.lastLoginIp || userAgent !== user.lastLoginUserAgent),
    )

    user.lastLoginAt = now
    user.lastLoginIp = ip
    user.lastLoginUserAgent = userAgent
    await user.save()

    if (isNewLogin) {
      try {
        const template = newLoginAlertEmail({ ip, userAgent, time: now.toISOString() })
        await sendEmail({ to: user.email, ...template })
      } catch (error) {
        // ignore email failures
      }

      await createNotification(user.id, {
        title: 'New login detected',
        message: 'We noticed a sign-in from a new device or location.',
        type: 'security',
        meta: { ip, userAgent, time: now },
      })
    }

    return res.json({
      user: {
        id: user.id,
        name: user.name,
        email: user.email,
        bio: user.bio,
        role: user.role,
        avatar: user.avatar,
        phone: user.phone,
        gender: user.gender,
        birthday: user.birthday,
      },
    })
  } catch (error) {
    return next(error)
  }
}

export async function me(req, res, next) {
  try {
    const user = await User.findById(req.userId).select(
      'name email bio role avatar phone gender birthday',
    )
    if (!user) {
      return res.status(404).json({ message: 'User not found' })
    }
    return res.json({
      user: {
        id: user.id,
        name: user.name,
        email: user.email,
        bio: user.bio,
        role: user.role,
        avatar: user.avatar,
        phone: user.phone,
        gender: user.gender,
        birthday: user.birthday,
      },
    })
  } catch (error) {
    return next(error)
  }
}

export function logout(req, res) {
  res.clearCookie('token')
  return res.json({ message: 'Logged out' })
}

export async function deleteMe(req, res, next) {
  try {
    const user = await User.findByIdAndDelete(req.userId)
    if (!user) {
      return res.status(404).json({ message: 'User not found' })
    }
    res.clearCookie('token')
    return res.json({ message: 'Account deleted' })
  } catch (error) {
    return next(error)
  }
}
