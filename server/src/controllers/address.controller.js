import Address from '../models/Address.js'

export async function getMyAddresses(req, res, next) {
  try {
    const addresses = await Address.find({ user: req.userId })
      .sort({ isDefault: -1, updatedAt: -1 })
      .lean()

    return res.json({ addresses })
  } catch (error) {
    return next(error)
  }
}

function buildAddressPayload(body = {}) {
  const {
    fullName,
    phone,
    line1,
    line2,
    landmark,
    city,
    state,
    postalCode,
    country,
    label,
    isDefault,
  } = body

  const payload = {}

  if (typeof fullName === 'string') payload.fullName = fullName.trim()
  if (typeof phone === 'string') payload.phone = phone.trim()
  if (typeof line1 === 'string') payload.line1 = line1.trim()
  if (typeof line2 === 'string') payload.line2 = line2.trim()
  if (typeof landmark === 'string') payload.landmark = landmark.trim()
  if (typeof city === 'string') payload.city = city.trim()
  if (typeof state === 'string') payload.state = state.trim()
  if (typeof postalCode === 'string') payload.postalCode = postalCode.trim()
  if (typeof country === 'string') payload.country = country.trim()
  if (typeof label === 'string' && ['home', 'work', 'other'].includes(label)) payload.label = label
  if (typeof isDefault === 'boolean') payload.isDefault = isDefault

  return payload
}

function validateRequired(payload) {
  const requiredFields = ['fullName', 'phone', 'line1', 'city', 'state', 'postalCode', 'country']
  const missing = requiredFields.filter((field) => !payload[field])
  return missing
}

export async function createAddress(req, res, next) {
  try {
    const payload = buildAddressPayload(req.body)

    const missing = validateRequired({ ...payload, country: payload.country || 'India' })
    if (missing.length > 0) {
      return res.status(400).json({ message: `Missing required fields: ${missing.join(', ')}` })
    }

    const address = await Address.create({
      user: req.userId,
      ...payload,
      country: payload.country || 'India',
    })

    if (address.isDefault) {
      await Address.updateMany(
        { user: req.userId, _id: { $ne: address._id } },
        { $set: { isDefault: false } },
      )
    }

    return res.status(201).json({ address })
  } catch (error) {
    return next(error)
  }
}

export async function updateAddress(req, res, next) {
  try {
    const { id } = req.params

    const address = await Address.findOne({ _id: id, user: req.userId })
    if (!address) {
      return res.status(404).json({ message: 'Address not found' })
    }

    const payload = buildAddressPayload(req.body)

    Object.assign(address, payload)

    if (address.isDefault) {
      await Address.updateMany(
        { user: req.userId, _id: { $ne: address._id } },
        { $set: { isDefault: false } },
      )
    }

    await address.save()

    return res.json({ address })
  } catch (error) {
    return next(error)
  }
}

export async function deleteAddress(req, res, next) {
  try {
    const { id } = req.params

    const address = await Address.findOneAndDelete({ _id: id, user: req.userId })
    if (!address) {
      return res.status(404).json({ message: 'Address not found' })
    }

    return res.json({ message: 'Address deleted' })
  } catch (error) {
    return next(error)
  }
}

export async function listAllAddresses(req, res, next) {
  try {
    const addresses = await Address.find()
      .sort({ updatedAt: -1 })
      .populate('user', 'name email')
      .lean()

    return res.json({ addresses })
  } catch (error) {
    return next(error)
  }
}

export async function adminUpdateAddress(req, res, next) {
  try {
    const { id } = req.params

    const address = await Address.findById(id)
    if (!address) {
      return res.status(404).json({ message: 'Address not found' })
    }

    const payload = buildAddressPayload(req.body)

    Object.assign(address, payload)

    if (address.isDefault) {
      await Address.updateMany(
        { user: address.user, _id: { $ne: address._id } },
        { $set: { isDefault: false } },
      )
    }

    await address.save()

    return res.json({ address })
  } catch (error) {
    return next(error)
  }
}

export async function adminDeleteAddress(req, res, next) {
  try {
    const { id } = req.params

    const address = await Address.findByIdAndDelete(id)
    if (!address) {
      return res.status(404).json({ message: 'Address not found' })
    }

    return res.json({ message: 'Address deleted' })
  } catch (error) {
    return next(error)
  }
}
