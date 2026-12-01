const Category = require('../models/Category');

const buildSlug = name =>
  name
    .toLowerCase()
    .trim()
    .replace(/ /g, '-')
    .replace(/[^\w-]+/g, '');

// @desc    Create a new category
// @route   POST /api/categories
// @access  Private/Admin
const createCategory = async (req, res, next) => {
  try {
    if (!req.body) {
      return res.status(400).json({
        success: false,
        message: 'Request body is missing'
      });
    }

    const { name, description, image, parentCategory, subCategories } =
      req.body;

    if (!name || !String(name).trim()) {
      return res
        .status(400)
        .json({ success: false, message: 'Category name is required' });
    }

    const cleanName = String(name).trim();
    const slug = buildSlug(cleanName);

    const categoryExists = await Category.findOne({ slug });
    if (categoryExists) {
      return res
        .status(400)
        .json({ success: false, message: 'Category already exists' });
    }

    const category = await Category.create({
      name: cleanName,
      slug,
      description: description || '',
      image: image || '',
      parentCategory: parentCategory || null,
      subCategories: Array.isArray(subCategories) ? subCategories : []
    });

    res.status(201).json({ success: true, category });
  } catch (error) {
    next(error);
  }
};

// @desc    Get all categories
// @route   GET /api/categories
// @access  Public
const getCategories = async (req, res, next) => {
  try {
    const categories = await Category.find({ isActive: true }).sort({
      createdAt: -1
    });
    res.status(200).json({ success: true, categories });
  } catch (error) {
    next(error);
  }
};

// @desc    Update a category
// @route   PUT /api/categories/:id
// @access  Private/Admin
const updateCategory = async (req, res, next) => {
  try {
    const category = await Category.findById(req.params.id);
    if (!category) {
      return res
        .status(404)
        .json({ success: false, message: 'Category not found' });
    }

    const { name, description, image, parentCategory, subCategories } =
      req.body || {};

    if (name !== undefined) {
      const cleanName = String(name).trim();
      if (!cleanName) {
        return res
          .status(400)
          .json({ success: false, message: 'Category name cannot be empty' });
      }

      const nextSlug = buildSlug(cleanName);
      const duplicate = await Category.findOne({
        slug: nextSlug,
        _id: { $ne: category._id }
      });

      if (duplicate) {
        return res.status(400).json({
          success: false,
          message: 'Another category with this name already exists'
        });
      }

      category.name = cleanName;
      category.slug = nextSlug;
    }

    if (description !== undefined) {
      category.description = String(description);
    }

    if (image !== undefined) {
      category.image = String(image);
    }

    if (parentCategory !== undefined) {
      category.parentCategory = parentCategory || null;
    }

    if (Array.isArray(subCategories)) {
      category.subCategories = subCategories;
    }

    const updatedCategory = await category.save();

    res.status(200).json({
      success: true,
      category: updatedCategory
    });
  } catch (error) {
    next(error);
  }
};

// @desc    Delete a category
// @route   DELETE /api/categories/:id
// @access  Private/Admin
const deleteCategory = async (req, res, next) => {
  try {
    const category = await Category.findById(req.params.id);
    if (!category) {
      return res
        .status(404)
        .json({ success: false, message: 'Category not found' });
    }
    await category.deleteOne();
    res.status(200).json({ success: true, message: 'Category deleted' });
  } catch (error) {
    next(error);
  }
};

module.exports = {
  createCategory,
  getCategories,
  updateCategory,
  deleteCategory
};
