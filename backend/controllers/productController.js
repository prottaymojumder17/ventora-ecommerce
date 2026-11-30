const Product = require('../models/Product');

const recalculateProductRating = product => {
  const reviews = Array.isArray(product.reviews) ? product.reviews : [];
  product.numReviews = reviews.length;

  if (reviews.length === 0) {
    product.rating = 0;
  } else {
    const total = reviews.reduce(
      (acc, item) => acc + (Number(item.rating) || 0),
      0
    );
    product.rating = Number((total / reviews.length).toFixed(1));
  }
};

// @desc    Create a new product
const createProduct = async (req, res, next) => {
  try {
    const {
      name,
      description,
      price,
      discountPrice,
      wholesalePrice,
      category,
      subCategory,
      exclusiveToShop,
      brand,
      sku,
      stock,
      status,
      isFeatured,
      tags,
      seoTitle,
      seoSlug,
      seoDescription,
      images,
      sizes,
      colors
    } = req.body || {};

    if (
      !name ||
      !description ||
      price === undefined ||
      price === null ||
      price === '' ||
      !category ||
      stock === undefined ||
      stock === null ||
      stock === ''
    ) {
      return res.status(400).json({
        success: false,
        message: 'Please provide all required fields'
      });
    }

    const baseSlug = (seoSlug || name)
      .toLowerCase()
      .trim()
      .replace(/[^a-z0-9]+/g, '-')
      .replace(/^-+|-+$/g, '');
    const slug = `${baseSlug || 'product'}-${Date.now()}`;

    const product = await Product.create({
      name: name.trim(),
      slug,
      description: description.trim(),
      price: Number(price),
      discountPrice: Number(discountPrice) || 0,
      wholesalePrice: Number(wholesalePrice) || 0,
      category,
      subCategory: typeof subCategory === 'string' ? subCategory.trim() : '',
      exclusiveToShop: Boolean(exclusiveToShop),
      brand: brand || 'Ventora',
      sku: sku ? sku.trim() : undefined,
      stock: Number(stock),
      status: status || 'active',
      isActive: status ? status === 'active' : true,
      isFeatured: Boolean(isFeatured),
      tags: Array.isArray(tags) ? tags : [],
      seoTitle: seoTitle || '',
      seoSlug: seoSlug || '',
      seoDescription: seoDescription || '',
      images: Array.isArray(images) ? images : [],
      sizes: Array.isArray(sizes) ? sizes : [],
      colors: Array.isArray(colors) ? colors : []
    });

    res.status(201).json({ success: true, product });
  } catch (error) {
    if (error.code === 11000) {
      return res
        .status(400)
        .json({ success: false, message: 'Duplicate field value' });
    }
    next(error);
  }
};

// @desc    Update a product
const updateProduct = async (req, res, next) => {
  try {
    const product = await Product.findById(req.params.id);
    if (!product) {
      return res
        .status(404)
        .json({ success: false, message: 'Product not found' });
    }

    const allowedFields = [
      'name',
      'description',
      'price',
      'discountPrice',
      'wholesalePrice',
      'category',
      'subCategory',
      'exclusiveToShop',
      'brand',
      'sku',
      'stock',
      'status',
      'isFeatured',
      'isActive',
      'tags',
      'seoTitle',
      'seoSlug',
      'seoDescription',
      'images',
      'sizes',
      'colors'
    ];

    allowedFields.forEach(field => {
      if (req.body[field] !== undefined) {
        product[field] =
          field === 'subCategory' && typeof req.body[field] === 'string'
            ? req.body[field].trim()
            : req.body[field];
      }
    });

    if (req.body.status !== undefined) {
      product.isActive = req.body.status === 'active';
    }

    const updatedProduct = await product.save();
    const populatedProduct = await Product.findById(
      updatedProduct._id
    ).populate('category', 'name slug');

    res
      .status(200)
      .json({ success: true, product: populatedProduct || updatedProduct });
  } catch (error) {
    next(error);
  }
};

// @desc    Get all products
const getProducts = async (req, res, next) => {
  try {
    const products = await Product.find({ isActive: { $ne: false } }).populate(
      'category',
      'name slug'
    );
    res.status(200).json({ success: true, count: products.length, products });
  } catch (error) {
    next(error);
  }
};

// @desc    Get single product by ID
const getProductById = async (req, res, next) => {
  try {
    const product = await Product.findById(req.params.id).populate(
      'category',
      'name slug'
    );
    if (!product) {
      return res
        .status(404)
        .json({ success: false, message: 'Product not found' });
    }
    res.status(200).json({ success: true, product });
  } catch (error) {
    next(error);
  }
};

// @desc    Get product by slug
const getProductBySlug = async (req, res, next) => {
  try {
    const product = await Product.findOne({ slug: req.params.slug }).populate(
      'category',
      'name slug'
    );
    if (!product) {
      return res
        .status(404)
        .json({ success: false, message: 'Product not found' });
    }
    res.status(200).json({ success: true, product });
  } catch (error) {
    next(error);
  }
};

// @desc    Create new review
const createProductReview = async (req, res, next) => {
  try {
    const { rating, comment } = req.body;
    const numericRating = Number(rating);

    if (!numericRating || numericRating < 1 || numericRating > 5) {
      return res
        .status(400)
        .json({ success: false, message: 'Rating must be between 1 and 5' });
    }

    const product = await Product.findById(req.params.id);
    if (!product) {
      return res
        .status(404)
        .json({ success: false, message: 'Product not found' });
    }

    if (!Array.isArray(product.reviews)) {
      product.reviews = [];
    }

    const alreadyReviewed = product.reviews.find(
      r => r.user && r.user.toString() === req.user._id.toString()
    );
    if (alreadyReviewed) {
      return res
        .status(400)
        .json({ success: false, message: 'Product already reviewed' });
    }

    const review = {
      name: req.user.name,
      rating: numericRating,
      comment: String(comment || '').trim(),
      user: req.user._id
    };

    product.reviews.push(review);
    recalculateProductRating(product);
    await product.save();

    const updatedProduct = await Product.findById(product._id).populate(
      'category',
      'name slug'
    );

    res.status(201).json({
      success: true,
      message: 'Review added',
      product: updatedProduct || product
    });
  } catch (error) {
    next(error);
  }
};

// @desc    Admin: Get all reviews across all products
const getAllAdminReviews = async (req, res, next) => {
  try {
    const products = await Product.find({})
      .select('name slug images category subCategory rating numReviews reviews')
      .populate('category', 'name')
      .populate('reviews.user', 'name email');

    const reviews = [];

    products.forEach(prod => {
      const prodReviews = Array.isArray(prod.reviews) ? prod.reviews : [];
      prodReviews.forEach(rev => {
        const reviewerUser =
          rev.user && typeof rev.user === 'object' ? rev.user : null;

        reviews.push({
          _id: rev._id,
          productId: prod._id,
          productName: prod.name,
          productSlug: prod.slug,
          productImage: prod.images?.[0] || '',
          categoryName:
            typeof prod.category === 'object'
              ? prod.category?.name || ''
              : prod.category || '',
          subCategoryName: prod.subCategory || '',
          userId: reviewerUser?._id || rev.user || '',
          userName: rev.name || reviewerUser?.name || 'Customer',
          userEmail: reviewerUser?.email || '',
          rating: Number(rev.rating) || 0,
          comment: rev.comment || '',
          createdAt: rev.createdAt || null
        });
      });
    });

    reviews.sort(
      (a, b) =>
        new Date(b.createdAt || 0).getTime() -
        new Date(a.createdAt || 0).getTime()
    );

    res.status(200).json({
      success: true,
      count: reviews.length,
      reviews
    });
  } catch (error) {
    next(error);
  }
};

// @desc    Admin: Delete a specific review from a product
const deleteProductReview = async (req, res, next) => {
  try {
    const { productId, reviewId } = req.params;
    const product = await Product.findById(productId);
    if (!product) {
      return res
        .status(404)
        .json({ success: false, message: 'Product not found' });
    }

    const beforeCount = Array.isArray(product.reviews)
      ? product.reviews.length
      : 0;
    product.reviews = (product.reviews || []).filter(
      r => r._id.toString() !== reviewId.toString()
    );

    if (product.reviews.length === beforeCount) {
      return res
        .status(404)
        .json({ success: false, message: 'Review not found' });
    }

    recalculateProductRating(product);
    await product.save();

    res.status(200).json({
      success: true,
      message: 'Review deleted',
      rating: product.rating,
      numReviews: product.numReviews
    });
  } catch (error) {
    next(error);
  }
};

// @desc    Delete a product
const deleteProduct = async (req, res, next) => {
  try {
    const product = await Product.findById(req.params.id);
    if (!product) {
      return res
        .status(404)
        .json({ success: false, message: 'Product not found' });
    }
    await product.deleteOne();
    res.json({ success: true, message: 'Product removed' });
  } catch (error) {
    next(error);
  }
};

module.exports = {
  createProduct,
  updateProduct,
  getProducts,
  getProductById,
  getProductBySlug,
  createProductReview,
  getAllAdminReviews,
  deleteProductReview,
  deleteProduct
};
