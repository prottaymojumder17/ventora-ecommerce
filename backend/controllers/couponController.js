const Coupon = require('../models/Coupon');

const createCoupon = async (req, res, next) => {
  try {
    const {
      code,
      discountType,
      discountAmount,
      minOrderAmount,
      usageLimit,
      expiryDate
    } = req.body;

    const cleanCode = String(code || '')
      .trim()
      .toUpperCase();
    if (!cleanCode) {
      return res
        .status(400)
        .json({ success: false, message: 'Coupon code is required' });
    }

    const existingCoupon = await Coupon.findOne({ code: cleanCode });
    if (existingCoupon) {
      return res
        .status(400)
        .json({ success: false, message: 'Coupon code already exists' });
    }

    const coupon = await Coupon.create({
      code: cleanCode,
      discountType,
      discountAmount: Number(discountAmount),
      minOrderAmount: Number(minOrderAmount) || 0,
      usageLimit: Number(usageLimit) || 0,
      expiryDate,
      isActive: true
    });

    res.status(201).json({ success: true, coupon });
  } catch (error) {
    next(error);
  }
};

const getCoupons = async (req, res, next) => {
  try {
    const coupons = await Coupon.find({}).sort({ createdAt: -1 });
    res.status(200).json({ success: true, coupons });
  } catch (error) {
    next(error);
  }
};

// @desc    Get active non-expired coupons for user profile & storefront
const getActiveCoupons = async (req, res, next) => {
  try {
    const now = new Date();
    const coupons = await Coupon.find({
      isActive: { $ne: false },
      $or: [
        { expiryDate: { $exists: false } },
        { expiryDate: null },
        { expiryDate: { $gte: now } }
      ]
    }).sort({ createdAt: -1 });

    const activeCoupons = coupons.filter(c => {
      if (
        Number(c.usageLimit) > 0 &&
        Number(c.usedCount || 0) >= Number(c.usageLimit)
      ) {
        return false;
      }
      return true;
    });

    res.status(200).json({ success: true, coupons: activeCoupons });
  } catch (error) {
    next(error);
  }
};

const deleteCoupon = async (req, res, next) => {
  try {
    const coupon = await Coupon.findById(req.params.id);
    if (coupon) {
      await coupon.deleteOne();
      res.status(200).json({ success: true, message: 'Coupon deleted' });
    } else {
      res.status(404).json({ success: false, message: 'Coupon not found' });
    }
  } catch (error) {
    next(error);
  }
};

const verifyCoupon = async (req, res, next) => {
  try {
    const { code, cartTotal } = req.body;
    const cleanCode = String(code || '')
      .trim()
      .toUpperCase();

    const coupon = await Coupon.findOne({
      code: cleanCode,
      isActive: { $ne: false }
    });
    if (!coupon) {
      return res
        .status(404)
        .json({ success: false, message: 'Invalid coupon code' });
    }
    if (coupon.expiryDate && new Date(coupon.expiryDate) < new Date()) {
      return res
        .status(400)
        .json({ success: false, message: 'Coupon has expired' });
    }
    if (
      Number(coupon.usageLimit) > 0 &&
      Number(coupon.usedCount || 0) >= Number(coupon.usageLimit)
    ) {
      return res
        .status(400)
        .json({ success: false, message: 'Coupon usage limit reached' });
    }
    if (Number(cartTotal) < Number(coupon.minOrderAmount || 0)) {
      return res.status(400).json({
        success: false,
        message: `Minimum order amount is ৳${coupon.minOrderAmount}`
      });
    }

    let discount = 0;
    if (coupon.discountType === 'percentage') {
      discount = (Number(cartTotal) * Number(coupon.discountAmount)) / 100;
    } else {
      discount = Number(coupon.discountAmount);
    }

    res.status(200).json({ success: true, discount, coupon });
  } catch (error) {
    next(error);
  }
};

module.exports = {
  createCoupon,
  getCoupons,
  getActiveCoupons,
  deleteCoupon,
  verifyCoupon
};
