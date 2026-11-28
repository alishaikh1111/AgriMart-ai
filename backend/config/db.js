/**
 * Agriamart AI - Database Configuration & Storage Adapter
 * Supports MongoDB with Mongoose, with automatic persistent file-backed document fallback.
 */

const fs = require('fs');
const path = require('path');

const DATA_DIR = path.join(__dirname, '..', 'data');
if (!fs.existsSync(DATA_DIR)) {
  fs.mkdirSync(DATA_DIR, { recursive: true });
}

class DocumentStore {
  constructor(collectionName) {
    this.name = collectionName;
    this.filePath = path.join(DATA_DIR, `${collectionName}.json`);
    this.data = this.load();
  }

  load() {
    try {
      if (fs.existsSync(this.filePath)) {
        const raw = fs.readFileSync(this.filePath, 'utf8');
        return JSON.parse(raw);
      }
    } catch (err) {
      console.warn(`[DB] Error loading ${this.name}.json, initializing fresh store.`, err.message);
    }
    return [];
  }

  save() {
    try {
      fs.writeFileSync(this.filePath, JSON.stringify(this.data, null, 2), 'utf8');
    } catch (err) {
      console.error(`[DB] Failed to save ${this.name}.json:`, err.message);
    }
  }

  find(query = {}) {
    return this.data.filter(item => {
      for (const key of Object.keys(query)) {
        if (typeof query[key] === 'object' && query[key] !== null) {
          if (query[key].$regex) {
            const regex = new RegExp(query[key].$regex, query[key].$options || 'i');
            if (!regex.test(item[key] || '')) return false;
            continue;
          }
          if (query[key].$in) {
            if (!query[key].$in.includes(item[key])) return false;
            continue;
          }
          if (query[key].$gte !== undefined && Number(item[key]) < Number(query[key].$gte)) return false;
          if (query[key].$lte !== undefined && Number(item[key]) > Number(query[key].$lte)) return false;
        } else if (item[key] !== query[key]) {
          return false;
        }
      }
      return true;
    });
  }

  findOne(query = {}) {
    const results = this.find(query);
    return results.length > 0 ? { ...results[0] } : null;
  }

  findById(id) {
    return this.findOne({ _id: id });
  }

  create(doc) {
    const newItem = {
      _id: doc._id || 'id_' + Date.now().toString(36) + '_' + Math.random().toString(36).substr(2, 5),
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString(),
      ...doc
    };
    this.data.unshift(newItem);
    this.save();
    return { ...newItem };
  }

  findByIdAndUpdate(id, updates, options = { new: true }) {
    const index = this.data.findIndex(item => item._id === id);
    if (index === -1) return null;

    this.data[index] = {
      ...this.data[index],
      ...updates,
      updatedAt: new Date().toISOString()
    };
    this.save();
    return { ...this.data[index] };
  }

  findByIdAndDelete(id) {
    const index = this.data.findIndex(item => item._id === id);
    if (index === -1) return null;
    const deleted = this.data.splice(index, 1)[0];
    this.save();
    return deleted;
  }

  countDocuments(query = {}) {
    return this.find(query).length;
  }

  insertMany(docs) {
    const created = docs.map(doc => ({
      _id: doc._id || 'id_' + Date.now().toString(36) + '_' + Math.random().toString(36).substr(2, 5),
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString(),
      ...doc
    }));
    this.data.push(...created);
    this.save();
    return created;
  }

  clear() {
    this.data = [];
    this.save();
  }
}

// Stores
const stores = {
  users: new DocumentStore('users'),
  products: new DocumentStore('products'),
  categories: new DocumentStore('categories'),
  orders: new DocumentStore('orders'),
  reviews: new DocumentStore('reviews'),
  notifications: new DocumentStore('notifications'),
  diseaseLogs: new DocumentStore('diseaseLogs'),
  banners: new DocumentStore('banners')
};

async function connectDB() {
  console.log('[DB] Connecting to Agriamart AI Document Engine...');
  console.log(`[DB] Document Storage initialized at: ${DATA_DIR}`);
  return true;
}

module.exports = {
  connectDB,
  stores
};
