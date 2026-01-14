import mongoose from 'mongoose'
import Wishlist from '../models/Wishlist.js'
import Product from '../models/Product.js'

function mapWishlistItems(wishlist) {
  if (!wishlist || !Array.isArray(wishlist.products)) {
    return []
  }

  return wishlist.products.map((product) => ({
    id: product.id,
    _id: product._id,
    name: product.name,
    price: product.price,
    category: product.category,
    imageUrl: product.imageUrl,
    description: product.description,
    inStock: product.inStock,
    featured: product.featured,
    averageRating: product.averageRating,
    ratingCount: product.ratingCount,
  }))
}

export async function getWishlist(req, res, next) {
  try {
    const wishlist = await Wishlist.findOne({ user: req.userId })
      .populate('products')
      .exec()

    const products = mapWishlistItems(wishlist)
    return res.json({ products })
  } catch (error) {
    return next(error)
  }
}

export async function addToWishlist(req, res, next) {
  try {
    const { productId } = req.body || {}

    if (!productId) {
      return res.status(400).json({ message: 'productId is required' })
    }

    // Verify product exists
    const product = await Product.findById(productId)
    if (!product) {
      return res.status(404).json({ message: 'Product not found' })
    }

    let wishlist = await Wishlist.findOne({ user: req.userId })
    if (!wishlist) {
      wishlist = new Wishlist({ user: req.userId, products: [] })
    }

    // Check if product is already in wishlist
    const productObjectId = new mongoose.Types.ObjectId(productId)
    if (wishlist.products.some((p) => p.toString() === productId)) {
      return res.status(400).json({ message: 'Product already in wishlist' })
    }

    wishlist.products.push(productObjectId)
    await wishlist.save()

    await wishlist.populate('products')
    const products = mapWishlistItems(wishlist)

    return res.json({ products, message: 'Product added to wishlist' })
  } catch (error) {
    return next(error)
  }
}

export async function removeFromWishlist(req, res, next) {
  try {
    const { productId } = req.body || {}

    if (!productId) {
      return res.status(400).json({ message: 'productId is required' })
    }

    const wishlist = await Wishlist.findOne({ user: req.userId })
    if (!wishlist) {
      return res.status(404).json({ message: 'Wishlist not found' })
    }

    wishlist.products = wishlist.products.filter(
      (p) => p.toString() !== productId,
    )
    await wishlist.save()

    await wishlist.populate('products')
    const products = mapWishlistItems(wishlist)

    return res.json({ products, message: 'Product removed from wishlist' })
  } catch (error) {
    return next(error)
  }
}

export async function clearWishlist(req, res, next) {
  try {
    const wishlist = await Wishlist.findOneAndUpdate(
      { user: req.userId },
      { products: [] },
      { new: true },
    )

    return res.json({ products: [], message: 'Wishlist cleared' })
  } catch (error) {
    return next(error)
  }
}

