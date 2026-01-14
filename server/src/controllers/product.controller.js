import Product from '../models/Product.js'

export async function listProducts(req, res, next) {
  try {
    const {
      category,
      subcategory,
      q,
      featured,
      inStock,
      page: pageParam,
      limit: limitParam,
    } = req.query

    const filter = {}

    if (category && category !== 'all') {
      filter.category = category
    }
    if (subcategory) {
      filter.subcategory = subcategory
    }
    if (featured === 'true') {
      filter.featured = true
    }
    if (typeof inStock === 'string') {
      if (inStock === 'true') filter.inStock = true
      if (inStock === 'false') filter.inStock = false
    }

    const page = Math.max(1, parseInt(pageParam, 10) || 1)
    const limit = Math.min(100, Math.max(1, parseInt(limitParam, 10) || 60))
    const skip = (page - 1) * limit

    let query = Product.find(filter)

    if (q) {
      query = query.find({ $text: { $search: q } })
    }

    query = query.sort({ createdAt: -1 }).skip(skip).limit(limit)

    const [products, total] = await Promise.all([
      query.exec(),
      Product.countDocuments(filter),
    ])

    return res.json({ products, total, page, limit })
  } catch (error) {
    return next(error)
  }
}

export async function searchProductsLive(req, res, next) {
  try {
    const { q } = req.query
    const term = typeof q === 'string' ? q.trim() : ''

    if (!term) {
      return res.json({ products: [] })
    }

    const filter = {
      $or: [
        { name: { $regex: term, $options: 'i' } },
        { brand: { $regex: term, $options: 'i' } },
        { category: { $regex: term, $options: 'i' } },
      ],
    }

    const rawProducts = await Product.find(filter)
      .select('name price imageUrl averageRating ratingCount category brand')
      .limit(10)
      .lean()
      .exec()

    const products = rawProducts.map((product) => ({
      _id: product._id,
      name: product.name,
      price: product.price,
      thumbnail: product.imageUrl,
      averageRating: product.averageRating ?? 0,
      ratingCount: product.ratingCount ?? 0,
      category: product.category,
      brand: product.brand,
    }))

    return res.json({ products })
  } catch (error) {
    return next(error)
  }
}

export async function getProductById(req, res, next) {
  try {
    const { id } = req.params
    const product = await Product.findById(id)
    if (!product) {
      return res.status(404).json({ message: 'Product not found' })
    }
    return res.json({ product })
  } catch (error) {
    return next(error)
  }
}

export async function createProduct(req, res, next) {
  try {
    const {
      name,
      description,
      price,
      category,
      subcategory,
      tags,
      imageUrl,
      featured,
      inStock,
    } = req.body || {}

    if (!name || typeof name !== 'string') {
      return res.status(400).json({ message: 'Product name is required' })
    }
    if (!category || typeof category !== 'string') {
      return res.status(400).json({ message: 'Product category is required' })
    }

    const priceNumber = Number(price)
    if (!Number.isFinite(priceNumber) || priceNumber < 0) {
      return res.status(400).json({ message: 'Valid product price is required' })
    }

    let tagsArray = []
    if (Array.isArray(tags)) {
      tagsArray = tags
        .filter((tag) => typeof tag === 'string' && tag.trim())
        .map((tag) => tag.trim())
    } else if (typeof tags === 'string') {
      tagsArray = tags
        .split(',')
        .map((tag) => tag.trim())
        .filter(Boolean)
    }

    const product = await Product.create({
      name: name.trim(),
      description: typeof description === 'string' ? description : '',
      price: priceNumber,
      category,
      subcategory: typeof subcategory === 'string' ? subcategory : '',
      tags: tagsArray,
      imageUrl: typeof imageUrl === 'string' ? imageUrl : '',
      featured: Boolean(featured),
      inStock: inStock === undefined ? true : Boolean(inStock),
    })

    return res.status(201).json({ product })
  } catch (error) {
    return next(error)
  }
}

export async function updateProduct(req, res, next) {
  try {
    const { id } = req.params
    const {
      name,
      description,
      price,
      category,
      subcategory,
      tags,
      imageUrl,
      featured,
      inStock,
    } = req.body || {}

    const updates = {}

    if (typeof name === 'string' && name.trim()) updates.name = name.trim()
    if (typeof description === 'string') updates.description = description

    if (price !== undefined) {
      const priceNumber = Number(price)
      if (!Number.isFinite(priceNumber) || priceNumber < 0) {
        return res.status(400).json({ message: 'Price must be a non-negative number' })
      }
      updates.price = priceNumber
    }

    if (typeof category === 'string' && category) updates.category = category
    if (typeof subcategory === 'string') updates.subcategory = subcategory

    if (tags !== undefined) {
      if (Array.isArray(tags)) {
        updates.tags = tags
          .filter((tag) => typeof tag === 'string' && tag.trim())
          .map((tag) => tag.trim())
      } else if (typeof tags === 'string') {
        updates.tags = tags
          .split(',')
          .map((tag) => tag.trim())
          .filter(Boolean)
      } else {
        updates.tags = []
      }
    }

    if (typeof imageUrl === 'string') updates.imageUrl = imageUrl
    if (typeof featured === 'boolean') updates.featured = featured
    if (typeof inStock === 'boolean') updates.inStock = inStock

    const product = await Product.findByIdAndUpdate(id, updates, {
      new: true,
      runValidators: true,
    })

    if (!product) {
      return res.status(404).json({ message: 'Product not found' })
    }

    return res.json({ product })
  } catch (error) {
    return next(error)
  }
}

export async function deleteProduct(req, res, next) {
  try {
    const { id } = req.params
    const product = await Product.findByIdAndDelete(id)
    if (!product) {
      return res.status(404).json({ message: 'Product not found' })
    }
    return res.json({ message: 'Product deleted' })
  } catch (error) {
    return next(error)
  }
}

export async function rateProduct(req, res, next) {
  try {
    const { id } = req.params
    const { value, rating } = req.body || {}

    const numeric = Number(value ?? rating)
    if (!Number.isFinite(numeric) || numeric < 1 || numeric > 5) {
      return res.status(400).json({ message: 'Rating must be between 1 and 5' })
    }

    if (!req.userId) {
      return res.status(401).json({ message: 'Not authenticated' })
    }

    const product = await Product.findById(id)
    if (!product) {
      return res.status(404).json({ message: 'Product not found' })
    }

    if (!Array.isArray(product.ratings)) {
      product.ratings = []
    }

    const userId = String(req.userId)
    const existing = product.ratings.find((entry) => String(entry.user) === userId)

    if (existing) {
      existing.value = numeric
    } else {
      product.ratings.push({ user: req.userId, value: numeric })
    }

    const ratingCount = product.ratings.length
    const total = product.ratings.reduce((sum, entry) => sum + (entry.value || 0), 0)

    product.ratingCount = ratingCount
    product.averageRating = ratingCount ? total / ratingCount : 0

    await product.save()

    return res.json({
      product: {
        _id: product.id,
        averageRating: product.averageRating,
        ratingCount: product.ratingCount,
      },
    })
  } catch (error) {
    return next(error)
  }
}
