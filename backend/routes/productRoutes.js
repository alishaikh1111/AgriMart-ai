/**
 * Agriamart AI - Product Routes
 * Handles farmer harvest catalog, fertilizer shop inventory, filtering, and management.
 */

const { Product, Review } = require('../models');
const { protect, authorize } = require('../middleware/auth');

function registerProductRoutes(router) {
  // 1. Get All Products with Search & Filters
  router.get('/api/products', (req, res) => {
    try {
      const {
        search,
        category,
        sellerType,
        minPrice,
        maxPrice,
        state,
        district,
        inStock,
        featured,
        sort = 'newest'
      } = req.query;

      let products = Product.find({ status: 'approved' });

      // Search keyword
      if (search) {
        const q = search.toLowerCase();
        products = products.filter(p =>
          (p.name && p.name.toLowerCase().includes(q)) ||
          (p.description && p.description.toLowerCase().includes(q)) ||
          (p.category && p.category.toLowerCase().includes(q))
        );
      }

      // Filter by Category
      if (category && category !== 'All') {
        products = products.filter(p => p.category && p.category.toLowerCase() === category.toLowerCase());
      }

      // Filter by Seller Type ('farmer' or 'seller')
      if (sellerType && sellerType !== 'all') {
        products = products.filter(p => p.sellerType === sellerType);
      }

      // Filter by Price Range
      if (minPrice !== undefined) {
        products = products.filter(p => Number(p.price) >= Number(minPrice));
      }
      if (maxPrice !== undefined) {
        products = products.filter(p => Number(p.price) <= Number(maxPrice));
      }

      // Filter by Location
      if (state && state !== 'All') {
        products = products.filter(p => p.location && p.location.state && p.location.state.toLowerCase() === state.toLowerCase());
      }
      if (district && district !== 'All') {
        products = products.filter(p => p.location && p.location.district && p.location.district.toLowerCase() === district.toLowerCase());
      }

      // Filter by In-Stock
      if (inStock === 'true') {
        products = products.filter(p => p.availableQuantity > 0);
      }

      // Filter by Featured
      if (featured === 'true') {
        products = products.filter(p => p.featured === true);
      }

      // Sorting
      if (sort === 'price-low') {
        products.sort((a, b) => Number(a.price) - Number(b.price));
      } else if (sort === 'price-high') {
        products.sort((a, b) => Number(b.price) - Number(a.price));
      } else if (sort === 'rating') {
        products.sort((a, b) => (b.rating || 0) - (a.rating || 0));
      } else {
        // newest
        products.sort((a, b) => new Date(b.createdAt) - new Date(a.createdAt));
      }

      return res.json({
        success: true,
        count: products.length,
        products
      });
    } catch (err) {
      return res.status(500).json({ success: false, message: err.message });
    }
  });

  // 2. Get Featured Products
  router.get('/api/products/featured', (req, res) => {
    try {
      const featured = Product.find({ status: 'approved', featured: true });
      return res.json({ success: true, count: featured.length, products: featured });
    } catch (err) {
      return res.status(500).json({ success: false, message: err.message });
    }
  });

  // 3. Get Farmer Marketplace Specific Products
  router.get('/api/products/farmer-marketplace', (req, res) => {
    try {
      const farmerProducts = Product.find({ status: 'approved', sellerType: 'farmer' });
      return res.json({ success: true, count: farmerProducts.length, products: farmerProducts });
    } catch (err) {
      return res.status(500).json({ success: false, message: err.message });
    }
  });

  // 4. Get Fertilizer & Agriculture Shop Specific Products
  router.get('/api/products/fertilizer-shop', (req, res) => {
    try {
      const shopProducts = Product.find({ status: 'approved', sellerType: 'seller' });
      return res.json({ success: true, count: shopProducts.length, products: shopProducts });
    } catch (err) {
      return res.status(500).json({ success: false, message: err.message });
    }
  });

  // 5. Get My Listings (Logged-in Farmer or Seller)
  router.get('/api/products/my/listings', protect, (req, res) => {
    try {
      const myProducts = Product.find({ sellerId: req.user._id });
      return res.json({ success: true, count: myProducts.length, products: myProducts });
    } catch (err) {
      return res.status(500).json({ success: false, message: err.message });
    }
  });

  // 6. Get Single Product by ID
  router.get('/api/products/:id', (req, res) => {
    try {
      const product = Product.findById(req.params.id);
      if (!product) {
        return res.status(404).json({ success: false, message: 'Product not found.' });
      }

      // Fetch reviews
      const reviews = Review.find({ productId: product._id });

      return res.json({
        success: true,
        product,
        reviews
      });
    } catch (err) {
      return res.status(500).json({ success: false, message: err.message });
    }
  });

  // 7. Create New Product (Farmer or Fertilizer Seller)
  router.post('/api/products', protect, authorize('farmer', 'seller', 'admin'), (req, res) => {
    try {
      const {
        name,
        category,
        description,
        price,
        unit = 'kg',
        availableQuantity,
        images,
        location,
        contactDetails,
        fertilizerInfo,
        featured = false
      } = req.body;

      if (!name || !category || price === undefined || availableQuantity === undefined) {
        return res.status(400).json({
          success: false,
          message: 'Please provide Product Name, Category, Price, and Available Quantity.'
        });
      }

      const sellerType = req.user.role === 'farmer' ? 'farmer' : 'seller';
      const defaultImage = images && images.length > 0 ? images : [
        sellerType === 'farmer'
          ? 'https://images.unsplash.com/photo-1542838132-92c53300491e?auto=format&fit=crop&w=800&q=80'
          : 'https://images.unsplash.com/photo-1585314062340-f1a5a7c9328d?auto=format&fit=crop&w=800&q=80'
      ];

      const newProduct = Product.create({
        name,
        category,
        sellerType,
        sellerId: req.user._id,
        sellerName: req.user.shopName || req.user.name,
        description: description || `${name} directly from ${req.user.name}`,
        price: Number(price),
        unit,
        availableQuantity: Number(availableQuantity),
        images: defaultImage,
        location: location || {
          village: req.user.village || 'Local Market',
          district: req.user.district || (req.user.shopAddress ? req.user.shopAddress.district : 'Pune'),
          state: req.user.state || (req.user.shopAddress ? req.user.shopAddress.state : 'Maharashtra')
        },
        contactDetails: contactDetails || {
          phone: req.user.phone,
          email: req.user.email
        },
        fertilizerInfo: sellerType === 'seller' ? (fertilizerInfo || {
          usageInstructions: 'Mix 2-3 ml per litre of water and spray during early morning or evening hours.',
          safetyWarnings: 'Keep out of reach of children. Wear protective gloves and face mask when applying.',
          activeIngredients: 'Standard agricultural formulation',
          targetCrops: 'All agricultural and horticultural crops'
        }) : null,
        status: 'approved',
        rating: 4.8,
        numReviews: 0,
        inStock: Number(availableQuantity) > 0,
        featured: Boolean(featured)
      });

      return res.status(201).json({
        success: true,
        message: 'Product listed successfully on Agriamart AI!',
        product: newProduct
      });
    } catch (err) {
      return res.status(500).json({ success: false, message: err.message });
    }
  });

  // 8. Update Product
  router.put('/api/products/:id', protect, (req, res) => {
    try {
      const product = Product.findById(req.params.id);
      if (!product) {
        return res.status(404).json({ success: false, message: 'Product not found.' });
      }

      // Check ownership or admin
      if (product.sellerId !== req.user._id && req.user.role !== 'admin') {
        return res.status(403).json({ success: false, message: 'You are not authorized to edit this product.' });
      }

      const updates = { ...req.body };
      delete updates._id;
      delete updates.sellerId;
      delete updates.sellerType;

      if (updates.price) updates.price = Number(updates.price);
      if (updates.availableQuantity !== undefined) {
        updates.availableQuantity = Number(updates.availableQuantity);
        updates.inStock = updates.availableQuantity > 0;
      }

      const updated = Product.findByIdAndUpdate(req.params.id, updates);
      return res.json({
        success: true,
        message: 'Product updated successfully!',
        product: updated
      });
    } catch (err) {
      return res.status(500).json({ success: false, message: err.message });
    }
  });

  // 9. Delete Product
  router.delete('/api/products/:id', protect, (req, res) => {
    try {
      const product = Product.findById(req.params.id);
      if (!product) {
        return res.status(404).json({ success: false, message: 'Product not found.' });
      }

      // Check ownership or admin
      if (product.sellerId !== req.user._id && req.user.role !== 'admin') {
        return res.status(403).json({ success: false, message: 'You are not authorized to delete this product.' });
      }

      Product.findByIdAndDelete(req.params.id);
      return res.json({ success: true, message: 'Product removed from Agriamart AI.' });
    } catch (err) {
      return res.status(500).json({ success: false, message: err.message });
    }
  });
}

module.exports = registerProductRoutes;
