/**
 * Agriamart AI - Backend Core Server
 * Hybrid HTTP engine with Express compatibility, CORS, JSON streaming,
 * role authorization, and complete REST API routing.
 */

const http = require('http');
const url = require('url');
const fs = require('fs');
const path = require('path');

// Load environment variables if .env exists
const envPath = path.join(__dirname, '.env');
if (fs.existsSync(envPath)) {
  const envContent = fs.readFileSync(envPath, 'utf8');
  envContent.split('\n').forEach(line => {
    const trimmed = line.trim();
    if (trimmed && !trimmed.startsWith('#')) {
      const [key, ...vals] = trimmed.split('=');
      if (key && vals.length > 0) {
        process.env[key.trim()] = vals.join('=').trim().replace(/^['"]|['"]$/g, '');
      }
    }
  });
}

const PORT = process.env.PORT || 5000;

// Initialize Database & Seeder
const { connectDB } = require('./config/db');
const seedDatabase = require('./seed/seedData');

// Router registry
class MiniRouter {
  constructor() {
    this.routes = [];
  }

  addRoute(method, pattern, ...handlers) {
    // Convert path pattern (e.g. /api/products/:id) to regex
    const paramNames = [];
    const regexPattern = pattern.replace(/:([a-zA-Z0-9_]+)/g, (_, name) => {
      paramNames.push(name);
      return '([^\\/]+)';
    });
    const regex = new RegExp(`^${regexPattern}$`);

    this.routes.push({
      method: method.toUpperCase(),
      pattern,
      regex,
      paramNames,
      handlers
    });
  }

  get(pattern, ...handlers) {
    this.addRoute('GET', pattern, ...handlers);
  }

  post(pattern, ...handlers) {
    this.addRoute('POST', pattern, ...handlers);
  }

  put(pattern, ...handlers) {
    this.addRoute('PUT', pattern, ...handlers);
  }

  delete(pattern, ...handlers) {
    this.addRoute('DELETE', pattern, ...handlers);
  }

  handle(req, res) {
    const parsedUrl = url.parse(req.url, true);
    const pathname = parsedUrl.pathname;
    const method = req.method.toUpperCase();

    // Attach parsed query
    req.query = parsedUrl.query || {};

    // Match route
    for (const route of this.routes) {
      if (route.method !== method) continue;

      const match = pathname.match(route.regex);
      if (match) {
        req.params = {};
        for (let i = 0; i < route.paramNames.length; i++) {
          req.params[route.paramNames[i]] = decodeURIComponent(match[i + 1]);
        }

        // Execute middleware chain
        let handlerIndex = 0;
        const next = (err) => {
          if (err) {
            console.error('[Router Error]', err);
            return res.status(500).json({ success: false, message: err.message || 'Internal Server Error' });
          }
          handlerIndex++;
          if (handlerIndex < route.handlers.length) {
            try {
              route.handlers[handlerIndex](req, res, next);
            } catch (ex) {
              next(ex);
            }
          }
        };

        try {
          return route.handlers[0](req, res, next);
        } catch (ex) {
          return next(ex);
        }
      }
    }

    // Check if request is for static frontend
    if (!pathname.startsWith('/api/')) {
      const frontendDir = path.join(__dirname, '..', 'frontend');
      let filePath = path.join(frontendDir, pathname === '/' ? 'index.html' : pathname);

      if (fs.existsSync(filePath) && fs.statSync(filePath).isFile()) {
        const ext = path.extname(filePath).toLowerCase();
        const mimeTypes = {
          '.html': 'text/html; charset=utf-8',
          '.js': 'application/javascript; charset=utf-8',
          '.jsx': 'text/javascript; charset=utf-8',
          '.css': 'text/css; charset=utf-8',
          '.json': 'application/json; charset=utf-8',
          '.png': 'image/png',
          '.jpg': 'image/jpeg',
          '.jpeg': 'image/jpeg',
          '.svg': 'image/svg+xml'
        };
        res.setHeader('Content-Type', mimeTypes[ext] || 'application/octet-stream');
        return fs.createReadStream(filePath).pipe(res);
      } else {
        // Fallback to index.html for SPA routing
        const indexHtml = path.join(frontendDir, 'index.html');
        if (fs.existsSync(indexHtml)) {
          res.setHeader('Content-Type', 'text/html; charset=utf-8');
          return fs.createReadStream(indexHtml).pipe(res);
        }
      }
    }

    // 404 Route Not Found
    res.status(404).json({
      success: false,
      message: `API Route ${method} ${pathname} not found on Agriamart AI Server.`
    });
  }
}

const router = new MiniRouter();

// Register All Module Routes
require('./routes/authRoutes')(router);
require('./routes/productRoutes')(router);
require('./routes/categoryRoutes')(router);
require('./routes/orderRoutes')(router);
require('./routes/aiRoutes')(router);
require('./routes/adminRoutes')(router);
require('./routes/reviewRoutes')(router);
require('./routes/notificationRoutes')(router);

// Health Check
router.get('/api/health', (req, res) => {
  res.json({
    status: 'healthy',
    platform: 'Agriamart AI Server',
    version: '1.0.0',
    timestamp: new Date().toISOString()
  });
});

// Create HTTP Server
const server = http.createServer((req, res) => {
  // CORS Headers
  res.setHeader('Access-Control-Allow-Origin', '*');
  res.setHeader('Access-Control-Allow-Methods', 'GET, POST, PUT, DELETE, OPTIONS');
  res.setHeader('Access-Control-Allow-Headers', 'Content-Type, Authorization, X-Requested-With');
  res.setHeader('Access-Control-Allow-Credentials', 'true');

  if (req.method === 'OPTIONS') {
    res.statusCode = 204;
    return res.end();
  }

  // Response helper methods
  res.status = function(code) {
    res.statusCode = code;
    return res;
  };

  res.json = function(data) {
    res.setHeader('Content-Type', 'application/json; charset=utf-8');
    res.end(JSON.stringify(data));
  };

  // Body Parsing (JSON / Form Data)
  let rawBody = '';
  req.on('data', chunk => {
    rawBody += chunk;
    // Security limit: 25 MB
    if (rawBody.length > 25 * 1024 * 1024) {
      req.destroy();
    }
  });

  req.on('end', () => {
    req.rawBody = rawBody;
    const contentType = req.headers['content-type'] || '';

    if (contentType.includes('application/json') && rawBody.trim()) {
      try {
        req.body = JSON.parse(rawBody);
      } catch (e) {
        req.body = {};
      }
    } else if (contentType.includes('application/x-www-form-urlencoded') && rawBody.trim()) {
      req.body = {};
      rawBody.split('&').forEach(pair => {
        const [k, v] = pair.split('=');
        if (k) req.body[decodeURIComponent(k)] = decodeURIComponent(v || '');
      });
    } else {
      req.body = {};
    }

    router.handle(req, res);
  });
});

// Start Server
async function startServer() {
  await connectDB();
  seedDatabase();

  server.listen(PORT, () => {
    console.log(`====================================================`);
    console.log(` 🌱 AGRIAMART AI - PRODUCTION BACKEND RUNNING 🌱 `);
    console.log(` Port:    http://127.0.0.1:${PORT}`);
    console.log(` Health:  http://127.0.0.1:${PORT}/api/health`);
    console.log(` Owner:   ${process.env.ADMIN_EMAIL || 'alishaikh@gmail.com'} (Protected)`);
    console.log(` Farmer:  farmer@agriamart.ai / FarmerPassword@2026`);
    console.log(` Seller:  seller@agriamart.ai / SellerPassword@2026`);
    console.log(`====================================================`);
  });
}

startServer().catch(err => {
  console.error('[Server Error] Failed to launch Agriamart AI Backend:', err);
});
