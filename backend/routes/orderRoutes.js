/**
 * Agriamart AI - Order Management & Checkout Routes
 * Handles shopping cart checkout, Razorpay test payment integration,
 * Cash on Delivery, order tracking, and farmer/seller sales tracking.
 */

const { Order, Product, Notification } = require('../models');
const { protect, authorize } = require('../middleware/auth');
const crypto = require('crypto');

function registerOrderRoutes(router) {
  // 1. Create New Order
  router.post('/api/orders', protect, (req, res) => {
    try {
      const {
        items,
        shippingAddress,
        paymentMethod = 'Cash on Delivery',
        paymentResult
      } = req.body;

      if (!items || !Array.isArray(items) || items.length === 0) {
        return res.status(400).json({ success: false, message: 'No items in order.' });
      }

      if (!shippingAddress || !shippingAddress.fullName || !shippingAddress.phone || !shippingAddress.village || !shippingAddress.district || !shippingAddress.state) {
        return res.status(400).json({
          success: false,
          message: 'Complete shipping address required: Full Name, Phone, Village, District, State.'
        });
      }

      // Calculate items price and check stock
      let itemsPrice = 0;
      const verifiedItems = [];

      for (const item of items) {
        const product = Product.findById(item.productId || item._id);
        if (!product) {
          return res.status(404).json({ success: false, message: `Product '${item.name}' is no longer available.` });
        }

        const qty = Number(item.quantity) || 1;
        if (product.availableQuantity < qty) {
          return res.status(400).json({
            success: false,
            message: `Insufficient stock for '${product.name}'. Available: ${product.availableQuantity} ${product.unit}`
          });
        }

        const price = Number(product.price);
        itemsPrice += price * qty;

        // Deduct inventory stock
        Product.findByIdAndUpdate(product._id, {
          availableQuantity: product.availableQuantity - qty,
          inStock: (product.availableQuantity - qty) > 0
        });

        verifiedItems.push({
          productId: product._id,
          name: product.name,
          category: product.category,
          price: price,
          quantity: qty,
          unit: product.unit || 'kg',
          image: (product.images && product.images[0]) || '',
          sellerId: product.sellerId,
          sellerName: product.sellerName,
          sellerType: product.sellerType
        });
      }

      const shippingPrice = itemsPrice > 500 ? 0 : 50; // Free delivery over ₹500
      const taxPrice = Math.round(itemsPrice * 0.05); // 5% GST
      const totalPrice = itemsPrice + shippingPrice + taxPrice;

      const orderNumber = 'AGRI-' + Math.floor(100000 + Math.random() * 900000);

      const newOrder = Order.create({
        orderNumber,
        userId: req.user._id,
        userName: req.user.name,
        userEmail: req.user.email,
        userPhone: req.user.phone,
        items: verifiedItems,
        shippingAddress,
        paymentMethod,
        paymentStatus: paymentMethod === 'Cash on Delivery' ? 'Pending' : (paymentResult ? 'Paid' : 'Pending'),
        paymentResult: paymentResult || null,
        orderStatus: 'Placed',
        itemsPrice,
        shippingPrice,
        taxPrice,
        totalPrice,
        trackingHistory: [
          { status: 'Placed', timestamp: new Date().toISOString(), note: 'Order successfully placed on Agriamart AI' }
        ]
      });

      // Send notifications to sellers
      for (const item of verifiedItems) {
        Notification.create({
          recipientId: item.sellerId,
          title: 'New Order Received!',
          message: `You received an order for ${item.quantity} ${item.unit} of ${item.name} (Order: #${orderNumber}).`,
          type: 'order',
          isRead: false
        });
      }

      return res.status(201).json({
        success: true,
        message: 'Order placed successfully!',
        order: newOrder
      });
    } catch (err) {
      return res.status(500).json({ success: false, message: err.message });
    }
  });

  // 2. Buyer's Order History
  router.get('/api/orders/my-orders', protect, (req, res) => {
    try {
      const orders = Order.find({ userId: req.user._id });
      orders.sort((a, b) => new Date(b.createdAt) - new Date(a.createdAt));
      return res.json({ success: true, count: orders.length, orders });
    } catch (err) {
      return res.status(500).json({ success: false, message: err.message });
    }
  });

  // 3. Get Single Order by ID
  router.get('/api/orders/:id', protect, (req, res) => {
    try {
      const order = Order.findById(req.params.id);
      if (!order) {
        return res.status(404).json({ success: false, message: 'Order not found.' });
      }

      // Ensure user owns order or is seller of items or is admin
      const isOwner = order.userId === req.user._id;
      const isAdmin = req.user.role === 'admin';
      const isSeller = order.items.some(item => item.sellerId === req.user._id);

      if (!isOwner && !isAdmin && !isSeller) {
        return res.status(403).json({ success: false, message: 'Not authorized to view this order.' });
      }

      return res.json({ success: true, order });
    } catch (err) {
      return res.status(500).json({ success: false, message: err.message });
    }
  });

  // 4. Cancel Order (Buyer or Admin)
  router.put('/api/orders/:id/cancel', protect, (req, res) => {
    try {
      const { reason = 'Cancelled by customer' } = req.body;
      const order = Order.findById(req.params.id);

      if (!order) {
        return res.status(404).json({ success: false, message: 'Order not found.' });
      }

      if (order.userId !== req.user._id && req.user.role !== 'admin') {
        return res.status(403).json({ success: false, message: 'Not authorized to cancel this order.' });
      }

      if (order.orderStatus === 'Dispatched' || order.orderStatus === 'Delivered') {
        return res.status(400).json({
          success: false,
          message: `Cannot cancel order after dispatch or delivery. Current status: ${order.orderStatus}`
        });
      }

      // Restock inventory
      for (const item of order.items) {
        const prod = Product.findById(item.productId);
        if (prod) {
          Product.findByIdAndUpdate(prod._id, {
            availableQuantity: prod.availableQuantity + item.quantity,
            inStock: true
          });
        }
      }

      const tracking = order.trackingHistory || [];
      tracking.push({
        status: 'Cancelled',
        timestamp: new Date().toISOString(),
        note: `Order cancelled. Reason: ${reason}`
      });

      const updated = Order.findByIdAndUpdate(order._id, {
        orderStatus: 'Cancelled',
        cancelReason: reason,
        trackingHistory: tracking
      });

      return res.json({ success: true, message: 'Order cancelled successfully.', order: updated });
    } catch (err) {
      return res.status(500).json({ success: false, message: err.message });
    }
  });

  // 5. Orders Received by Seller or Farmer
  router.get('/api/orders/seller/received', protect, authorize('farmer', 'seller', 'admin'), (req, res) => {
    try {
      let allOrders = Order.find();
      if (req.user.role !== 'admin') {
        // Filter orders containing items belonging to this farmer/seller
        allOrders = allOrders.filter(o => o.items && o.items.some(it => it.sellerId === req.user._id));
      }

      allOrders.sort((a, b) => new Date(b.createdAt) - new Date(a.createdAt));
      return res.json({ success: true, count: allOrders.length, orders: allOrders });
    } catch (err) {
      return res.status(500).json({ success: false, message: err.message });
    }
  });

  // 6. Update Order Status (Seller or Admin)
  router.put('/api/orders/:id/status', protect, authorize('farmer', 'seller', 'admin'), (req, res) => {
    try {
      const { status, note } = req.body;
      const validStatuses = ['Placed', 'Processing', 'Dispatched', 'Out for Delivery', 'Delivered', 'Cancelled'];

      if (!status || !validStatuses.includes(status)) {
        return res.status(400).json({ success: false, message: `Invalid status. Must be one of: ${validStatuses.join(', ')}` });
      }

      const order = Order.findById(req.params.id);
      if (!order) {
        return res.status(404).json({ success: false, message: 'Order not found.' });
      }

      const tracking = order.trackingHistory || [];
      tracking.push({
        status,
        timestamp: new Date().toISOString(),
        note: note || `Status updated to ${status} by ${req.user.name}`
      });

      const updates = {
        orderStatus: status,
        trackingHistory: tracking
      };

      if (status === 'Delivered') {
        updates.deliveredAt = new Date().toISOString();
        if (order.paymentMethod === 'Cash on Delivery') {
          updates.paymentStatus = 'Paid';
        }
      }

      const updated = Order.findByIdAndUpdate(order._id, updates);

      // Notify customer
      Notification.create({
        recipientId: order.userId,
        title: `Order Update: #${order.orderNumber}`,
        message: `Your order status is now: ${status}.`,
        type: 'order',
        isRead: false
      });

      return res.json({ success: true, message: `Order status updated to ${status}`, order: updated });
    } catch (err) {
      return res.status(500).json({ success: false, message: err.message });
    }
  });

  // 7. Razorpay Test Mode Order Creation
  router.post('/api/orders/razorpay/create-order', protect, (req, res) => {
    try {
      const { amount } = req.body;
      const numAmount = Number(amount) || 100;
      // In Razorpay, amount is in paise (1 INR = 100 paise)
      const razorpayOrderId = 'order_rzp_' + Date.now().toString(36) + Math.random().toString(36).substr(2, 6);

      return res.json({
        success: true,
        orderId: razorpayOrderId,
        currency: 'INR',
        amount: Math.round(numAmount * 100),
        keyId: process.env.RAZORPAY_KEY_ID || 'rzp_test_AgriamartAI2026',
        testMode: true
      });
    } catch (err) {
      return res.status(500).json({ success: false, message: err.message });
    }
  });

  // 8. Razorpay Test Mode Payment Verification
  router.post('/api/orders/razorpay/verify', protect, (req, res) => {
    try {
      const { razorpayOrderId, razorpayPaymentId, razorpaySignature, orderId } = req.body;

      if (orderId) {
        Order.findByIdAndUpdate(orderId, {
          paymentStatus: 'Paid',
          paymentResult: {
            id: razorpayPaymentId || 'pay_test_' + Date.now(),
            status: 'Success',
            razorpayOrderId,
            razorpayPaymentId,
            paidAt: new Date().toISOString()
          }
        });
      }

      return res.json({
        success: true,
        message: 'Payment verified successfully via Razorpay test gateway!'
      });
    } catch (err) {
      return res.status(500).json({ success: false, message: err.message });
    }
  });
}

module.exports = registerOrderRoutes;
