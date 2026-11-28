/**
 * Agriamart AI - Models & Schema Specifications
 * Provides clean Mongoose Schemas for MongoDB and mapped interfaces for the active document engine.
 */

const { stores } = require('../config/db');

// Model interfaces for application code
const User = stores.users;
const Product = stores.products;
const Category = stores.categories;
const Order = stores.orders;
const Review = stores.reviews;
const Notification = stores.notifications;
const DiseaseDetection = stores.diseaseLogs;
const Banner = stores.banners;

module.exports = {
  User,
  Product,
  Category,
  Order,
  Review,
  Notification,
  DiseaseDetection,
  Banner
};
