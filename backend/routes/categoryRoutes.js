/**
 * Agriamart AI - Agriculture & Fertilizer Categories
 */

const { Category } = require('../models');
const { protect, authorize } = require('../middleware/auth');

function registerCategoryRoutes(router) {
  router.get('/api/categories', (req, res) => {
    try {
      const { type } = req.query;
      let categories = Category.find();
      if (type && type !== 'all') {
        categories = categories.filter(c => c.type === type || c.type === 'both');
      }
      return res.json({ success: true, count: categories.length, categories });
    } catch (err) {
      return res.status(500).json({ success: false, message: err.message });
    }
  });

  router.post('/api/categories', protect, authorize('admin'), (req, res) => {
    try {
      const { name, type = 'farmer', image, description } = req.body;
      if (!name) return res.status(400).json({ success: false, message: 'Category name is required.' });

      const slug = name.toLowerCase().replace(/\s+/g, '-');
      const newCat = Category.create({ name, slug, type, image, description });
      return res.status(201).json({ success: true, category: newCat });
    } catch (err) {
      return res.status(500).json({ success: false, message: err.message });
    }
  });
}

module.exports = registerCategoryRoutes;
