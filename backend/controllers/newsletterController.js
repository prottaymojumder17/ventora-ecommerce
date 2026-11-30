const mongoose = require('mongoose');

// Simple schema for subscribers
const subscriberSchema = new mongoose.Schema(
  {
    email: { type: String, required: true, unique: true }
  },
  { timestamps: true }
);

const Subscriber =
  mongoose.models.Subscriber || mongoose.model('Subscriber', subscriberSchema);

// @desc    Subscribe to newsletter
// @route   POST /api/newsletter
// @access  Public
const subscribeNewsletter = async (req, res, next) => {
  try {
    const { email } = req.body;
    if (!email)
      return res
        .status(400)
        .json({ success: false, message: 'Email is required' });

    const existing = await Subscriber.findOne({ email });
    if (existing)
      return res
        .status(400)
        .json({ success: false, message: 'Already subscribed' });

    await Subscriber.create({ email });
    res.status(201).json({ success: true, message: 'Subscribed successfully' });
  } catch (error) {
    next(error);
  }
};

module.exports = { subscribeNewsletter };
