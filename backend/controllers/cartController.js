const mongoose = require('mongoose');
const Cart = require('../models/Cart');
const Product = require('../models/Product');

const formatCart = cart => ({
  success: true,
  cartItems: cart.items.map(item => ({
    _id: item.productId.toString(),
    id: item.productId.toString(),
    productId: item.productId.toString(),
    name: item.name,
    price: item.price,
    images: item.images || [],
    quantity: item.quantity,
    selectedSize: item.selectedSize,
    selectedColor: item.selectedColor,
    size: item.selectedSize,
    color: item.selectedColor
  }))
});

// GET USER CART
const getCart = async (req, res, next) => {
  try {
    const cart = await Cart.findOne({
      user: req.user._id
    });

    res.status(200).json(formatCart(cart || { items: [] }));
  } catch (error) {
    next(error);
  }
};

// ADD PRODUCT TO CART
const addToCart = async (req, res, next) => {
  try {
    const {
      productId,
      quantity = 1,
      selectedSize = null,
      selectedColor = null
    } = req.body;

    if (!mongoose.isValidObjectId(productId)) {
      return res.status(400).json({
        success: false,
        message: 'Invalid product ID'
      });
    }

    const qty = Number(quantity);

    if (!Number.isInteger(qty) || qty < 1 || qty > 99) {
      return res.status(400).json({
        success: false,
        message: 'Invalid quantity'
      });
    }

    const product = await Product.findOne({
      _id: productId,
      isActive: true,
      status: 'active'
    });

    if (!product) {
      return res.status(404).json({
        success: false,
        message: 'Product is unavailable'
      });
    }

    if (selectedSize && !product.sizes.includes(selectedSize)) {
      return res.status(400).json({
        success: false,
        message: 'Invalid product size'
      });
    }

    if (selectedColor && !product.colors.includes(selectedColor)) {
      return res.status(400).json({
        success: false,
        message: 'Invalid product color'
      });
    }

    const cart = await Cart.findOneAndUpdate(
      { user: req.user._id },
      {
        $setOnInsert: {
          user: req.user._id,
          items: []
        }
      },
      {
        new: true,
        upsert: true,
        setDefaultsOnInsert: true
      }
    );

    const index = cart.items.findIndex(
      item =>
        item.productId.toString() === productId &&
        (item.selectedSize || null) === (selectedSize || null) &&
        (item.selectedColor || null) === (selectedColor || null)
    );

    const newQuantity = index >= 0 ? cart.items[index].quantity + qty : qty;

    if (newQuantity > product.stock) {
      return res.status(400).json({
        success: false,
        message: `Only ${product.stock} items available in stock`
      });
    }

    if (newQuantity > 99) {
      return res.status(400).json({
        success: false,
        message: 'Maximum quantity is 99'
      });
    }

    if (index >= 0) {
      cart.items[index].quantity = newQuantity;
      cart.items[index].price = product.price;
      cart.items[index].name = product.name;
      cart.items[index].images = product.images || [];
    } else {
      cart.items.push({
        productId: product._id,
        name: product.name,
        price: product.price,
        images: product.images || [],
        quantity: qty,
        selectedSize,
        selectedColor
      });
    }

    await cart.save();

    res.status(200).json({
      message: 'Product added to cart',
      ...formatCart(cart)
    });
  } catch (error) {
    next(error);
  }
};

// UPDATE QUANTITY
const updateCartItem = async (req, res, next) => {
  try {
    const {
      productId,
      quantity,
      selectedSize = null,
      selectedColor = null
    } = req.body;

    if (!mongoose.isValidObjectId(productId)) {
      return res.status(400).json({
        success: false,
        message: 'Invalid product ID'
      });
    }

    const qty = Number(quantity);

    if (!Number.isInteger(qty) || qty < 1 || qty > 99) {
      return res.status(400).json({
        success: false,
        message: 'Invalid quantity'
      });
    }

    const cart = await Cart.findOne({
      user: req.user._id
    });

    if (!cart) {
      return res.status(404).json({
        success: false,
        message: 'Cart not found'
      });
    }

    const item = cart.items.find(
      item =>
        item.productId.toString() === productId &&
        (item.selectedSize || null) === (selectedSize || null) &&
        (item.selectedColor || null) === (selectedColor || null)
    );

    if (!item) {
      return res.status(404).json({
        success: false,
        message: 'Cart item not found'
      });
    }

    const product = await Product.findById(productId);

    if (!product || !product.isActive || product.status !== 'active') {
      return res.status(400).json({
        success: false,
        message: 'Product is unavailable'
      });
    }

    if (qty > product.stock) {
      return res.status(400).json({
        success: false,
        message: `Only ${product.stock} items available`
      });
    }

    item.quantity = qty;
    item.price = product.price;
    item.name = product.name;
    item.images = product.images || [];

    await cart.save();

    res.json({
      message: 'Cart updated successfully',
      ...formatCart(cart)
    });
  } catch (error) {
    next(error);
  }
};

// REMOVE PRODUCT
const removeCartItem = async (req, res, next) => {
  try {
    const { productId, selectedSize = null, selectedColor = null } = req.body;

    if (!mongoose.isValidObjectId(productId)) {
      return res.status(400).json({
        success: false,
        message: 'Invalid product ID'
      });
    }

    const cart = await Cart.findOne({
      user: req.user._id
    });

    if (!cart) {
      return res.json({
        success: true,
        cartItems: []
      });
    }

    cart.items = cart.items.filter(
      item =>
        !(
          item.productId.toString() === productId &&
          (item.selectedSize || null) === (selectedSize || null) &&
          (item.selectedColor || null) === (selectedColor || null)
        )
    );

    await cart.save();

    res.json({
      message: 'Product removed successfully',
      ...formatCart(cart)
    });
  } catch (error) {
    next(error);
  }
};

// CLEAR CART
const clearCart = async (req, res, next) => {
  try {
    const cart = await Cart.findOne({
      user: req.user._id
    });

    if (cart) {
      cart.items = [];
      await cart.save();
    }

    res.json({
      success: true,
      message: 'Cart cleared successfully',
      cartItems: []
    });
  } catch (error) {
    next(error);
  }
};

module.exports = {
  getCart,
  addToCart,
  updateCartItem,
  removeCartItem,
  clearCart
};
