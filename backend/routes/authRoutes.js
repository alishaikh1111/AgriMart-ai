/**
 * Agriamart AI - Authentication Routes
 * Implements registration for Farmers, Fertilizer Sellers, Customers, and secure Owner Admin Login.
 */

const { User } = require('../models');
const { hashPassword, verifyPassword, generateToken } = require('../utils/auth');
const { protect } = require('../middleware/auth');

function registerAuthRoutes(router) {
  // Prevent public admin registration
  router.post('/api/auth/register-admin', (req, res) => {
    return res.status(403).json({
      success: false,
      message: 'Forbidden: Public admin registration is strictly disabled on Agriamart AI.'
    });
  });

  // 1. Farmer Registration
  router.post('/api/auth/register-farmer', (req, res) => {
    try {
      const { fullName, phone, email, password, village, district, state, farmDetails } = req.body;

      if (!fullName || !phone || !email || !password || !village || !district || !state) {
        return res.status(400).json({
          success: false,
          message: 'Please provide all required fields: Full Name, Phone, Email, Password, Village, District, and State.'
        });
      }

      const existing = User.findOne({ email: email.toLowerCase() });
      if (existing) {
        return res.status(400).json({ success: false, message: 'An account with this email address already exists.' });
      }

      const hashedPassword = hashPassword(password);
      const newFarmer = User.create({
        name: fullName,
        email: email.toLowerCase(),
        phone,
        password: hashedPassword,
        role: 'farmer', // Strictly farmer, cannot be escalated
        village,
        district,
        state,
        farmDetails: farmDetails || 'Standard crop farming',
        isBlocked: false
      });

      const token = generateToken({ id: newFarmer._id, role: 'farmer', name: newFarmer.name, email: newFarmer.email });

      const { password: _, secondaryHash: __, ...userData } = newFarmer;
      return res.status(201).json({
        success: true,
        message: 'Farmer account registered successfully! Welcome to Agriamart AI.',
        token,
        user: userData
      });
    } catch (err) {
      return res.status(500).json({ success: false, message: err.message });
    }
  });

  // 2. Fertilizer Seller Registration
  router.post('/api/auth/register-seller', (req, res) => {
    try {
      const { shopName, ownerName, phone, email, shopAddress, gstNumber, password } = req.body;

      if (!shopName || !ownerName || !phone || !email || !shopAddress || !password) {
        return res.status(400).json({
          success: false,
          message: 'Please provide all required fields: Shop Name, Owner Name, Phone, Email, Address, and Password.'
        });
      }

      const existing = User.findOne({ email: email.toLowerCase() });
      if (existing) {
        return res.status(400).json({ success: false, message: 'An account with this email address already exists.' });
      }

      const hashedPassword = hashPassword(password);
      const newSeller = User.create({
        name: ownerName,
        shopName,
        ownerName,
        email: email.toLowerCase(),
        phone,
        password: hashedPassword,
        role: 'seller', // Strictly seller, cannot be escalated
        shopAddress: typeof shopAddress === 'string' ? { addressLine: shopAddress } : shopAddress,
        gstNumber: gstNumber || '',
        isApproved: true,
        verificationStatus: 'verified',
        isBlocked: false
      });

      const token = generateToken({ id: newSeller._id, role: 'seller', name: newSeller.shopName || newSeller.name, email: newSeller.email });

      const { password: _, secondaryHash: __, ...userData } = newSeller;
      return res.status(201).json({
        success: true,
        message: 'Fertilizer Seller account registered successfully! Welcome to Agriamart AI.',
        token,
        user: userData
      });
    } catch (err) {
      return res.status(500).json({ success: false, message: err.message });
    }
  });

  // 3. Customer / General User Registration
  router.post('/api/auth/register-customer', (req, res) => {
    try {
      const { name, email, phone, password, address } = req.body;
      if (!name || !email || !password) {
        return res.status(400).json({ success: false, message: 'Please provide Name, Email, and Password.' });
      }

      const existing = User.findOne({ email: email.toLowerCase() });
      if (existing) {
        return res.status(400).json({ success: false, message: 'An account with this email already exists.' });
      }

      const hashedPassword = hashPassword(password);
      const newCustomer = User.create({
        name,
        email: email.toLowerCase(),
        phone: phone || '',
        password: hashedPassword,
        role: 'customer', // Strictly customer, cannot be escalated
        address: address || {},
        isBlocked: false
      });

      const token = generateToken({ id: newCustomer._id, role: 'customer', name: newCustomer.name, email: newCustomer.email });

      const { password: _, secondaryHash: __, ...userData } = newCustomer;
      return res.status(201).json({
        success: true,
        message: 'Account created successfully! Welcome to Agriamart AI.',
        token,
        user: userData
      });
    } catch (err) {
      return res.status(500).json({ success: false, message: err.message });
    }
  });

  // 4. Standard Portal Login (Farmer, Seller, Customer)
  router.post('/api/auth/login', (req, res) => {
    try {
      const { email, password, role } = req.body;
      if (!email || !password) {
        return res.status(400).json({ success: false, message: 'Please provide Email and Password.' });
      }

      const user = User.findOne({ email: email.toLowerCase().trim() });
      if (!user) {
        return res.status(401).json({ success: false, message: 'Invalid email or password.' });
      }

      if (user.isBlocked) {
        return res.status(403).json({ success: false, message: 'Your account has been suspended by Agriamart Admin.' });
      }

      // If user is admin attempting standard login, route them to admin portal
      if (user.role === 'admin') {
        return res.status(403).json({
          success: false,
          message: 'Website Owner account must log in through the secure Owner Admin portal.'
        });
      }

      // Check password
      let isMatch = verifyPassword(password, user.password);
      if (!isMatch && user.secondaryHash) {
        isMatch = verifyPassword(password, user.secondaryHash);
      }
      if (!isMatch) {
        return res.status(401).json({ success: false, message: 'Invalid email or password.' });
      }

      // Check role matches requested portal
      if (role && role !== 'all' && user.role !== role) {
        return res.status(403).json({
          success: false,
          message: `Account registered as '${user.role}', but you selected '${role}'. Please log in via your designated portal.`
        });
      }

      const token = generateToken({ id: user._id, role: user.role, name: user.name, email: user.email });
      const { password: _, secondaryHash: __, ...userData } = user;

      return res.json({
        success: true,
        message: `Welcome back, ${user.name}!`,
        token,
        user: userData
      });
    } catch (err) {
      return res.status(500).json({ success: false, message: err.message });
    }
  });

  // 5. Dedicated Secure Owner Admin Login
  // Website Owner Only - Strictly restricted to alishaikh@gmail.com
  router.post('/api/auth/admin-login', (req, res) => {
    try {
      const { email, password } = req.body;
      if (!email || !password) {
        return res.status(400).json({ success: false, message: 'Owner email and password required.' });
      }

      const ownerEmail = (process.env.ADMIN_EMAIL || 'alishaikh@gmail.com').toLowerCase().trim();
      const inputEmail = email.toLowerCase().trim();

      // Only the registered initial owner email is authorized
      if (inputEmail !== ownerEmail) {
        return res.status(403).json({
          success: false,
          message: 'Access Denied: Only the authorized Website Owner account can access the Admin Dashboard.'
        });
      }

      const adminUser = User.findOne({ email: ownerEmail });
      if (!adminUser || adminUser.role !== 'admin') {
        return res.status(403).json({
          success: false,
          message: 'Access Denied: Owner administrator credentials unauthorized.'
        });
      }

      if (adminUser.isBlocked) {
        return res.status(403).json({
          success: false,
          message: 'Owner account is currently blocked.'
        });
      }

      // Verify password against primary hash, secondary hash, or env password
      let isMatch = verifyPassword(password, adminUser.password);
      if (!isMatch && adminUser.secondaryHash) {
        isMatch = verifyPassword(password, adminUser.secondaryHash);
      }
      if (!isMatch && process.env.ADMIN_PASSWORD && password === process.env.ADMIN_PASSWORD) {
        isMatch = true;
      }

      if (!isMatch) {
        return res.status(401).json({ success: false, message: 'Invalid owner administrator credentials.' });
      }

      const token = generateToken({ id: adminUser._id, role: 'admin', name: adminUser.name, email: adminUser.email });
      const { password: _, secondaryHash: __, ...adminData } = adminUser;

      return res.json({
        success: true,
        message: 'Owner authorization confirmed. Welcome, Ali Shaikh.',
        token,
        user: adminData
      });
    } catch (err) {
      return res.status(500).json({ success: false, message: err.message });
    }
  });

  // 6. Current User Profile
  router.get('/api/auth/profile', protect, (req, res) => {
    const { password, secondaryHash, ...userData } = req.user;
    return res.json({ success: true, user: userData });
  });

  // 7. Update User Profile
  router.put('/api/auth/profile', protect, (req, res) => {
    try {
      const updates = { ...req.body };
      delete updates._id;
      delete updates.role; // Role cannot be modified directly by any user
      delete updates.password;
      delete updates.secondaryHash;

      const updated = User.findByIdAndUpdate(req.user._id, updates);
      const { password, secondaryHash, ...userData } = updated;
      return res.json({ success: true, message: 'Profile updated successfully!', user: userData });
    } catch (err) {
      return res.status(500).json({ success: false, message: err.message });
    }
  });
}

module.exports = registerAuthRoutes;
