/**
 * Agriamart AI - Review & Rating Routes
 */

const { Review, Product } = require('../models');
const { protect } = require('../middleware/auth');

function registerReviewRoutes(router) {
  // Add product review
  router.post('/api/reviews/:productId', protect, (req, res) => {
    try {
      const { rating, comment } = req.body;
      const numRating = Number(rating);

      if (!numRating || numRating < 1 || numRating > 5) {
        return res.status(400).json({ success: false, message: 'Rating must be a number between 1 and 5.' });
      }

      const product = Product.findById(req.params.productId);
      if (!product) {
        return res.status(404).json({ success: false, message: 'Product not found.' });
      }

      // Check if user already reviewed
      const existing = Review.findOne({ productId: product._id, userId: req.user._id });
      if (existing) {
        return res.status(400).json({ success: false, message: 'You have already reviewed this product.' });
      }

      const newReview = Review.create({
        productId: product._id,
        userId: req.user._id,
        userName: req.user.name,
        rating: numRating,
        comment: comment || 'Verified purchase'
      });

      // Recalculate product rating
      const allReviews = Review.find({ productId: product._id });
      const avgRating = (allReviews.reduce((sum, r) => sum + r.rating, 0) / allReviews.length).toFixed(1);

      Product.findByIdAndUpdate(product._id, {
        rating: Number(avgRating),
        numReviews: allReviews.length
      });

      return res.status(201).json({
        success: true,
        message: 'Review submitted successfully!',
        review: newReview,
        newAverageRating: Number(avgRating)
      });
    } catch (err) {
      return res.status(500).json({ success: false, message: err.message });
    }
  });

  // Get product reviews
  router.get('/api/reviews/:productId', (req, res) => {
    try {
      const reviews = Review.find({ productId: req.params.productId });
      reviews.sort((a, b) => new Date(b.createdAt) - new Date(a.createdAt));
      return res.json({ success: true, count: reviews.length, reviews });
    } catch (err) {
      return res.status(500).json({ success: false, message: err.message });
    }
  });
}

module.exports = registerReviewRoutes;
