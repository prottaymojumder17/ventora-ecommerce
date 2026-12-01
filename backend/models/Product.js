const mongoose = require('mongoose');

const reviewSchema = mongoose.Schema(
  {
    name: { type: String, required: true },
    rating: { type: Number, required: true },
    comment: { type: String, required: true },
    user: {
      type: mongoose.Schema.Types.ObjectId,
      required: true,
      ref: 'User'
    }
  },
  { timestamps: true }
);

const variantSchema = mongoose.Schema(
  {
    size: { type: String, trim: true, default: 'Default' },
    color: { type: String, trim: true, default: 'Default' },
    stock: { type: Number, default: 0, min: 0 },
    sku: { type: String, trim: true, default: '' }
  },
  { _id: false }
);

const productSchema = new mongoose.Schema(
  {
    name: {
      type: String,
      required: true,
      trim: true
    },

    slug: {
      type: String,
      required: true,
      unique: true,
      lowercase: true
    },

    sku: {
      type: String,
      trim: true
    },

    brand: {
      type: String,
      trim: true,
      default: 'Ventora'
    },

    description: {
      type: String,
      required: true
    },

    price: {
      type: Number,
      required: true,
      min: 0
    },

    discountPrice: {
      type: Number,
      default: 0,
      min: 0
    },

    wholesalePrice: {
      type: Number,
      default: 0,
      min: 0
    },

    category: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Category',
      required: true
    },

    subCategory: {
      type: String,
      trim: true,
      default: ''
    },

    exclusiveToShop: {
      type: Boolean,
      default: false
    },

    images: {
      type: [String],
      default: []
    },

    sizes: {
      type: [String],
      default: []
    },

    colors: {
      type: [String],
      default: []
    },

    variants: {
      type: [variantSchema],
      default: []
    },

    tags: {
      type: [String],
      default: []
    },

    stock: {
      type: Number,
      required: true,
      min: 0,
      default: 0
    },

    status: {
      type: String,
      enum: ['active', 'draft', 'inactive'],
      default: 'active'
    },

    isFeatured: {
      type: Boolean,
      default: false
    },

    isActive: {
      type: Boolean,
      default: true
    },

    seoTitle: {
      type: String,
      trim: true,
      default: ''
    },

    seoSlug: {
      type: String,
      trim: true,
      default: ''
    },

    seoDescription: {
      type: String,
      trim: true,
      default: ''
    },

    reviews: [reviewSchema],

    rating: {
      type: Number,
      default: 0
    },

    numReviews: {
      type: Number,
      default: 0
    }
  },
  { timestamps: true }
);

module.exports = mongoose.model('Product', productSchema);

