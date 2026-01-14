import Cart from '../models/Cart.js'

function mapCartItems(cart) {
  if (!cart) {
    return []
  }

  return cart.items.map((item) => ({
    id: item.product.id,
    name: item.product.name,
    price: item.product.price,
    category: item.product.category,
    quantity: item.quantity,
    imageUrl: item.product.imageUrl,
  }))
}

export async function getCart(req, res, next) {
  try {
    const cart = await Cart.findOne({ user: req.userId }).populate('items.product').exec()
    const items = mapCartItems(cart)
    return res.json({ items })
  } catch (error) {
    return next(error)
  }
}

export async function upsertCart(req, res, next) {
  try {
    const { items } = req.body || {}
    if (!Array.isArray(items)) {
      return res.status(400).json({ message: 'Items must be an array' })
    }

    const normalized = items.map((item) => ({
      product: item.productId,
      quantity: item.quantity ?? 1,
    }))

    const cart = await Cart.findOneAndUpdate(
      { user: req.userId },
      { user: req.userId, items: normalized },
      { new: true, upsert: true },
    )

    await cart.populate('items.product')
    const mappedItems = mapCartItems(cart)

    return res.json({
      message: 'Cart updated',
      cartId: cart.id,
      items: mappedItems,
    })
  } catch (error) {
    return next(error)
  }
}

export async function addToCart(req, res, next) {
  try {
    const { productId, quantity } = req.body || {}

    if (!productId) {
      return res.status(400).json({ message: 'productId is required' })
    }

    const quantityNumber = Number(quantity ?? 1)
    if (!Number.isFinite(quantityNumber) || quantityNumber <= 0) {
      return res.status(400).json({ message: 'Quantity must be a positive number' })
    }

    let cart = await Cart.findOne({ user: req.userId })
    if (!cart) {
      cart = new Cart({ user: req.userId, items: [] })
    }

    const existing = cart.items.find((item) => String(item.product) === String(productId))
    if (existing) {
      existing.quantity += quantityNumber
    } else {
      cart.items.push({ product: productId, quantity: quantityNumber })
    }

    await cart.save()
    await cart.populate('items.product')

    const items = mapCartItems(cart)
    return res.json({ items })
  } catch (error) {
    return next(error)
  }
}

export async function updateCartItem(req, res, next) {
  try {
    const { productId, quantity } = req.body || {}

    if (!productId) {
      return res.status(400).json({ message: 'productId is required' })
    }

    const quantityNumber = Number(quantity)
    if (!Number.isFinite(quantityNumber)) {
      return res.status(400).json({ message: 'Quantity must be a valid number' })
    }

    const cart = await Cart.findOne({ user: req.userId })
    if (!cart) {
      return res.json({ items: [] })
    }

    const index = cart.items.findIndex((item) => String(item.product) === String(productId))
    if (index === -1) {
      await cart.populate('items.product')
      return res.json({ items: mapCartItems(cart) })
    }

    if (quantityNumber <= 0) {
      cart.items.splice(index, 1)
    } else {
      cart.items[index].quantity = quantityNumber
    }

    await cart.save()
    await cart.populate('items.product')

    const items = mapCartItems(cart)
    return res.json({ items })
  } catch (error) {
    return next(error)
  }
}

export async function removeCartItem(req, res, next) {
  try {
    const { productId } = req.params

    if (!productId) {
      return res.status(400).json({ message: 'productId is required' })
    }

    const cart = await Cart.findOne({ user: req.userId })
    if (!cart) {
      return res.json({ items: [] })
    }

    cart.items = cart.items.filter((item) => String(item.product) !== String(productId))

    await cart.save()
    await cart.populate('items.product')

    const items = mapCartItems(cart)
    return res.json({ items })
  } catch (error) {
    return next(error)
  }
}
