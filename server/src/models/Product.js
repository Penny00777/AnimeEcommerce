import mongoose from 'mongoose'

const productSchema = new mongoose.Schema(
  {
    name: { type: String, required: true, trim: true },
    description: { type: String, default: '' },
    price: { type: Number, required: true, min: 0 },
    category: {
      type: String,
      enum: ['anime', 'marvel', 'cartoons', 'gods', 'mythology', 'accessories'],
      required: true,
    },
    subcategory: { type: String, default: '' },
    brand: { type: String, default: '' },
    tags: [{ type: String }],
    imageUrl: { type: String, default: '' },
    featured: { type: Boolean, default: false },
    inStock: { type: Boolean, default: true },
    ratings: [
      {
        user: { type: mongoose.Schema.Types.ObjectId, ref: 'User' },
        value: { type: Number, min: 1, max: 5 },
      },
    ],
    averageRating: { type: Number, default: 0 },
    ratingCount: { type: Number, default: 0 },
  },
  { timestamps: true },
)

productSchema.index({ name: 'text', description: 'text', tags: 'text' })
productSchema.index({ name: 1 })
productSchema.index({ brand: 1 })
productSchema.index({ category: 1 })

const Product = mongoose.model('Product', productSchema)

export default Product
