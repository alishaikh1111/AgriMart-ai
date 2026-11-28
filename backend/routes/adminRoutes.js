/**
 * Agriamart AI - Admin Dashboard & Platform Governance Routes
 * Strictly protected for Website Owner (Admin: alishaikh@gmail.com) access only.
 */

const { User, Product, Order, Category, Banner, Notification } = require('../models');
const { verifyAdmin } = require('../middleware/auth');

function registerAdminRoutes(router) {
  // 1. Executive Dashboard Statistics
  router.get('/api/admin/dashboard-stats', verifyAdmin, (req, res) => {
    try {
      const allUsers = User.find();
      const farmers = allUsers.filter(u => u.role === 'farmer');
      const sellers = allUsers.filter(u => u.role === 'seller');
      const customers = allUsers.filter(u => u.role === 'customer');

      const allProducts = Product.find();
      const approvedProducts = allProducts.filter(p => p.status === 'approved');
      const pendingProducts = allProducts.filter(p => p.status === 'pending');

      const allOrders = Order.find();
      const totalRevenue = allOrders
        .filter(o => o.orderStatus !== 'Cancelled')
        .reduce((sum, o) => sum + (Number(o.totalPrice) || 0), 0);

      // Recent Platform Activity Feed
      const recentOrders = allOrders.slice(0, 5);
      const recentUsers = allUsers.filter(u => u.role !== 'admin').slice(0, 5);

      const recentActivities = [
        ...recentOrders.map(o => ({
          type: 'order',
          title: `Order #${o.orderNumber} placed`,
          detail: `Amount: ₹${o.totalPrice} by ${o.userName}`,
          timestamp: o.createdAt
        })),
        ...recentUsers.map(u => ({
          type: 'user',
          title: `New ${u.role === 'farmer' ? 'Farmer' : (u.role === 'seller' ? 'Fertilizer Seller' : 'User')} Registered`,
          detail: `${u.name} (${u.email})`,
          timestamp: u.createdAt
        }))
      ].sort((a, b) => new Date(b.timestamp) - new Date(a.timestamp)).slice(0, 8);

      return res.json({
        success: true,
        stats: {
          totalFarmers: farmers.length,
          totalSellers: sellers.length,
          totalCustomers: customers.length,
          totalUsers: allUsers.length - 1, // minus owner
          totalProducts: allProducts.length,
          approvedProducts: approvedProducts.length,
          pendingProducts: pendingProducts.length,
          totalOrders: allOrders.length,
          totalRevenue: Math.round(totalRevenue),
          activeAlerts: pendingProducts.length + sellers.filter(s => s.verificationStatus === 'pending').length
        },
        recentActivities
      });
    } catch (err) {
      return res.status(500).json({ success: false, message: err.message });
    }
  });

  // 2. Manage Farmers: Specifically view registered farmers
  router.get('/api/admin/farmers', verifyAdmin, (req, res) => {
    try {
      const farmers = User.find({ role: 'farmer' }).map(({ password, secondaryHash, ...u }) => u);
      return res.json({ success: true, count: farmers.length, farmers });
    } catch (err) {
      return res.status(500).json({ success: false, message: err.message });
    }
  });

  // 3. Manage Sellers: View all fertilizer shops & verification status
  router.get('/api/admin/sellers', verifyAdmin, (req, res) => {
    try {
      const sellers = User.find({ role: 'seller' }).map(({ password, secondaryHash, ...u }) => u);
      return res.json({ success: true, count: sellers.length, sellers });
    } catch (err) {
      return res.status(500).json({ success: false, message: err.message });
    }
  });

  // 4. View All Users (General)
  router.get('/api/admin/users', verifyAdmin, (req, res) => {
    try {
      const { role } = req.query;
      let users = User.find();
      if (role && role !== 'all') {
        users = users.filter(u => u.role === role);
      }
      const sanitized = users.map(({ password, secondaryHash, ...u }) => u);
      return res.json({ success: true, count: sanitized.length, users: sanitized });
    } catch (err) {
      return res.status(500).json({ success: false, message: err.message });
    }
  });

  // 5. User Management: Block / Unblock User (Farmer or Seller)
  router.put('/api/admin/users/:id/block', verifyAdmin, (req, res) => {
    try {
      const targetUser = User.findById(req.params.id);
      if (!targetUser) {
        return res.status(404).json({ success: false, message: 'User not found.' });
      }
      if (targetUser.role === 'admin') {
        return res.status(403).json({ success: false, message: 'Website Owner account cannot be blocked.' });
      }

      const updated = User.findByIdAndUpdate(targetUser._id, {
        isBlocked: !targetUser.isBlocked
      });

      return res.json({
        success: true,
        message: `User '${targetUser.name}' is now ${updated.isBlocked ? 'Blocked' : 'Active'}.`,
        user: { _id: updated._id, name: updated.name, isBlocked: updated.isBlocked }
      });
    } catch (err) {
      return res.status(500).json({ success: false, message: err.message });
    }
  });

  // 6. User Management: Delete User Account
  router.delete('/api/admin/users/:id', verifyAdmin, (req, res) => {
    try {
      const targetUser = User.findById(req.params.id);
      if (!targetUser) {
        return res.status(404).json({ success: false, message: 'User not found.' });
      }
      if (targetUser.role === 'admin') {
        return res.status(403).json({ success: false, message: 'Website Owner account cannot be deleted.' });
      }

      User.findByIdAndDelete(targetUser._id);
      return res.json({ success: true, message: `User account '${targetUser.name}' permanently deleted.` });
    } catch (err) {
      return res.status(500).json({ success: false, message: err.message });
    }
  });

  // 7. Seller Management: Approve / Reject Seller Shop
  router.put('/api/admin/sellers/:id/verify', verifyAdmin, (req, res) => {
    try {
      const { status } = req.body; // 'verified' or 'rejected'
      const seller = User.findById(req.params.id);
      if (!seller || seller.role !== 'seller') {
        return res.status(404).json({ success: false, message: 'Seller shop not found.' });
      }

      const isApproved = status === 'verified';
      const updated = User.findByIdAndUpdate(seller._id, {
        verificationStatus: status,
        isApproved
      });

      Notification.create({
        recipientId: seller._id,
        title: isApproved ? 'Shop Approved!' : 'Shop Verification Update',
        message: isApproved
          ? 'Congratulations! Your fertilizer & agriculture shop is now verified and live on Agriamart AI.'
          : 'Your shop application requires additional documentation.',
        type: 'approval',
        isRead: false
      });

      return res.json({
        success: true,
        message: `Seller '${seller.shopName || seller.name}' status set to: ${status}`,
        seller: updated
      });
    } catch (err) {
      return res.status(500).json({ success: false, message: err.message });
    }
  });

  // 8. Product Moderation: View All Products (Including Pending/Rejected)
  router.get('/api/admin/products', verifyAdmin, (req, res) => {
    try {
      const products = Product.find();
      return res.json({ success: true, count: products.length, products });
    } catch (err) {
      return res.status(500).json({ success: false, message: err.message });
    }
  });

  // 9. Product Moderation: Approve / Reject Product
  router.put('/api/admin/products/:id/moderation', verifyAdmin, (req, res) => {
    try {
      const { status } = req.body; // 'approved' or 'rejected'
      const product = Product.findById(req.params.id);
      if (!product) {
        return res.status(404).json({ success: false, message: 'Product not found.' });
      }

      const updated = Product.findByIdAndUpdate(product._id, { status });

      Notification.create({
        recipientId: product.sellerId,
        title: `Product Listing ${status === 'approved' ? 'Approved' : 'Rejected'}`,
        message: `Your product '${product.name}' has been ${status} by Agriamart Moderation.`,
        type: 'approval',
        isRead: false
      });

      return res.json({ success: true, message: `Product marked as: ${status}`, product: updated });
    } catch (err) {
      return res.status(500).json({ success: false, message: err.message });
    }
  });

  // 10. Product Moderation: Remove Fake / Inappropriate Product
  router.delete('/api/admin/products/:id', verifyAdmin, (req, res) => {
    try {
      const product = Product.findById(req.params.id);
      if (!product) {
        return res.status(404).json({ success: false, message: 'Product not found.' });
      }

      Product.findByIdAndDelete(product._id);
      return res.json({ success: true, message: `Inappropriate product '${product.name}' removed from platform.` });
    } catch (err) {
      return res.status(500).json({ success: false, message: err.message });
    }
  });

  // 11. Order Management: View All Platform Orders
  router.get('/api/admin/orders', verifyAdmin, (req, res) => {
    try {
      const orders = Order.find();
      orders.sort((a, b) => new Date(b.createdAt) - new Date(a.createdAt));
      return res.json({ success: true, count: orders.length, orders });
    } catch (err) {
      return res.status(500).json({ success: false, message: err.message });
    }
  });

  // 12. Website Settings & Banners Management
  router.get('/api/admin/settings', verifyAdmin, (req, res) => {
    try {
      const banners = Banner.find();
      return res.json({
        success: true,
        settings: {
          platformName: 'Agriamart AI',
          tagline: 'Smart Farming, Better Future.',
          ownerEmail: process.env.ADMIN_EMAIL || 'alishaikh@gmail.com',
          supportPhone: '1800-AGRI-MART',
          supportEmail: 'support@agriamart.ai',
          commissionRate: '0%',
          banners
        }
      });
    } catch (err) {
      return res.status(500).json({ success: false, message: err.message });
    }
  });

  router.post('/api/admin/settings', verifyAdmin, (req, res) => {
    try {
      const { title, subtitle, image, link, active = true } = req.body;
      const newBanner = Banner.create({ title, subtitle, image, link, active });
      return res.status(201).json({ success: true, banner: newBanner, message: 'Website settings saved.' });
    } catch (err) {
      return res.status(500).json({ success: false, message: err.message });
    }
  });

  // 13. Platform Financial & Category Analytics
  router.get('/api/admin/analytics', verifyAdmin, (req, res) => {
    try {
      const allOrders = Order.find();
      const allProducts = Product.find();

      const categorySales = {};
      allProducts.forEach(p => {
        categorySales[p.category] = (categorySales[p.category] || 0) + 1;
      });

      const orderStatuses = {
        Placed: allOrders.filter(o => o.orderStatus === 'Placed').length,
        Processing: allOrders.filter(o => o.orderStatus === 'Processing').length,
        Dispatched: allOrders.filter(o => o.orderStatus === 'Dispatched').length,
        Delivered: allOrders.filter(o => o.orderStatus === 'Delivered').length,
        Cancelled: allOrders.filter(o => o.orderStatus === 'Cancelled').length
      };

      return res.json({
        success: true,
        analytics: {
          totalGrossRevenue: allOrders.reduce((sum, o) => sum + (o.totalPrice || 0), 0),
          orderStatuses,
          categoryDistribution: categorySales
        }
      });
    } catch (err) {
      return res.status(500).json({ success: false, message: err.message });
    }
  });
}

module.exports = registerAdminRoutes;
