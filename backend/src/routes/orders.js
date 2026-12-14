const router = require('express').Router();
const Order = require('../models/Order');
const Product = require('../models/Product');
const { protect, adminOnly } = require('../middleware/auth');

router.post('/', protect, async (req, res, next) => {
  try {
    const { items, shipping } = req.body;
    if (!items?.length || !shipping?.name || !shipping?.phone || !shipping?.address || !shipping?.city) {
      return res.status(400).json({ message: 'Please complete your shipping details and cart.' });
    }
    const orderItems = [];
    for (const item of items) {
      const product = await Product.findById(item.productId);
      if (!product) return res.status(400).json({ message: 'A product in your cart is no longer available.' });
      const quantity = Math.max(1, Math.min(Number(item.quantity) || 1, 20));
      if (product.stock < quantity) return res.status(400).json({ message: `${product.name} has only ${product.stock} left.` });
      orderItems.push({ product: product._id, name: product.name, image: product.image, price: product.price, quantity });
      product.stock -= quantity;
      await product.save();
    }
    const total = orderItems.reduce((sum, item) => sum + item.price * item.quantity, 0);
    const order = await Order.create({ user: req.user._id, items: orderItems, shipping: { ...shipping, email: req.user.email }, total });
    res.status(201).json({ order });
  } catch (e) { next(e); }
});
router.get('/mine', protect, async (req, res, next) => {
  try { res.json({ orders: await Order.find({ user: req.user._id }).sort({ createdAt: -1 }) }); } catch (e) { next(e); }
});
router.get('/', protect, adminOnly, async (req, res, next) => {
  try { res.json({ orders: await Order.find().populate('user', 'name email').sort({ createdAt: -1 }) }); } catch (e) { next(e); }
});
router.patch('/:id/status', protect, adminOnly, async (req, res, next) => {
  try {
    const allowed = ['Placed', 'Processing', 'Shipped', 'Delivered', 'Cancelled'];
    if (!allowed.includes(req.body.status)) return res.status(400).json({ message: 'Invalid order status.' });
    const order = await Order.findByIdAndUpdate(req.params.id, { status: req.body.status }, { new: true });
    if (!order) return res.status(404).json({ message: 'Order not found.' });
    res.json({ order });
  } catch (e) { next(e); }
});
module.exports = router;
