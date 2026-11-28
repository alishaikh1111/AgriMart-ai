/**
 * Agriamart AI - Main React Frontend Application
 * Fully functional, responsive, multilingual e-commerce, AI crop diagnostics,
 * and strictly secured Website Owner Admin Dashboard.
 */

const { useState, useEffect, useMemo, useRef } = React;

const API_BASE = 'http://127.0.0.1:5000/api';
const OWNER_EMAIL = 'alishaikh@gmail.com';

// Sample leaf presets for instant one-click demonstration
const SAMPLE_LEAF_PRESETS = [
  {
    name: 'Tomato Early Blight Leaf',
    crop: 'Tomato',
    image: 'https://images.unsplash.com/photo-1592924357228-91a4daadcfea?auto=format&fit=crop&w=400&q=80',
    description: 'Leaf with target-board concentric spots and chlorotic yellow halo.'
  },
  {
    name: 'Potato Late Blight Leaf',
    crop: 'Potato',
    image: 'https://images.unsplash.com/photo-1518977676601-b53f82aba655?auto=format&fit=crop&w=400&q=80',
    description: 'Water-soaked purplish lesions with white fungal morning growth.'
  },
  {
    name: 'Rice Blast Spindle Leaf',
    crop: 'Rice (Paddy)',
    image: 'https://images.unsplash.com/photo-1574323347407-f5e1ad6d020b?auto=format&fit=crop&w=400&q=80',
    description: 'Eye-shaped spindle lesions with gray center on paddy blades.'
  },
  {
    name: 'Healthy Vibrant Tomato Leaf',
    crop: 'Tomato',
    image: 'https://images.unsplash.com/photo-1591857177580-dc82b9ac4e1e?auto=format&fit=crop&w=400&q=80',
    description: 'Disease-free lush foliage with high chlorophyll index.'
  }
];

function AgriamartApp() {
  // Localization
  const [lang, setLang] = useState('en');
  const t = TRANSLATIONS[lang] || TRANSLATIONS.en;

  // Authentication State
  const [user, setUser] = useState(() => {
    try {
      const saved = localStorage.getItem('agriamart_user');
      return saved ? JSON.parse(saved) : null;
    } catch (e) { return null; }
  });
  const [token, setToken] = useState(() => localStorage.getItem('agriamart_token') || '');

  // Navigation State
  const [activeTab, setActiveTab] = useState('home');

  // E-Commerce Data
  const [products, setProducts] = useState([]);
  const [categories, setCategories] = useState([]);
  const [loadingProducts, setLoadingProducts] = useState(true);

  // Cart & Wishlist
  const [cart, setCart] = useState(() => {
    try {
      const saved = localStorage.getItem('agriamart_cart');
      return saved ? JSON.parse(saved) : [];
    } catch (e) { return []; }
  });
  const [wishlist, setWishlist] = useState(() => {
    try {
      const saved = localStorage.getItem('agriamart_wishlist');
      return saved ? JSON.parse(saved) : [];
    } catch (e) { return []; }
  });
  const [isCartOpen, setIsCartOpen] = useState(false);

  // Search & Filter State
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedCategory, setSelectedCategory] = useState('All');
  const [priceRange, setPriceRange] = useState(15000);
  const [selectedLocation, setSelectedLocation] = useState('All');
  const [sortBy, setSortBy] = useState('newest');

  // AI Crop Doctor State
  const [cropHint, setCropHint] = useState('Tomato');
  const [uploadedLeafImage, setUploadedLeafImage] = useState(null);
  const [isAnalyzing, setIsAnalyzing] = useState(false);
  const [diagnosisResult, setDiagnosisResult] = useState(null);
  const [scanHistory, setScanHistory] = useState([]);

  // Modals
  const [authModal, setAuthModal] = useState({ isOpen: false, mode: 'login' });
  const [checkoutModal, setCheckoutModal] = useState({ isOpen: false, step: 'address' });
  const [productDetailModal, setProductDetailModal] = useState({ isOpen: false, product: null });
  const [addProductModal, setAddProductModal] = useState({ isOpen: false, isEdit: false, product: null });
  const [trackingModal, setTrackingModal] = useState({ isOpen: false, order: null });
  const [toast, setToast] = useState(null);

  // Dashboards Data
  const [adminStats, setAdminStats] = useState(null);
  const [adminUsers, setAdminUsers] = useState([]);
  const [adminProducts, setAdminProducts] = useState([]);
  const [adminOrders, setAdminOrders] = useState([]);
  const [adminSettings, setAdminSettings] = useState(null);
  const [adminAnalytics, setAdminAnalytics] = useState(null);
  const [adminTab, setAdminTab] = useState('overview');

  const [sellerOrders, setSellerOrders] = useState([]);
  const [myListings, setMyListings] = useState([]);
  const [myOrders, setMyOrders] = useState([]);

  // Owner Access Verification Helper
  const isOwner = useMemo(() => {
    return Boolean(
      user &&
      user.role === 'admin' &&
      user.email &&
      user.email.toLowerCase().trim() === OWNER_EMAIL.toLowerCase()
    );
  }, [user]);

  // Persist User, Token, Cart
  useEffect(() => {
    if (user && token) {
      localStorage.setItem('agriamart_user', JSON.stringify(user));
      localStorage.setItem('agriamart_token', token);
    } else {
      localStorage.removeItem('agriamart_user');
      localStorage.removeItem('agriamart_token');
    }
  }, [user, token]);

  useEffect(() => {
    localStorage.setItem('agriamart_cart', JSON.stringify(cart));
  }, [cart]);

  useEffect(() => {
    localStorage.setItem('agriamart_wishlist', JSON.stringify(wishlist));
  }, [wishlist]);

  // URL Hash & Access Guard for Admin Dashboard
  useEffect(() => {
    const handleLocationCheck = () => {
      const hash = window.location.hash;
      const pathname = window.location.pathname;
      if (hash === '#admin' || pathname.endsWith('/admin')) {
        if (isOwner) {
          setActiveTab('adminDashboard');
        } else {
          setActiveTab('home');
          setAuthModal({ isOpen: true, mode: 'adminLogin' });
          showToast('Owner Authentication Required. Please log in with the Owner Admin account.', 'info');
        }
      }
    };

    handleLocationCheck();
    window.addEventListener('hashchange', handleLocationCheck);
    return () => window.removeEventListener('hashchange', handleLocationCheck);
  }, [isOwner]);

  // Strict route guard: Redirect unauthorized users away from admin dashboard
  useEffect(() => {
    if (activeTab === 'adminDashboard' && !isOwner) {
      setActiveTab('home');
      setAuthModal({ isOpen: true, mode: 'adminLogin' });
      showToast('Access Denied: Admin Dashboard is strictly restricted to Website Owner (alishaikh@gmail.com).', 'error');
    }
  }, [activeTab, isOwner]);

  // Toast Helper
  const showToast = (message, type = 'success') => {
    setToast({ message, type });
    setTimeout(() => setToast(null), 3500);
  };

  // Fetch Products & Categories
  const fetchProducts = async () => {
    try {
      setLoadingProducts(true);
      const res = await fetch(`${API_BASE}/products`);
      const data = await res.json();
      if (data.success) {
        setProducts(data.products || []);
      }
    } catch (err) {
      console.error('Error fetching products:', err);
    } finally {
      setLoadingProducts(false);
    }
  };

  const fetchCategories = async () => {
    try {
      const res = await fetch(`${API_BASE}/categories`);
      const data = await res.json();
      if (data.success) {
        setCategories(data.categories || []);
      }
    } catch (err) {
      console.error('Error fetching categories:', err);
    }
  };

  useEffect(() => {
    fetchProducts();
    fetchCategories();
  }, []);

  // Fetch User Orders when viewing My Orders
  const fetchMyOrders = async () => {
    if (!token) return;
    try {
      const res = await fetch(`${API_BASE}/orders/my-orders`, {
        headers: { Authorization: `Bearer ${token}` }
      });
      const data = await res.json();
      if (data.success) {
        setMyOrders(data.orders || []);
      }
    } catch (err) {
      console.error('Error fetching orders:', err);
    }
  };

  // Fetch Seller/Farmer Listings & Orders
  const fetchSellerData = async () => {
    if (!token) return;
    try {
      const [listRes, ordRes] = await Promise.all([
        fetch(`${API_BASE}/products/my/listings`, { headers: { Authorization: `Bearer ${token}` } }),
        fetch(`${API_BASE}/orders/seller/received`, { headers: { Authorization: `Bearer ${token}` } })
      ]);
      const listData = await listRes.json();
      const ordData = await ordRes.json();
      if (listData.success) setMyListings(listData.products || []);
      if (ordData.success) setSellerOrders(ordData.orders || []);
    } catch (err) {
      console.error('Error fetching seller data:', err);
    }
  };

  // Fetch Complete Admin Data (Protected)
  const fetchAdminData = async () => {
    if (!token || !isOwner) return;
    try {
      const [statsRes, usersRes, prodsRes, ordRes, settingsRes, analyticsRes] = await Promise.all([
        fetch(`${API_BASE}/admin/dashboard-stats`, { headers: { Authorization: `Bearer ${token}` } }),
        fetch(`${API_BASE}/admin/users`, { headers: { Authorization: `Bearer ${token}` } }),
        fetch(`${API_BASE}/admin/products`, { headers: { Authorization: `Bearer ${token}` } }),
        fetch(`${API_BASE}/admin/orders`, { headers: { Authorization: `Bearer ${token}` } }),
        fetch(`${API_BASE}/admin/settings`, { headers: { Authorization: `Bearer ${token}` } }),
        fetch(`${API_BASE}/admin/analytics`, { headers: { Authorization: `Bearer ${token}` } })
      ]);
      const stats = await statsRes.json();
      const users = await usersRes.json();
      const prods = await prodsRes.json();
      const orders = await ordRes.json();
      const settings = await settingsRes.json();
      const analytics = await analyticsRes.json();

      if (stats.success) setAdminStats(stats.stats);
      if (users.success) setAdminUsers(users.users || []);
      if (prods.success) setAdminProducts(prods.products || []);
      if (orders.success) setAdminOrders(orders.orders || []);
      if (settings.success) setAdminSettings(settings.settings);
      if (analytics.success) setAdminAnalytics(analytics.analytics);
    } catch (err) {
      console.error('Error fetching admin data:', err);
    }
  };

  useEffect(() => {
    if (activeTab === 'myOrders') fetchMyOrders();
    if (activeTab === 'farmerDashboard' || activeTab === 'sellerDashboard') fetchSellerData();
    if (activeTab === 'adminDashboard') fetchAdminData();
  }, [activeTab, token, isOwner]);

  // Cart Calculations
  const cartSubtotal = useMemo(() => {
    return cart.reduce((sum, item) => sum + (Number(item.product.price) * item.quantity), 0);
  }, [cart]);

  const cartShipping = useMemo(() => {
    if (cart.length === 0) return 0;
    return cartSubtotal >= 500 ? 0 : 50;
  }, [cartSubtotal, cart]);

  const cartTax = useMemo(() => {
    return Math.round(cartSubtotal * 0.05); // 5% GST
  }, [cartSubtotal]);

  const cartTotal = useMemo(() => {
    return cartSubtotal + cartShipping + cartTax;
  }, [cartSubtotal, cartShipping, cartTax]);

  // Add / Remove from Cart
  const addToCart = (product, qty = 1) => {
    setCart(prev => {
      const existing = prev.find(item => item.product._id === product._id);
      if (existing) {
        return prev.map(item =>
          item.product._id === product._id
            ? { ...item, quantity: item.quantity + qty }
            : item
        );
      }
      return [...prev, { product, quantity: qty }];
    });
    showToast(`Added ${product.name} to cart!`);
  };

  const updateCartQty = (productId, delta) => {
    setCart(prev => prev.map(item => {
      if (item.product._id === productId) {
        const newQty = item.quantity + delta;
        return newQty > 0 ? { ...item, quantity: newQty } : null;
      }
      return item;
    }).filter(Boolean));
  };

  const removeFromCart = (productId) => {
    setCart(prev => prev.filter(item => item.product._id !== productId));
  };

  const toggleWishlist = (productId) => {
    setWishlist(prev => {
      const exists = prev.includes(productId);
      if (exists) {
        showToast('Removed from wishlist', 'info');
        return prev.filter(id => id !== productId);
      } else {
        showToast('Saved to wishlist!', 'success');
        return [...prev, productId];
      }
    });
  };

  // Filter Products
  const filteredProducts = useMemo(() => {
    let result = [...products];

    if (activeTab === 'marketplace') {
      result = result.filter(p => p.sellerType === 'farmer');
    } else if (activeTab === 'fertilizers') {
      result = result.filter(p => p.sellerType === 'seller');
    }

    if (searchQuery.trim()) {
      const q = searchQuery.toLowerCase();
      result = result.filter(p =>
        p.name.toLowerCase().includes(q) ||
        (p.category && p.category.toLowerCase().includes(q)) ||
        (p.description && p.description.toLowerCase().includes(q))
      );
    }

    if (selectedCategory !== 'All') {
      result = result.filter(p => p.category && p.category.toLowerCase() === selectedCategory.toLowerCase());
    }

    if (selectedLocation !== 'All') {
      result = result.filter(p => p.location && p.location.state === selectedLocation);
    }

    result = result.filter(p => Number(p.price) <= priceRange);

    if (sortBy === 'price-low') {
      result.sort((a, b) => Number(a.price) - Number(b.price));
    } else if (sortBy === 'price-high') {
      result.sort((a, b) => Number(b.price) - Number(a.price));
    } else if (sortBy === 'rating') {
      result.sort((a, b) => (b.rating || 0) - (a.rating || 0));
    }

    return result;
  }, [products, activeTab, searchQuery, selectedCategory, selectedLocation, priceRange, sortBy]);

  // AI Leaf Diagnosis
  const handleLeafUpload = (e) => {
    const file = e.target.files && e.target.files[0];
    if (file) {
      const reader = new FileReader();
      reader.onload = () => {
        setUploadedLeafImage(reader.result);
      };
      reader.readAsDataURL(file);
    }
  };

  const handleDiagnose = async () => {
    if (!uploadedLeafImage) {
      showToast('Please select or upload a crop leaf image first.', 'error');
      return;
    }

    setIsAnalyzing(true);
    try {
      const res = await fetch(`${API_BASE}/ai/diagnose`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          ...(token ? { Authorization: `Bearer ${token}` } : {})
        },
        body: JSON.stringify({
          imageBase64: uploadedLeafImage,
          cropHint: cropHint
        })
      });

      const data = await res.json();
      setDiagnosisResult(data);
      showToast('Crop disease diagnosis complete!');
    } catch (err) {
      console.error('Diagnosis error:', err);
      showToast('Failed to run AI diagnosis. Please check network connection.', 'error');
    } finally {
      setIsAnalyzing(false);
    }
  };

  // Demo Login Helper for Test Roles
  const quickDemoLogin = async (roleType) => {
    let email = 'farmer@agriamart.ai';
    let password = 'FarmerPassword@2026';

    if (roleType === 'seller') {
      email = 'seller@agriamart.ai';
      password = 'SellerPassword@2026';
    }

    try {
      const res = await fetch(`${API_BASE}/auth/login`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ email, password })
      });
      const data = await res.json();
      if (data.success) {
        setUser(data.user);
        setToken(data.token);
        setAuthModal({ isOpen: false, mode: 'login' });
        showToast(`Logged in as ${data.user.name} (${data.user.role})!`);
        if (roleType === 'farmer') setActiveTab('farmerDashboard');
        else if (roleType === 'seller') setActiveTab('sellerDashboard');
      } else {
        showToast(data.message || 'Login failed', 'error');
      }
    } catch (e) {
      showToast('Server connection error', 'error');
    }
  };

  // Logout
  const handleLogout = () => {
    setUser(null);
    setToken('');
    setActiveTab('home');
    window.location.hash = '';
    showToast('Logged out successfully.');
  };

  return (
    <div className="min-h-screen flex flex-col bg-slate-50">
      {/* Toast Notification */}
      {toast && (
        <div className={`fixed bottom-6 right-6 z-50 px-5 py-3 rounded-xl shadow-2xl text-white font-medium flex items-center gap-3 transition-all transform animate-bounce ${
          toast.type === 'error' ? 'bg-red-600' : (toast.type === 'info' ? 'bg-blue-600' : 'bg-agri-700')
        }`}>
          <span>{toast.message}</span>
        </div>
      )}

      {/* TOP NOTIFICATION BAR */}
      <div className="bg-agri-900 text-agri-100 text-xs py-2 px-4 border-b border-agri-800">
        <div className="max-w-7xl mx-auto flex flex-wrap justify-between items-center gap-2">
          <div className="flex items-center gap-4">
            <span className="flex items-center gap-1 font-semibold text-harvest-300">
              🌱 {t.tagline}
            </span>
            <span className="hidden md:inline text-agri-300">|</span>
            <span className="hidden md:inline text-agri-200">
              📞 {t.supportPhone}
            </span>
          </div>

          <div className="flex items-center gap-4">
            {/* Language Switcher */}
            <div className="flex items-center gap-1 bg-agri-800/80 px-2 py-0.5 rounded-lg border border-agri-700">
              <span className="text-agri-300">🌐</span>
              <button
                onClick={() => setLang('en')}
                className={`px-1.5 py-0.5 rounded text-xs transition ${lang === 'en' ? 'bg-agri-600 text-white font-bold' : 'text-agri-300 hover:text-white'}`}
              >
                EN
              </button>
              <button
                onClick={() => setLang('hi')}
                className={`px-1.5 py-0.5 rounded text-xs transition ${lang === 'hi' ? 'bg-agri-600 text-white font-bold' : 'text-agri-300 hover:text-white'}`}
              >
                हिंदी
              </button>
              <button
                onClick={() => setLang('mr')}
                className={`px-1.5 py-0.5 rounded text-xs transition ${lang === 'mr' ? 'bg-agri-600 text-white font-bold' : 'text-agri-300 hover:text-white'}`}
              >
                मराठी
              </button>
            </div>

            {/* Quick Demo Switcher */}
            <div className="hidden lg:flex items-center gap-2 text-xs text-agri-200">
              <span className="text-harvest-400 font-medium">Test Portals:</span>
              <button onClick={() => quickDemoLogin('farmer')} className="hover:underline text-harvest-200">Farmer</button>
              <span>•</span>
              <button onClick={() => quickDemoLogin('seller')} className="hover:underline text-harvest-200">Seller</button>
              <span>•</span>
              <button
                onClick={() => setAuthModal({ isOpen: true, mode: 'adminLogin' })}
                className="hover:underline text-amber-300 font-black flex items-center gap-1"
              >
                <span>👑</span>
                <span>Owner Admin</span>
              </button>
            </div>
          </div>
        </div>
      </div>

      {/* MAIN NAVIGATION BAR */}
      <header className="sticky top-0 z-40 bg-white/95 backdrop-blur-md shadow-sm border-b border-gray-100">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex items-center justify-between h-20 gap-4">
            {/* Logo */}
            <div
              onClick={() => setActiveTab('home')}
              className="flex items-center gap-2.5 cursor-pointer group flex-shrink-0"
            >
              <div className="w-11 h-11 rounded-2xl bg-gradient-to-tr from-agri-700 to-agri-500 flex items-center justify-center text-white shadow-lg shadow-agri-600/20 group-hover:scale-105 transition">
                <span className="text-2xl">🌾</span>
              </div>
              <div>
                <span className="text-2xl font-black tracking-tight text-agri-900 flex items-center gap-1">
                  AGRIAMART <span className="text-agri-600 text-lg font-bold bg-agri-100 px-1.5 py-0.5 rounded-md">AI</span>
                </span>
                <p className="text-[10px] text-gray-500 font-medium tracking-wide uppercase">Smart Agriculture Ecosystem</p>
              </div>
            </div>

            {/* Search Bar */}
            <div className="hidden md:flex flex-1 max-w-xl mx-4">
              <div className="relative w-full">
                <input
                  type="text"
                  placeholder={t.searchPlaceholder}
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  className="w-full pl-11 pr-4 py-2.5 bg-gray-50 border border-gray-200 rounded-full text-sm focus:outline-none focus:ring-2 focus:ring-agri-500 focus:bg-white transition"
                />
                <span className="absolute left-4 top-3 text-gray-400">🔍</span>
                {searchQuery && (
                  <button
                    onClick={() => setSearchQuery('')}
                    className="absolute right-3.5 top-2.5 text-xs text-gray-400 hover:text-gray-600 bg-gray-200 rounded-full w-5 h-5 flex items-center justify-center"
                  >
                    ✕
                  </button>
                )}
              </div>
            </div>

            {/* Action Buttons & Icons */}
            <div className="flex items-center gap-3">
              {/* AI Crop Doctor Pill Button */}
              <button
                onClick={() => setActiveTab('cropDoctor')}
                className="hidden sm:flex items-center gap-1.5 px-3.5 py-2 rounded-full bg-gradient-to-r from-emerald-600 to-agri-700 text-white text-xs font-bold shadow-md shadow-agri-600/20 hover:opacity-95 transition"
              >
                <span>🔬</span>
                <span>{t.btnCropDoctor}</span>
              </button>

              {/* Wishlist Button */}
              <button
                onClick={() => {
                  if (wishlist.length === 0) showToast('Wishlist is empty. Click heart icons on products to add items!', 'info');
                  else showToast(`${wishlist.length} items saved in your wishlist!`);
                }}
                className="relative p-2.5 text-gray-600 hover:text-red-500 hover:bg-red-50 rounded-full transition"
                title="Wishlist"
              >
                <span>❤️</span>
                {wishlist.length > 0 && (
                  <span className="absolute top-1 right-1 w-4 h-4 bg-red-500 text-white text-[10px] font-bold rounded-full flex items-center justify-center">
                    {wishlist.length}
                  </span>
                )}
              </button>

              {/* Cart Button */}
              <button
                onClick={() => setIsCartOpen(true)}
                className="relative p-2.5 text-gray-700 hover:text-agri-700 hover:bg-agri-50 rounded-full transition"
                title="Cart"
              >
                <span className="text-xl">🛒</span>
                {cart.length > 0 && (
                  <span className="absolute top-1 right-1 w-5 h-5 bg-agri-600 text-white text-xs font-black rounded-full flex items-center justify-center shadow-md animate-pulse">
                    {cart.reduce((n, i) => n + i.quantity, 0)}
                  </span>
                )}
              </button>

              {/* User Profile or Login */}
              {user ? (
                <div className="relative group">
                  <div className="flex items-center gap-2 pl-2 cursor-pointer">
                    <div className="w-9 h-9 rounded-full bg-agri-100 text-agri-800 border border-agri-300 flex items-center justify-center font-bold text-sm">
                      {user.name.charAt(0).toUpperCase()}
                    </div>
                    <div className="hidden lg:block text-left text-xs">
                      <div className="font-bold text-gray-800 leading-tight truncate max-w-[110px]">{user.name}</div>
                      <div className="text-[10px] text-agri-600 font-semibold uppercase">{user.role}</div>
                    </div>
                  </div>

                  {/* Dropdown Menu */}
                  <div className="absolute right-0 mt-2 w-56 bg-white rounded-2xl shadow-xl border border-gray-100 py-2 hidden group-hover:block transition z-50">
                    <div className="px-4 py-2 border-b border-gray-100 text-xs">
                      <p className="text-gray-500">Signed in as</p>
                      <p className="font-bold text-gray-800 truncate">{user.email}</p>
                    </div>

                    {user.role === 'farmer' && (
                      <button
                        onClick={() => setActiveTab('farmerDashboard')}
                        className="w-full text-left px-4 py-2 text-xs font-medium text-gray-700 hover:bg-agri-50 hover:text-agri-700 flex items-center gap-2"
                      >
                        🚜 {t.navFarmerDashboard}
                      </button>
                    )}

                    {user.role === 'seller' && (
                      <button
                        onClick={() => setActiveTab('sellerDashboard')}
                        className="w-full text-left px-4 py-2 text-xs font-medium text-gray-700 hover:bg-agri-50 hover:text-agri-700 flex items-center gap-2"
                      >
                        🏪 {t.navSellerDashboard}
                      </button>
                    )}

                    {isOwner && (
                      <button
                        onClick={() => setActiveTab('adminDashboard')}
                        className="w-full text-left px-4 py-2 text-xs font-bold text-amber-700 hover:bg-amber-50 flex items-center gap-2"
                      >
                        👑 {t.navAdminDashboard}
                      </button>
                    )}

                    <button
                      onClick={() => setActiveTab('myOrders')}
                      className="w-full text-left px-4 py-2 text-xs font-medium text-gray-700 hover:bg-gray-50 flex items-center gap-2"
                    >
                      📦 {t.navMyOrders}
                    </button>

                    <div className="border-t border-gray-100 my-1"></div>
                    <button
                      onClick={handleLogout}
                      className="w-full text-left px-4 py-2 text-xs font-medium text-red-600 hover:bg-red-50 flex items-center gap-2"
                    >
                      🚪 {t.navLogout}
                    </button>
                  </div>
                </div>
              ) : (
                <button
                  onClick={() => setAuthModal({ isOpen: true, mode: 'login' })}
                  className="px-4 py-2 rounded-xl bg-agri-700 hover:bg-agri-800 text-white text-xs font-bold shadow-sm transition flex items-center gap-1.5"
                >
                  <span>👤</span>
                  <span>{t.navLogin}</span>
                </button>
              )}
            </div>
          </div>

          {/* SECONDARY NAVIGATION LINKS */}
          <div className="flex items-center gap-6 overflow-x-auto py-2.5 border-t border-gray-100 text-xs font-semibold text-gray-600 no-scrollbar">
            <button
              onClick={() => setActiveTab('home')}
              className={`pb-1 transition whitespace-nowrap ${activeTab === 'home' ? 'text-agri-700 border-b-2 border-agri-600 font-bold' : 'hover:text-agri-700'}`}
            >
              {t.navHome}
            </button>
            <button
              onClick={() => setActiveTab('marketplace')}
              className={`pb-1 transition whitespace-nowrap ${activeTab === 'marketplace' ? 'text-agri-700 border-b-2 border-agri-600 font-bold' : 'hover:text-agri-700'}`}
            >
              🍏 {t.navMarketplace}
            </button>
            <button
              onClick={() => setActiveTab('fertilizers')}
              className={`pb-1 transition whitespace-nowrap ${activeTab === 'fertilizers' ? 'text-agri-700 border-b-2 border-agri-600 font-bold' : 'hover:text-agri-700'}`}
            >
              🧪 {t.navFertilizers}
            </button>
            <button
              onClick={() => setActiveTab('cropDoctor')}
              className={`pb-1 transition whitespace-nowrap flex items-center gap-1 ${activeTab === 'cropDoctor' ? 'text-agri-700 border-b-2 border-agri-600 font-bold' : 'hover:text-agri-700 text-emerald-600'}`}
            >
              <span>🔬</span>
              <span>{t.navCropDoctor}</span>
            </button>
            {user && (
              <button
                onClick={() => setActiveTab('myOrders')}
                className={`pb-1 transition whitespace-nowrap ${activeTab === 'myOrders' ? 'text-agri-700 border-b-2 border-agri-600 font-bold' : 'hover:text-agri-700'}`}
              >
                📦 {t.navMyOrders}
              </button>
            )}

            {/* Portal Direct Shortcuts */}
            <div className="ml-auto flex items-center gap-2">
              <button
                onClick={() => {
                  if (user && user.role === 'farmer') setActiveTab('farmerDashboard');
                  else setAuthModal({ isOpen: true, mode: 'registerFarmer' });
                }}
                className="text-xs text-agri-700 hover:text-agri-800 font-bold bg-agri-50 px-2.5 py-1 rounded-lg border border-agri-200 transition"
              >
                🌾 {t.btnSell}
              </button>

              {/* Private Owner Admin Button */}
              <button
                onClick={() => {
                  if (isOwner) {
                    setActiveTab('adminDashboard');
                  } else {
                    setAuthModal({ isOpen: true, mode: 'adminLogin' });
                  }
                }}
                className={`text-xs font-bold px-3 py-1 rounded-lg border transition flex items-center gap-1 ${
                  isOwner
                    ? 'bg-amber-100 text-amber-900 border-amber-300'
                    : 'bg-amber-50 text-amber-800 border-amber-200 hover:bg-amber-100'
                }`}
              >
                <span>👑</span>
                <span>{isOwner ? 'Admin Dashboard' : 'Owner Login'}</span>
              </button>
            </div>
          </div>
        </div>
      </header>

      {/* RENDER VIEWS BASED ON ACTIVE TAB */}
      <main className="flex-1">
        {activeTab === 'home' && (
          <HomeView
            t={t}
            products={products}
            categories={categories}
            onSelectCategory={(cat) => {
              setSelectedCategory(cat);
              setActiveTab('marketplace');
            }}
            onAddToCart={addToCart}
            onToggleWishlist={toggleWishlist}
            wishlist={wishlist}
            onOpenProduct={(p) => setProductDetailModal({ isOpen: true, product: p })}
            onNavigate={(tab) => setActiveTab(tab)}
            onOpenCropDoctor={() => setActiveTab('cropDoctor')}
            onOpenAuth={(mode) => setAuthModal({ isOpen: true, mode })}
          />
        )}

        {(activeTab === 'marketplace' || activeTab === 'fertilizers') && (
          <MarketplaceView
            t={t}
            activeTab={activeTab}
            products={filteredProducts}
            categories={categories}
            selectedCategory={selectedCategory}
            setSelectedCategory={setSelectedCategory}
            priceRange={priceRange}
            setPriceRange={setPriceRange}
            selectedLocation={selectedLocation}
            setSelectedLocation={setSelectedLocation}
            sortBy={sortBy}
            setSortBy={setSortBy}
            onAddToCart={addToCart}
            onToggleWishlist={toggleWishlist}
            wishlist={wishlist}
            onOpenProduct={(p) => setProductDetailModal({ isOpen: true, product: p })}
          />
        )}

        {activeTab === 'cropDoctor' && (
          <CropDoctorView
            t={t}
            cropHint={cropHint}
            setCropHint={setCropHint}
            uploadedLeafImage={uploadedLeafImage}
            setUploadedLeafImage={setUploadedLeafImage}
            handleLeafUpload={handleLeafUpload}
            handleDiagnose={handleDiagnose}
            isAnalyzing={isAnalyzing}
            diagnosisResult={diagnosisResult}
            presets={SAMPLE_LEAF_PRESETS}
            onAddToCart={addToCart}
          />
        )}

        {activeTab === 'myOrders' && (
          <MyOrdersView
            t={t}
            orders={myOrders}
            onRefresh={fetchMyOrders}
            onTrackOrder={(ord) => setTrackingModal({ isOpen: true, order: ord })}
            token={token}
            showToast={showToast}
          />
        )}

        {activeTab === 'farmerDashboard' && (
          <FarmerDashboardView
            t={t}
            user={user}
            listings={myListings}
            orders={sellerOrders}
            onRefresh={fetchSellerData}
            onAddNew={() => setAddProductModal({ isOpen: true, isEdit: false, product: null })}
            onEdit={(p) => setAddProductModal({ isOpen: true, isEdit: true, product: p })}
            token={token}
            showToast={showToast}
          />
        )}

        {activeTab === 'sellerDashboard' && (
          <SellerDashboardView
            t={t}
            user={user}
            listings={myListings}
            orders={sellerOrders}
            onRefresh={fetchSellerData}
            onAddNew={() => setAddProductModal({ isOpen: true, isEdit: false, product: null })}
            onEdit={(p) => setAddProductModal({ isOpen: true, isEdit: true, product: p })}
            token={token}
            showToast={showToast}
          />
        )}

        {/* SECURE OWNER ADMIN DASHBOARD */}
        {activeTab === 'adminDashboard' && isOwner && (
          <AdminDashboardView
            t={t}
            stats={adminStats}
            users={adminUsers}
            products={adminProducts}
            orders={adminOrders}
            settings={adminSettings}
            analytics={adminAnalytics}
            adminTab={adminTab}
            setAdminTab={setAdminTab}
            onRefresh={fetchAdminData}
            token={token}
            showToast={showToast}
          />
        )}
      </main>

      {/* FOOTER */}
      <Footer t={t} onNavigate={setActiveTab} />

      {/* CART DRAWER */}
      {isCartOpen && (
        <CartDrawer
          t={t}
          isOpen={isCartOpen}
          onClose={() => setIsCartOpen(false)}
          cart={cart}
          onUpdateQty={updateCartQty}
          onRemove={removeFromCart}
          subtotal={cartSubtotal}
          shipping={cartShipping}
          tax={cartTax}
          total={cartTotal}
          onCheckout={() => {
            setIsCartOpen(false);
            if (!user) {
              setAuthModal({ isOpen: true, mode: 'login' });
              showToast('Please login to place an order.', 'info');
            } else {
              setCheckoutModal({ isOpen: true, step: 'address' });
            }
          }}
        />
      )}

      {/* CHECKOUT MODAL */}
      {checkoutModal.isOpen && (
        <CheckoutModal
          t={t}
          user={user}
          token={token}
          cart={cart}
          total={cartTotal}
          onClose={() => setCheckoutModal({ isOpen: false, step: 'address' })}
          onSuccess={(newOrder) => {
            setCart([]);
            setCheckoutModal({ isOpen: false, step: 'address' });
            setTrackingModal({ isOpen: true, order: newOrder });
            showToast(t.orderSuccessTitle);
          }}
          showToast={showToast}
        />
      )}

      {/* PRODUCT DETAIL MODAL */}
      {productDetailModal.isOpen && (
        <ProductDetailModal
          t={t}
          product={productDetailModal.product}
          onClose={() => setProductDetailModal({ isOpen: false, product: null })}
          onAddToCart={addToCart}
          onToggleWishlist={toggleWishlist}
          isWishlisted={wishlist.includes(productDetailModal.product?._id)}
          token={token}
          showToast={showToast}
        />
      )}

      {/* ADD / EDIT PRODUCT MODAL */}
      {addProductModal.isOpen && (
        <AddProductModal
          t={t}
          isOpen={addProductModal.isOpen}
          isEdit={addProductModal.isEdit}
          product={addProductModal.product}
          sellerType={user?.role === 'farmer' ? 'farmer' : 'seller'}
          user={user}
          token={token}
          onClose={() => setAddProductModal({ isOpen: false, isEdit: false, product: null })}
          onSuccess={() => {
            setAddProductModal({ isOpen: false, isEdit: false, product: null });
            fetchSellerData();
            fetchProducts();
          }}
          showToast={showToast}
        />
      )}

      {/* TRACKING TIMELINE MODAL */}
      {trackingModal.isOpen && (
        <OrderTrackingModal
          t={t}
          order={trackingModal.order}
          onClose={() => setTrackingModal({ isOpen: false, order: null })}
        />
      )}

      {/* AUTHENTICATION MODAL */}
      {authModal.isOpen && (
        <AuthModal
          t={t}
          mode={authModal.mode}
          setMode={(mode) => setAuthModal({ ...authModal, mode })}
          onClose={() => setAuthModal({ isOpen: false, mode: 'login' })}
          onSuccess={(userData, userToken) => {
            setUser(userData);
            setToken(userToken);
            setAuthModal({ isOpen: false, mode: 'login' });
            showToast(`Welcome back, ${userData.name}!`);
            if (userData.role === 'admin') {
              setActiveTab('adminDashboard');
              window.location.hash = '#admin';
            }
          }}
          showToast={showToast}
        />
      )}
    </div>
  );
}

// -------------------------------------------------------------
// SUB-COMPONENTS
// -------------------------------------------------------------

// 1. HOME VIEW
function HomeView({ t, products, categories, onSelectCategory, onAddToCart, onToggleWishlist, wishlist, onOpenProduct, onNavigate, onOpenCropDoctor, onOpenAuth }) {
  const freshProduce = products.filter(p => p.sellerType === 'farmer').slice(0, 4);
  const fertilizerItems = products.filter(p => p.sellerType === 'seller').slice(0, 4);

  return (
    <div>
      {/* HERO SECTION */}
      <section className="relative overflow-hidden hero-gradient text-white py-20 lg:py-28 px-4 sm:px-6 lg:px-8">
        <div className="absolute inset-0 opacity-10 bg-[radial-gradient(#fff_1px,transparent_1px)] [background-size:16px_16px]"></div>
        <div className="max-w-7xl mx-auto relative z-10 grid grid-cols-1 lg:grid-cols-12 gap-12 items-center">
          <div className="lg:col-span-7 space-y-6 text-center lg:text-left">
            <div className="inline-flex items-center gap-2 px-3 py-1.5 rounded-full bg-agri-800/80 border border-agri-600/50 text-harvest-300 text-xs font-semibold">
              <span>🌾</span>
              <span>Next-Gen Smart Agriculture Platform</span>
            </div>

            <h1 className="text-4xl sm:text-5xl lg:text-6xl font-black tracking-tight leading-tight">
              {t.heroTitle}
            </h1>

            <p className="text-base sm:text-lg text-agri-100 max-w-2xl font-normal leading-relaxed">
              {t.heroSubtitle}
            </p>

            <div className="flex flex-wrap items-center justify-center lg:justify-start gap-4 pt-4">
              <button
                onClick={() => onNavigate('marketplace')}
                className="px-6 py-3.5 rounded-2xl bg-harvest-400 hover:bg-harvest-500 text-slate-900 font-bold shadow-lg shadow-harvest-500/25 transition transform hover:-translate-y-0.5"
              >
                🛒 {t.btnExplore}
              </button>

              <button
                onClick={() => onOpenAuth('registerFarmer')}
                className="px-6 py-3.5 rounded-2xl bg-white/10 hover:bg-white/20 text-white font-semibold backdrop-blur-md border border-white/20 transition"
              >
                🚜 {t.btnSell}
              </button>

              <button
                onClick={onOpenCropDoctor}
                className="px-6 py-3.5 rounded-2xl bg-emerald-500 hover:bg-emerald-400 text-slate-900 font-bold shadow-lg transition flex items-center gap-2"
              >
                <span>🔬</span>
                <span>{t.btnCropDoctor}</span>
              </button>
            </div>

            {/* Quick Metrics */}
            <div className="grid grid-cols-3 gap-4 pt-8 border-t border-agri-700/60 max-w-lg mx-auto lg:mx-0">
              <div>
                <p className="text-2xl sm:text-3xl font-black text-harvest-300">10,000+</p>
                <p className="text-xs text-agri-200">Verified Farmers</p>
              </div>
              <div>
                <p className="text-2xl sm:text-3xl font-black text-harvest-300">38+</p>
                <p className="text-xs text-agri-200">Crop Diseases Detected</p>
              </div>
              <div>
                <p className="text-2xl sm:text-3xl font-black text-harvest-300">0%</p>
                <p className="text-xs text-agri-200">Middlemen Commission</p>
              </div>
            </div>
          </div>

          {/* Hero Feature Showcase Card */}
          <div className="lg:col-span-5">
            <div className="bg-white/10 backdrop-blur-xl border border-white/20 rounded-3xl p-6 shadow-2xl relative overflow-hidden">
              <div className="flex items-center justify-between mb-4 pb-3 border-b border-white/10">
                <div className="flex items-center gap-2">
                  <div className="w-8 h-8 rounded-full bg-emerald-500/30 flex items-center justify-center text-emerald-300 text-lg">
                    🔬
                  </div>
                  <div>
                    <h3 className="text-sm font-bold text-white">AI Crop Doctor Live Scan</h3>
                    <p className="text-[10px] text-agri-200">Real-time Leaf Pathology Engine</p>
                  </div>
                </div>
                <span className="px-2 py-0.5 rounded-full bg-emerald-400/20 text-emerald-300 text-[10px] font-bold border border-emerald-400/30">
                  96.8% Accuracy
                </span>
              </div>

              <div className="relative rounded-2xl overflow-hidden mb-4 group cursor-pointer" onClick={onOpenCropDoctor}>
                <img
                  src="https://images.unsplash.com/photo-1592924357228-91a4daadcfea?auto=format&fit=crop&w=600&q=80"
                  alt="Crop Leaf"
                  className="w-full h-48 object-cover group-hover:scale-105 transition duration-500"
                />
                <div className="absolute inset-0 bg-gradient-to-t from-slate-900/90 via-transparent to-transparent flex flex-col justify-end p-4">
                  <div className="flex items-center justify-between text-xs">
                    <span className="text-amber-300 font-bold">Tomato Early Blight Detected</span>
                    <span className="bg-red-500/80 px-2 py-0.5 rounded text-[10px] font-bold">Moderate Severity</span>
                  </div>
                  <p className="text-[11px] text-gray-200 mt-1">Alternaria solani concentric leaf spots. 2 recommended bio-fungicides available.</p>
                </div>
              </div>

              <button
                onClick={onOpenCropDoctor}
                className="w-full py-3 bg-gradient-to-r from-emerald-500 to-agri-500 hover:from-emerald-400 hover:to-agri-400 text-slate-900 text-xs font-black rounded-xl shadow-lg transition flex items-center justify-center gap-2"
              >
                <span>📸 Upload Plant Leaf to Test Doctor</span>
              </button>
            </div>
          </div>
        </div>
      </section>

      {/* AGRICULTURE CATEGORIES SECTION */}
      <section className="py-16 px-4 sm:px-6 lg:px-8 max-w-7xl mx-auto">
        <div className="flex items-center justify-between mb-8">
          <div>
            <h2 className="text-2xl sm:text-3xl font-extrabold text-gray-900">Agriculture Categories</h2>
            <p className="text-sm text-gray-500">Explore hand-harvested farm produce and certified agricultural supplies</p>
          </div>
          <button
            onClick={() => onNavigate('marketplace')}
            className="text-xs font-bold text-agri-700 hover:text-agri-800 flex items-center gap-1"
          >
            <span>View All</span>
            <span>→</span>
          </button>
        </div>

        <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-6 gap-4">
          {categories.slice(0, 12).map((cat) => (
            <div
              key={cat._id || cat.name}
              onClick={() => onSelectCategory(cat.name)}
              className="bg-white rounded-2xl p-4 border border-gray-100 shadow-sm hover:shadow-md hover:border-agri-300 transition cursor-pointer text-center group card-hover"
            >
              <div className="w-16 h-16 mx-auto rounded-2xl overflow-hidden mb-3 bg-gray-50 border border-gray-100">
                <img
                  src={cat.image || 'https://images.unsplash.com/photo-1542838132-92c53300491e?auto=format&fit=crop&w=200&q=80'}
                  alt={cat.name}
                  className="w-full h-full object-cover group-hover:scale-110 transition duration-300"
                />
              </div>
              <h4 className="text-xs font-bold text-gray-800 group-hover:text-agri-700 transition truncate">{cat.name}</h4>
              <p className="text-[10px] text-gray-400 uppercase tracking-wider mt-0.5">{cat.type === 'farmer' ? 'Farm Harvest' : 'Agro Supply'}</p>
            </div>
          ))}
        </div>
      </section>

      {/* FRESH FRUITS & VEGETABLES (FARMER DIRECT) */}
      <section className="py-12 bg-white border-y border-gray-100 px-4 sm:px-6 lg:px-8">
        <div className="max-w-7xl mx-auto">
          <div className="flex items-center justify-between mb-8">
            <div className="flex items-center gap-3">
              <span className="text-3xl">🍎</span>
              <div>
                <h2 className="text-2xl sm:text-3xl font-extrabold text-gray-900">Fresh Fruits & Vegetables</h2>
                <p className="text-sm text-gray-500">Harvested directly by registered farmers with zero middlemen</p>
              </div>
            </div>
            <button
              onClick={() => onNavigate('marketplace')}
              className="px-4 py-2 rounded-xl bg-agri-50 text-agri-700 hover:bg-agri-100 text-xs font-bold transition"
            >
              Explore Farm Market →
            </button>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-6">
            {freshProduce.map((product) => (
              <ProductCard
                key={product._id}
                t={t}
                product={product}
                onAddToCart={onAddToCart}
                onToggleWishlist={onToggleWishlist}
                isWishlisted={wishlist.includes(product._id)}
                onOpenProduct={onOpenProduct}
              />
            ))}
          </div>
        </div>
      </section>

      {/* FERTILIZERS & SEEDS (CERTIFIED AGRO DEALERS) */}
      <section className="py-16 px-4 sm:px-6 lg:px-8 max-w-7xl mx-auto">
        <div className="flex items-center justify-between mb-8">
          <div className="flex items-center gap-3">
            <span className="text-3xl">🧪</span>
            <div>
              <h2 className="text-2xl sm:text-3xl font-extrabold text-gray-900">Fertilizers, Seeds & Crop Protection</h2>
              <p className="text-sm text-gray-500">Government tested bio-fertilizers, insecticides, fungicides & drip equipment</p>
            </div>
          </div>
          <button
            onClick={() => onNavigate('fertilizers')}
            className="px-4 py-2 rounded-xl bg-harvest-50 text-harvest-700 hover:bg-harvest-100 text-xs font-bold transition"
          >
            Fertilizer Store →
          </button>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-6">
          {fertilizerItems.map((product) => (
            <ProductCard
              key={product._id}
              t={t}
              product={product}
              onAddToCart={onAddToCart}
              onToggleWishlist={onToggleWishlist}
              isWishlisted={wishlist.includes(product._id)}
              onOpenProduct={onOpenProduct}
            />
          ))}
        </div>
      </section>

      {/* HOW AGRIAMART AI WORKS */}
      <section className="py-16 bg-slate-100/60 border-t border-gray-200/60 px-4 sm:px-6 lg:px-8">
        <div className="max-w-7xl mx-auto text-center">
          <h2 className="text-2xl sm:text-3xl font-extrabold text-gray-900 mb-2">How Agriamart AI Works</h2>
          <p className="text-sm text-gray-500 max-w-xl mx-auto mb-12">
            A seamless bridge uniting agricultural growers, licensed input providers, and smart machine learning.
          </p>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-8 text-left">
            <div className="bg-white p-8 rounded-3xl shadow-sm border border-gray-100 card-hover">
              <div className="w-14 h-14 rounded-2xl bg-agri-100 text-agri-700 flex items-center justify-center text-2xl font-black mb-6">
                1
              </div>
              <h3 className="text-lg font-bold text-gray-900 mb-2">Direct Marketplace</h3>
              <p className="text-xs text-gray-500 leading-relaxed">
                Farmers upload fresh crops with their location, contact details, and price per kg. Buyers purchase directly at transparent mandi prices.
              </p>
            </div>

            <div className="bg-white p-8 rounded-3xl shadow-sm border border-gray-100 card-hover">
              <div className="w-14 h-14 rounded-2xl bg-emerald-100 text-emerald-700 flex items-center justify-center text-2xl font-black mb-6">
                2
              </div>
              <h3 className="text-lg font-bold text-gray-900 mb-2">AI Crop Doctor</h3>
              <p className="text-xs text-gray-500 leading-relaxed">
                Photograph any infected leaf. Our neural pathology network diagnoses the disease in seconds, providing safe organic and chemical treatment instructions.
              </p>
            </div>

            <div className="bg-white p-8 rounded-3xl shadow-sm border border-gray-100 card-hover">
              <div className="w-14 h-14 rounded-2xl bg-harvest-100 text-harvest-700 flex items-center justify-center text-2xl font-black mb-6">
                3
              </div>
              <h3 className="text-lg font-bold text-gray-900 mb-2">Fast Doorstep Delivery</h3>
              <p className="text-xs text-gray-500 leading-relaxed">
                Orders are processed and tracked live from farm to kitchen. Pay via Cash on Delivery or secure Razorpay online payment.
              </p>
            </div>
          </div>
        </div>
      </section>

      {/* FARMER TESTIMONIALS */}
      <section className="py-16 px-4 sm:px-6 lg:px-8 max-w-7xl mx-auto">
        <h2 className="text-2xl sm:text-3xl font-extrabold text-gray-900 text-center mb-2">{t.testimonialsTitle}</h2>
        <p className="text-sm text-gray-500 text-center max-w-lg mx-auto mb-12">
          Real results from progressive farmers transforming their livelihoods with Agriamart AI.
        </p>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
          <div className="bg-agri-50/50 border border-agri-100 rounded-3xl p-8 relative">
            <span className="text-4xl text-agri-300 font-serif">“</span>
            <p className="text-sm text-gray-700 font-medium italic mb-6">
              {t.testimonial1}
            </p>
            <div className="flex items-center gap-4">
              <div className="w-12 h-12 rounded-full bg-agri-600 text-white font-bold flex items-center justify-center text-lg shadow-md">
                RP
              </div>
              <div>
                <h4 className="text-sm font-bold text-gray-900">{t.author1}</h4>
                <p className="text-xs text-agri-700 font-semibold">Verified Tomato & Sugarcane Farmer</p>
              </div>
            </div>
          </div>

          <div className="bg-harvest-50/50 border border-harvest-100 rounded-3xl p-8 relative">
            <span className="text-4xl text-harvest-300 font-serif">“</span>
            <p className="text-sm text-gray-700 font-medium italic mb-6">
              {t.testimonial2}
            </p>
            <div className="flex items-center gap-4">
              <div className="w-12 h-12 rounded-full bg-harvest-600 text-white font-bold flex items-center justify-center text-lg shadow-md">
                BS
              </div>
              <div>
                <h4 className="text-sm font-bold text-gray-900">{t.author2}</h4>
                <p className="text-xs text-harvest-700 font-semibold">Wheat & Grain Progressive Grower</p>
              </div>
            </div>
          </div>
        </div>
      </section>
    </div>
  );
}

// 2. PRODUCT CARD
function ProductCard({ t, product, onAddToCart, onToggleWishlist, isWishlisted, onOpenProduct }) {
  const isFarmer = product.sellerType === 'farmer';
  const imgUrl = (product.images && product.images[0]) || 'https://images.unsplash.com/photo-1542838132-92c53300491e?auto=format&fit=crop&w=400&q=80';

  return (
    <div className="bg-white rounded-3xl border border-gray-100 shadow-sm overflow-hidden flex flex-col group card-hover relative">
      {/* Badges */}
      <div className="absolute top-3 left-3 z-10 flex flex-col gap-1.5">
        <span className={`px-2.5 py-1 rounded-full text-[10px] font-bold shadow-sm ${
          isFarmer ? 'bg-emerald-600 text-white' : 'bg-agri-800 text-white'
        }`}>
          {isFarmer ? `🌾 ${t.farmerDirectBadge}` : `🏪 ${t.certifiedShopBadge}`}
        </span>
        {product.featured && (
          <span className="px-2 py-0.5 rounded-full text-[9px] font-black bg-harvest-400 text-slate-900 shadow-sm">
            ★ Popular
          </span>
        )}
      </div>

      {/* Wishlist Button */}
      <button
        onClick={() => onToggleWishlist(product._id)}
        className="absolute top-3 right-3 z-10 w-8 h-8 rounded-full bg-white/90 backdrop-blur-md text-gray-400 hover:text-red-500 flex items-center justify-center shadow-sm transition"
      >
        <span className={isWishlisted ? 'text-red-500' : ''}>
          {isWishlisted ? '❤️' : '🤍'}
        </span>
      </button>

      {/* Product Image */}
      <div
        onClick={() => onOpenProduct(product)}
        className="h-48 overflow-hidden bg-gray-50 cursor-pointer relative"
      >
        <img
          src={imgUrl}
          alt={product.name}
          className="w-full h-full object-cover group-hover:scale-105 transition duration-500"
        />
      </div>

      {/* Product Body */}
      <div className="p-5 flex-1 flex flex-col">
        <div className="flex items-center justify-between text-[11px] text-gray-400 mb-1">
          <span className="font-semibold text-agri-700 uppercase tracking-wider">{product.category}</span>
          <span className="flex items-center gap-1 font-bold text-gray-700">
            ★ {product.rating || 4.8} ({product.numReviews || 0})
          </span>
        </div>

        <h3
          onClick={() => onOpenProduct(product)}
          className="text-sm font-bold text-gray-900 group-hover:text-agri-700 transition cursor-pointer line-clamp-1 mb-1"
        >
          {product.name}
        </h3>

        <p className="text-xs text-gray-500 line-clamp-2 mb-3">
          {product.description}
        </p>

        {/* Location & Seller */}
        <div className="text-[11px] text-gray-500 flex items-center gap-1 mb-3">
          <span>📍</span>
          <span className="truncate">
            {product.location?.district || 'Market Yard'}, {product.location?.state || 'Maharashtra'}
          </span>
        </div>

        {/* Price & Action */}
        <div className="mt-auto pt-3 border-t border-gray-100 flex items-center justify-between">
          <div>
            <span className="text-lg font-black text-gray-900">₹{product.price}</span>
            <span className="text-xs text-gray-500 font-medium ml-1">/{product.unit || 'kg'}</span>
          </div>

          <button
            onClick={() => onAddToCart(product, 1)}
            className="px-3.5 py-2 rounded-xl bg-agri-700 hover:bg-agri-800 text-white text-xs font-bold shadow-sm transition flex items-center gap-1"
          >
            <span>+</span>
            <span>{t.addToCart}</span>
          </button>
        </div>
      </div>
    </div>
  );
}

// 3. MARKETPLACE & FERTILIZERS VIEW
function MarketplaceView({ t, activeTab, products, categories, selectedCategory, setSelectedCategory, priceRange, setPriceRange, selectedLocation, setSelectedLocation, sortBy, setSortBy, onAddToCart, onToggleWishlist, wishlist, onOpenProduct }) {
  const isFertilizer = activeTab === 'fertilizers';

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10">
      {/* Header */}
      <div className="mb-8">
        <h1 className="text-3xl font-extrabold text-gray-900">
          {isFertilizer ? `🧪 ${t.navFertilizers}` : `🍏 ${t.navMarketplace}`}
        </h1>
        <p className="text-sm text-gray-500 mt-1">
          {isFertilizer
            ? 'Procure lab-tested fertilizers, bio-stimulants, fungicides, insecticides, and drip equipment.'
            : 'Buy fresh seasonal harvests directly from registered Indian farmers at transparent mandi rates.'}
        </p>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-4 gap-8">
        {/* SIDEBAR FILTERS */}
        <div className="lg:col-span-1 space-y-6">
          <div className="bg-white p-6 rounded-3xl border border-gray-100 shadow-sm space-y-6">
            <h3 className="text-sm font-bold text-gray-900 flex items-center justify-between">
              <span>Filters</span>
              <button
                onClick={() => {
                  setSelectedCategory('All');
                  setSelectedLocation('All');
                  setPriceRange(15000);
                }}
                className="text-[11px] text-agri-700 hover:underline font-semibold"
              >
                Reset All
              </button>
            </h3>

            {/* Category Filter */}
            <div>
              <label className="text-xs font-bold text-gray-700 mb-2 block">Categories</label>
              <div className="space-y-1.5 max-h-48 overflow-y-auto pr-1">
                <button
                  onClick={() => setSelectedCategory('All')}
                  className={`w-full text-left px-3 py-1.5 rounded-lg text-xs font-medium transition ${
                    selectedCategory === 'All' ? 'bg-agri-100 text-agri-800 font-bold' : 'text-gray-600 hover:bg-gray-50'
                  }`}
                >
                  All Categories
                </button>
                {categories.map((c) => (
                  <button
                    key={c._id || c.name}
                    onClick={() => setSelectedCategory(c.name)}
                    className={`w-full text-left px-3 py-1.5 rounded-lg text-xs font-medium transition truncate ${
                      selectedCategory === c.name ? 'bg-agri-100 text-agri-800 font-bold' : 'text-gray-600 hover:bg-gray-50'
                    }`}
                  >
                    {c.name}
                  </button>
                ))}
              </div>
            </div>

            {/* Price Filter */}
            <div>
              <div className="flex items-center justify-between text-xs font-bold text-gray-700 mb-2">
                <span>Max Price:</span>
                <span className="text-agri-700 font-black">₹{priceRange}</span>
              </div>
              <input
                type="range"
                min="10"
                max="15000"
                step="50"
                value={priceRange}
                onChange={(e) => setPriceRange(Number(e.target.value))}
                className="w-full accent-agri-600"
              />
              <div className="flex justify-between text-[10px] text-gray-400 mt-1">
                <span>₹10</span>
                <span>₹15,000</span>
              </div>
            </div>

            {/* Location Filter */}
            <div>
              <label className="text-xs font-bold text-gray-700 mb-2 block">{t.filterByLocation}</label>
              <select
                value={selectedLocation}
                onChange={(e) => setSelectedLocation(e.target.value)}
                className="w-full p-2.5 bg-gray-50 border border-gray-200 rounded-xl text-xs font-medium text-gray-700 focus:outline-none focus:ring-2 focus:ring-agri-500"
              >
                <option value="All">All States (Nationwide)</option>
                <option value="Maharashtra">Maharashtra</option>
                <option value="Punjab">Punjab</option>
                <option value="Madhya Pradesh">Madhya Pradesh</option>
                <option value="Tamil Nadu">Tamil Nadu</option>
                <option value="Gujarat">Gujarat</option>
                <option value="Karnataka">Karnataka</option>
              </select>
            </div>
          </div>
        </div>

        {/* PRODUCTS GRID */}
        <div className="lg:col-span-3 space-y-6">
          {/* Sorting & Result Counts */}
          <div className="flex flex-wrap items-center justify-between gap-4 bg-white p-4 rounded-2xl border border-gray-100 shadow-sm text-xs">
            <span className="font-semibold text-gray-600">
              Showing <strong className="text-gray-900">{products.length}</strong> available products
            </span>

            <div className="flex items-center gap-2">
              <span className="text-gray-500 font-medium">Sort By:</span>
              <select
                value={sortBy}
                onChange={(e) => setSortBy(e.target.value)}
                className="p-2 bg-gray-50 border border-gray-200 rounded-lg text-xs font-bold text-gray-700 focus:outline-none"
              >
                <option value="newest">Newest First</option>
                <option value="price-low">Price: Low to High</option>
                <option value="price-high">Price: High to Low</option>
                <option value="rating">Highest Rated</option>
              </select>
            </div>
          </div>

          {products.length === 0 ? (
            <div className="text-center py-20 bg-white rounded-3xl border border-gray-100 p-8">
              <span className="text-5xl block mb-3">🌾</span>
              <h3 className="text-lg font-bold text-gray-800">No products match your active filters</h3>
              <p className="text-xs text-gray-500 mt-1 max-w-sm mx-auto">
                Try widening your search keyword, adjusting your price range, or selecting "All Categories".
              </p>
            </div>
          ) : (
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
              {products.map((p) => (
                <ProductCard
                  key={p._id}
                  t={t}
                  product={p}
                  onAddToCart={onAddToCart}
                  onToggleWishlist={onToggleWishlist}
                  isWishlisted={wishlist.includes(p._id)}
                  onOpenProduct={onOpenProduct}
                />
              ))}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}

// 4. AI CROP DOCTOR VIEW
function CropDoctorView({ t, cropHint, setCropHint, uploadedLeafImage, setUploadedLeafImage, handleLeafUpload, handleDiagnose, isAnalyzing, diagnosisResult, presets, onAddToCart }) {
  const fileInputRef = useRef(null);

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10">
      {/* Header */}
      <div className="text-center max-w-3xl mx-auto mb-10">
        <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-emerald-100 text-emerald-800 text-xs font-bold mb-3 border border-emerald-200">
          <span>🔬</span>
          <span>FastAPI Plant Pathology Deep Neural Engine</span>
        </div>
        <h1 className="text-3xl sm:text-4xl font-extrabold text-gray-900 tracking-tight">
          {t.cropDoctorTitle}
        </h1>
        <p className="text-sm text-gray-500 mt-2 leading-relaxed">
          {t.cropDoctorSubtitle}
        </p>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
        {/* LEFT COLUMN: UPLOAD & INPUT */}
        <div className="lg:col-span-5 space-y-6">
          <div className="bg-white p-6 rounded-3xl border border-gray-100 shadow-sm space-y-6">
            <h3 className="text-sm font-bold text-gray-900">1. Select or Capture Affected Leaf</h3>

            {/* Crop Selector */}
            <div>
              <label className="text-xs font-bold text-gray-700 mb-1.5 block">
                {t.selectCropHint}
              </label>
              <select
                value={cropHint}
                onChange={(e) => setCropHint(e.target.value)}
                className="w-full p-3 bg-gray-50 border border-gray-200 rounded-xl text-xs font-semibold text-gray-800 focus:outline-none focus:ring-2 focus:ring-emerald-500"
              >
                <option value="Tomato">Tomato (टमाटर / टोमॅटो)</option>
                <option value="Potato">Potato (आलू / बटाटा)</option>
                <option value="Rice">Rice / Paddy (धान / भात)</option>
                <option value="Corn">Corn / Maize (मक्का / मका)</option>
                <option value="Cotton">Cotton (कपास / कापूस)</option>
                <option value="Chilli">Chilli / Pepper (मिर्च / मिरची)</option>
                <option value="Grape">Grape (अंगूर / द्राक्षे)</option>
                <option value="Apple">Apple (सेब / सफरचंद)</option>
              </select>
            </div>

            {/* Upload Box */}
            <div
              onClick={() => fileInputRef.current && fileInputRef.current.click()}
              className="border-2 border-dashed border-emerald-300 hover:border-emerald-500 rounded-2xl p-6 text-center bg-emerald-50/30 hover:bg-emerald-50/60 transition cursor-pointer relative group"
            >
              <input
                ref={fileInputRef}
                type="file"
                accept="image/*"
                onChange={handleLeafUpload}
                className="hidden"
              />

              {uploadedLeafImage ? (
                <div className="space-y-3">
                  <img
                    src={uploadedLeafImage}
                    alt="Uploaded leaf"
                    className="w-full h-48 object-cover rounded-xl shadow-md mx-auto"
                  />
                  <p className="text-xs font-bold text-emerald-700">✓ Leaf Image Loaded (Click to change)</p>
                </div>
              ) : (
                <div className="space-y-2 py-4">
                  <span className="text-4xl block">🍃</span>
                  <p className="text-xs font-bold text-gray-800">{t.uploadLeafInstruction}</p>
                  <p className="text-[11px] text-gray-400">Supports JPG, PNG, WebP up to 15 MB</p>
                </div>
              )}
            </div>

            {/* Presets (One-click Testing) */}
            <div>
              <p className="text-[11px] font-bold text-gray-500 uppercase tracking-wider mb-2">Or test instantly with sample infected leaves:</p>
              <div className="grid grid-cols-2 gap-2">
                {presets.map((sample, idx) => (
                  <button
                    key={idx}
                    type="button"
                    onClick={() => {
                      setCropHint(sample.crop);
                      setUploadedLeafImage(sample.image);
                    }}
                    className="p-2 bg-gray-50 hover:bg-emerald-50 border border-gray-200 hover:border-emerald-300 rounded-xl text-left transition flex items-center gap-2 group"
                  >
                    <img src={sample.image} alt={sample.name} className="w-10 h-10 rounded-lg object-cover flex-shrink-0" />
                    <div className="overflow-hidden">
                      <p className="text-[11px] font-bold text-gray-800 truncate group-hover:text-emerald-700">{sample.name}</p>
                      <p className="text-[9px] text-gray-400 truncate">{sample.crop}</p>
                    </div>
                  </button>
                ))}
              </div>
            </div>

            {/* Action Button */}
            <button
              onClick={handleDiagnose}
              disabled={isAnalyzing || !uploadedLeafImage}
              className={`w-full py-3.5 rounded-2xl text-xs font-bold shadow-lg transition flex items-center justify-center gap-2 ${
                isAnalyzing || !uploadedLeafImage
                  ? 'bg-gray-300 text-gray-500 cursor-not-allowed'
                  : 'bg-emerald-600 hover:bg-emerald-700 text-white shadow-emerald-600/30'
              }`}
            >
              {isAnalyzing ? (
                <>
                  <span className="animate-spin text-sm">🔄</span>
                  <span>{t.analyzing}</span>
                </>
              ) : (
                <>
                  <span>🔬</span>
                  <span>{t.btnDiagnose}</span>
                </>
              )}
            </button>
          </div>
        </div>

        {/* RIGHT COLUMN: DIAGNOSTIC REPORT */}
        <div className="lg:col-span-7 space-y-6">
          {!diagnosisResult ? (
            <div className="bg-white p-12 rounded-3xl border border-gray-100 shadow-sm text-center space-y-4">
              <div className="w-20 h-20 rounded-full bg-emerald-50 text-emerald-600 text-4xl flex items-center justify-center mx-auto shadow-inner">
                🌿
              </div>
              <h3 className="text-lg font-bold text-gray-800">No Leaf Diagnosis Requested Yet</h3>
              <p className="text-xs text-gray-500 max-w-md mx-auto leading-relaxed">
                Upload or select a crop leaf image on the left and click <strong>"{t.btnDiagnose}"</strong> to receive a full botanical pathology analysis.
              </p>
            </div>
          ) : (
            <div className="bg-white p-8 rounded-3xl border border-gray-100 shadow-sm space-y-6 animate-fadeIn">
              {/* Header Badge */}
              <div className="flex flex-wrap items-center justify-between gap-4 pb-4 border-b border-gray-100">
                <div>
                  <span className="text-[10px] uppercase font-black tracking-wider text-emerald-700 bg-emerald-100 px-2.5 py-1 rounded-full">
                    {t.diagnosticReport}
                  </span>
                  <h2 className="text-2xl font-black text-gray-900 mt-2">
                    {diagnosisResult.disease}
                  </h2>
                  <p className="text-xs text-gray-500 font-semibold">
                    Crop: <span className="text-gray-900">{diagnosisResult.crop}</span>
                  </p>
                </div>

                <div className="text-right">
                  <div className="text-3xl font-black text-emerald-600">
                    {diagnosisResult.confidence}%
                  </div>
                  <p className="text-[10px] text-gray-400 font-bold uppercase">{t.confidenceScore}</p>
                </div>
              </div>

              {/* Foliage Metrics */}
              {diagnosisResult.metrics && (
                <div className="grid grid-cols-3 gap-3 bg-gray-50 p-4 rounded-2xl text-center">
                  <div>
                    <span className="text-[10px] text-gray-400 block font-bold">Vegetation Index</span>
                    <span className="text-sm font-black text-agri-700">{diagnosisResult.metrics.green_vegetation_pct}%</span>
                  </div>
                  <div>
                    <span className="text-[10px] text-gray-400 block font-bold">Chlorosis (Yellowing)</span>
                    <span className="text-sm font-black text-amber-600">{diagnosisResult.metrics.chlorosis_yellow_pct}%</span>
                  </div>
                  <div>
                    <span className="text-[10px] text-gray-400 block font-bold">Necrosis (Lesions)</span>
                    <span className="text-sm font-black text-red-600">{diagnosisResult.metrics.necrosis_spot_pct}%</span>
                  </div>
                </div>
              )}

              {/* Symptoms */}
              {diagnosisResult.symptoms && (
                <div>
                  <h4 className="text-xs font-bold text-gray-900 uppercase tracking-wider mb-2 flex items-center gap-1.5">
                    <span>🔍</span>
                    <span>{t.symptomsTitle}</span>
                  </h4>
                  <ul className="space-y-1.5 text-xs text-gray-600">
                    {diagnosisResult.symptoms.map((sym, idx) => (
                      <li key={idx} className="flex items-start gap-2">
                        <span className="text-emerald-500 font-bold">•</span>
                        <span>{sym}</span>
                      </li>
                    ))}
                  </ul>
                </div>
              )}

              {/* Causes */}
              {diagnosisResult.causes && (
                <div>
                  <h4 className="text-xs font-bold text-gray-900 uppercase tracking-wider mb-2 flex items-center gap-1.5">
                    <span>🧪</span>
                    <span>{t.causesTitle}</span>
                  </h4>
                  <ul className="space-y-1.5 text-xs text-gray-600">
                    {diagnosisResult.causes.map((cau, idx) => (
                      <li key={idx} className="flex items-start gap-2">
                        <span className="text-amber-500 font-bold">•</span>
                        <span>{cau}</span>
                      </li>
                    ))}
                  </ul>
                </div>
              )}

              {/* Immediate Actions */}
              {diagnosisResult.suggested_actions && (
                <div className="bg-emerald-50/60 p-4 rounded-2xl border border-emerald-100">
                  <h4 className="text-xs font-bold text-emerald-900 uppercase tracking-wider mb-2 flex items-center gap-1.5">
                    <span>⚡</span>
                    <span>{t.actionsTitle}</span>
                  </h4>
                  <ul className="space-y-1 text-xs text-emerald-950 font-medium">
                    {diagnosisResult.suggested_actions.map((act, idx) => (
                      <li key={idx} className="flex items-start gap-2">
                        <span>✓</span>
                        <span>{act}</span>
                      </li>
                    ))}
                  </ul>
                </div>
              )}

              {/* Treatment Protocols */}
              {diagnosisResult.treatment && (
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <div className="bg-green-50 p-4 rounded-2xl border border-green-100">
                    <h5 className="text-xs font-bold text-green-900 mb-1">🌿 {t.treatmentOrganic}</h5>
                    <p className="text-xs text-green-950 leading-relaxed">{diagnosisResult.treatment.organic}</p>
                  </div>
                  <div className="bg-blue-50 p-4 rounded-2xl border border-blue-100">
                    <h5 className="text-xs font-bold text-blue-900 mb-1">🔬 {t.treatmentChemical}</h5>
                    <p className="text-xs text-blue-950 leading-relaxed">{diagnosisResult.treatment.chemical}</p>
                  </div>
                </div>
              )}

              {/* Recommended Agriamart Products */}
              {diagnosisResult.recommended_products && diagnosisResult.recommended_products.length > 0 && (
                <div className="pt-4 border-t border-gray-100">
                  <h4 className="text-xs font-bold text-gray-900 uppercase tracking-wider mb-3 flex items-center gap-1.5">
                    <span>🛒</span>
                    <span>{t.recommendedProductsTitle}</span>
                  </h4>
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                    {diagnosisResult.recommended_products.map((rec, idx) => (
                      <div key={idx} className="p-3 bg-gray-50 border border-gray-100 rounded-2xl flex items-center justify-between gap-3">
                        <div className="overflow-hidden">
                          <p className="text-xs font-bold text-gray-900 truncate">{rec.name}</p>
                          <p className="text-[10px] text-gray-500 truncate">{rec.benefit}</p>
                          {rec.price && <p className="text-xs font-black text-agri-700 mt-1">₹{rec.price} /{rec.unit || 'pack'}</p>}
                        </div>
                        {rec.productId && (
                          <button
                            onClick={() => onAddToCart({ _id: rec.productId, name: rec.name, price: rec.price, unit: rec.unit, images: [rec.image] }, 1)}
                            className="px-3 py-1.5 rounded-xl bg-agri-700 hover:bg-agri-800 text-white text-xs font-bold flex-shrink-0"
                          >
                            + Add
                          </button>
                        )}
                      </div>
                    ))}
                  </div>
                </div>
              )}

              {/* Legal Disclaimer */}
              <div className="bg-amber-50 p-4 rounded-2xl border border-amber-200/80 text-[11px] text-amber-900 flex items-start gap-2.5">
                <span className="text-lg flex-shrink-0">⚠️</span>
                <p className="leading-relaxed">
                  <strong>{t.disclaimerAlert}</strong>
                </p>
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}

// 5. MY ORDERS VIEW
function MyOrdersView({ t, orders, onRefresh, onTrackOrder, token, showToast }) {
  const cancelOrder = async (orderId) => {
    if (!confirm('Are you sure you want to cancel this order?')) return;
    try {
      const res = await fetch(`${API_BASE}/orders/${orderId}/cancel`, {
        method: 'PUT',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${token}`
        },
        body: JSON.stringify({ reason: 'Customer requested cancellation' })
      });
      const data = await res.json();
      if (data.success) {
        showToast('Order cancelled successfully.');
        onRefresh();
      } else {
        showToast(data.message || 'Unable to cancel', 'error');
      }
    } catch (e) {
      showToast('Connection error', 'error');
    }
  };

  return (
    <div className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8 py-10">
      <div className="flex items-center justify-between mb-8">
        <div>
          <h1 className="text-3xl font-extrabold text-gray-900">📦 {t.navMyOrders}</h1>
          <p className="text-sm text-gray-500">Track current shipments and view transaction invoices</p>
        </div>
        <button onClick={onRefresh} className="p-2 rounded-xl bg-gray-100 hover:bg-gray-200 text-xs font-bold text-gray-700">
          🔄 Refresh
        </button>
      </div>

      {orders.length === 0 ? (
        <div className="bg-white rounded-3xl p-12 text-center border border-gray-100 shadow-sm">
          <span className="text-5xl block mb-3">📦</span>
          <h3 className="text-lg font-bold text-gray-800">No Orders Placed Yet</h3>
          <p className="text-xs text-gray-500 mt-1">Visit the marketplace or fertilizer shop to order fresh harvest or inputs!</p>
        </div>
      ) : (
        <div className="space-y-4">
          {orders.map((ord) => (
            <div key={ord._id} className="bg-white rounded-3xl border border-gray-100 p-6 shadow-sm flex flex-col md:flex-row md:items-center justify-between gap-6">
              <div className="space-y-2">
                <div className="flex items-center gap-3">
                  <span className="text-sm font-black text-gray-900">#{ord.orderNumber}</span>
                  <span className={`px-2.5 py-0.5 rounded-full text-[10px] font-black uppercase ${
                    ord.orderStatus === 'Delivered' ? 'bg-green-100 text-green-800' :
                    ord.orderStatus === 'Cancelled' ? 'bg-red-100 text-red-800' : 'bg-agri-100 text-agri-800'
                  }`}>
                    {ord.orderStatus}
                  </span>
                  <span className="text-xs text-gray-400 font-medium">
                    {new Date(ord.createdAt).toLocaleDateString()}
                  </span>
                </div>

                <div className="text-xs text-gray-600">
                  {ord.items.map((it, idx) => (
                    <span key={idx} className="mr-2">
                      {it.quantity} {it.unit} × {it.name}{idx < ord.items.length - 1 ? ',' : ''}
                    </span>
                  ))}
                </div>

                <p className="text-xs text-gray-500">
                  Payment: <strong>{ord.paymentMethod}</strong> ({ord.paymentStatus})
                </p>
              </div>

              <div className="flex items-center gap-4 border-t md:border-t-0 pt-3 md:pt-0">
                <div className="text-right">
                  <span className="text-xl font-black text-gray-900">₹{ord.totalPrice}</span>
                  <p className="text-[10px] text-gray-400">Total Paid</p>
                </div>

                <div className="flex items-center gap-2">
                  <button
                    onClick={() => onTrackOrder(ord)}
                    className="px-4 py-2 rounded-xl bg-agri-700 hover:bg-agri-800 text-white text-xs font-bold shadow-sm"
                  >
                    Track
                  </button>
                  {ord.orderStatus === 'Placed' && (
                    <button
                      onClick={() => cancelOrder(ord._id)}
                      className="px-3 py-2 rounded-xl bg-red-50 hover:bg-red-100 text-red-600 text-xs font-bold"
                    >
                      Cancel
                    </button>
                  )}
                </div>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}

// 6. FARMER & SELLER DASHBOARDS
function FarmerDashboardView({ t, user, listings, orders, onRefresh, onAddNew, onEdit, token, showToast }) {
  const deleteProduct = async (id) => {
    if (!confirm('Are you sure you want to delete this listing?')) return;
    try {
      const res = await fetch(`${API_BASE}/products/${id}`, {
        method: 'DELETE',
        headers: { Authorization: `Bearer ${token}` }
      });
      const data = await res.json();
      if (data.success) {
        showToast('Product listing deleted');
        onRefresh();
      }
    } catch (e) { showToast('Error deleting product', 'error'); }
  };

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10 space-y-8">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-agri-100 text-agri-800 text-xs font-bold mb-2">
            <span>🚜</span>
            <span>Verified Farmer Portal</span>
          </div>
          <h1 className="text-3xl font-extrabold text-gray-900">{user?.name}'s Farm Hub</h1>
          <p className="text-xs text-gray-500">Location: {user?.village}, {user?.district}, {user?.state}</p>
        </div>

        <button
          onClick={onAddNew}
          className="px-5 py-3 rounded-2xl bg-agri-700 hover:bg-agri-800 text-white text-xs font-bold shadow-lg shadow-agri-700/20 flex items-center gap-2"
        >
          <span>+</span>
          <span>{t.addNewProduct}</span>
        </button>
      </div>

      {/* Metrics */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-6">
        <div className="bg-white p-6 rounded-3xl border border-gray-100 shadow-sm">
          <p className="text-xs font-bold text-gray-400 uppercase">{t.listedProducts}</p>
          <p className="text-3xl font-black text-gray-900 mt-2">{listings.length}</p>
        </div>
        <div className="bg-white p-6 rounded-3xl border border-gray-100 shadow-sm">
          <p className="text-xs font-bold text-gray-400 uppercase">{t.totalOrdersCount}</p>
          <p className="text-3xl font-black text-gray-900 mt-2">{orders.length}</p>
        </div>
        <div className="bg-white p-6 rounded-3xl border border-gray-100 shadow-sm">
          <p className="text-xs font-bold text-gray-400 uppercase">{t.totalSales}</p>
          <p className="text-3xl font-black text-emerald-600 mt-2">
            ₹{orders.reduce((sum, o) => sum + (o.totalPrice || 0), 0)}
          </p>
        </div>
      </div>

      {/* Listings Table */}
      <div className="bg-white rounded-3xl border border-gray-100 shadow-sm overflow-hidden p-6 space-y-4">
        <h3 className="text-base font-bold text-gray-900">Your Agricultural Harvest Listings</h3>
        {listings.length === 0 ? (
          <p className="text-xs text-gray-500 py-6 text-center">No farm products uploaded yet. Click "+ Upload New Product" above.</p>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs">
              <thead className="bg-gray-50 text-gray-400 uppercase text-[10px]">
                <tr>
                  <th className="p-3">Product</th>
                  <th className="p-3">Category</th>
                  <th className="p-3">Price</th>
                  <th className="p-3">Available Stock</th>
                  <th className="p-3">Status</th>
                  <th className="p-3 text-right">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-gray-100">
                {listings.map((p) => (
                  <tr key={p._id} className="hover:bg-gray-50/50">
                    <td className="p-3 font-bold text-gray-900 flex items-center gap-2">
                      <img src={(p.images && p.images[0]) || ''} className="w-9 h-9 rounded-lg object-cover" />
                      <span>{p.name}</span>
                    </td>
                    <td className="p-3 text-gray-600">{p.category}</td>
                    <td className="p-3 font-black text-gray-900">₹{p.price} /{p.unit}</td>
                    <td className="p-3 text-gray-700">{p.availableQuantity} {p.unit}</td>
                    <td className="p-3">
                      <span className="px-2 py-0.5 rounded-full text-[10px] font-bold bg-green-100 text-green-800">
                        {p.status}
                      </span>
                    </td>
                    <td className="p-3 text-right space-x-2">
                      <button onClick={() => onEdit(p)} className="text-blue-600 font-bold hover:underline">Edit</button>
                      <button onClick={() => deleteProduct(p._id)} className="text-red-600 font-bold hover:underline">Delete</button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>

      {/* Orders Received */}
      <div className="bg-white rounded-3xl border border-gray-100 shadow-sm overflow-hidden p-6 space-y-4">
        <h3 className="text-base font-bold text-gray-900">Orders Received from Buyers</h3>
        {orders.length === 0 ? (
          <p className="text-xs text-gray-500 py-6 text-center">No orders received yet.</p>
        ) : (
          <div className="space-y-3">
            {orders.map((ord) => (
              <div key={ord._id} className="p-4 rounded-2xl bg-gray-50 border border-gray-100 flex flex-wrap items-center justify-between gap-4 text-xs">
                <div>
                  <span className="font-bold text-gray-900">Order #{ord.orderNumber}</span>
                  <p className="text-gray-500">Customer: <strong>{ord.userName}</strong> ({ord.userPhone})</p>
                  <p className="text-gray-400 text-[11px]">Address: {ord.shippingAddress?.addressLine}, {ord.shippingAddress?.village}, {ord.shippingAddress?.district}</p>
                </div>
                <div className="text-right">
                  <span className="text-sm font-black text-gray-900">₹{ord.totalPrice}</span>
                  <p className="text-[10px] font-bold text-agri-700">{ord.orderStatus}</p>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}

function SellerDashboardView({ t, user, listings, orders, onRefresh, onAddNew, onEdit, token, showToast }) {
  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10 space-y-8">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-harvest-100 text-harvest-800 text-xs font-bold mb-2">
            <span>🏪</span>
            <span>Fertilizer & Agro-Chemical Shop Portal</span>
          </div>
          <h1 className="text-3xl font-extrabold text-gray-900">{user?.shopName || user?.name}</h1>
          <p className="text-xs text-gray-500">GST: {user?.gstNumber || 'Verified License'}</p>
        </div>

        <button
          onClick={onAddNew}
          className="px-5 py-3 rounded-2xl bg-agri-700 hover:bg-agri-800 text-white text-xs font-bold shadow-lg flex items-center gap-2"
        >
          <span>+</span>
          <span>Upload Agro Supply / Chemical</span>
        </button>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-3 gap-6">
        <div className="bg-white p-6 rounded-3xl border border-gray-100 shadow-sm">
          <p className="text-xs font-bold text-gray-400 uppercase">Chemicals & Seeds Listed</p>
          <p className="text-3xl font-black text-gray-900 mt-2">{listings.length}</p>
        </div>
        <div className="bg-white p-6 rounded-3xl border border-gray-100 shadow-sm">
          <p className="text-xs font-bold text-gray-400 uppercase">Farmer Orders Fulfilled</p>
          <p className="text-3xl font-black text-gray-900 mt-2">{orders.length}</p>
        </div>
        <div className="bg-white p-6 rounded-3xl border border-gray-100 shadow-sm">
          <p className="text-xs font-bold text-gray-400 uppercase">Gross Revenue</p>
          <p className="text-3xl font-black text-emerald-600 mt-2">
            ₹{orders.reduce((sum, o) => sum + (o.totalPrice || 0), 0)}
          </p>
        </div>
      </div>

      {/* Inventory */}
      <div className="bg-white rounded-3xl border border-gray-100 shadow-sm overflow-hidden p-6 space-y-4">
        <h3 className="text-base font-bold text-gray-900">Active Fertilizer & Agro-Input Inventory</h3>
        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs">
            <thead className="bg-gray-50 text-gray-400 uppercase text-[10px]">
              <tr>
                <th className="p-3">Product Name</th>
                <th className="p-3">Category</th>
                <th className="p-3">Active Ingredients</th>
                <th className="p-3">Price</th>
                <th className="p-3">Stock Units</th>
                <th className="p-3 text-right">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-gray-100">
              {listings.map((p) => (
                <tr key={p._id} className="hover:bg-gray-50/50">
                  <td className="p-3 font-bold text-gray-900 flex items-center gap-2">
                    <img src={(p.images && p.images[0]) || ''} className="w-9 h-9 rounded-lg object-cover" />
                    <span>{p.name}</span>
                  </td>
                  <td className="p-3 text-gray-600">{p.category}</td>
                  <td className="p-3 text-gray-500 truncate max-w-xs">{p.fertilizerInfo?.activeIngredients || 'Standard'}</td>
                  <td className="p-3 font-black text-gray-900">₹{p.price} /{p.unit}</td>
                  <td className="p-3 font-semibold text-gray-700">{p.availableQuantity}</td>
                  <td className="p-3 text-right">
                    <button onClick={() => onEdit(p)} className="text-blue-600 font-bold hover:underline">Edit</button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}

// 7. WEBSITE OWNER ADMIN DASHBOARD (SECURE & COMPREHENSIVE)
function AdminDashboardView({ t, stats, users, products, orders, settings, analytics, adminTab, setAdminTab, onRefresh, token, showToast }) {
  const farmers = users.filter(u => u.role === 'farmer');
  const sellers = users.filter(u => u.role === 'seller');

  const toggleUserBlock = async (userId) => {
    try {
      const res = await fetch(`${API_BASE}/admin/users/${userId}/block`, {
        method: 'PUT',
        headers: { Authorization: `Bearer ${token}` }
      });
      const data = await res.json();
      if (data.success) {
        showToast(data.message);
        onRefresh();
      }
    } catch (e) { showToast('Error toggling block', 'error'); }
  };

  const deleteUser = async (userId, name) => {
    if (!confirm(`Are you sure you want to delete account "${name}"? This action is permanent.`)) return;
    try {
      const res = await fetch(`${API_BASE}/admin/users/${userId}`, {
        method: 'DELETE',
        headers: { Authorization: `Bearer ${token}` }
      });
      const data = await res.json();
      if (data.success) {
        showToast(data.message);
        onRefresh();
      }
    } catch (e) { showToast('Error deleting user', 'error'); }
  };

  const verifySeller = async (sellerId, status) => {
    try {
      const res = await fetch(`${API_BASE}/admin/sellers/${sellerId}/verify`, {
        method: 'PUT',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${token}`
        },
        body: JSON.stringify({ status })
      });
      const data = await res.json();
      if (data.success) {
        showToast(data.message);
        onRefresh();
      }
    } catch (e) { showToast('Error verifying seller', 'error'); }
  };

  const moderateProduct = async (productId, status) => {
    try {
      const res = await fetch(`${API_BASE}/admin/products/${productId}/moderation`, {
        method: 'PUT',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${token}`
        },
        body: JSON.stringify({ status })
      });
      const data = await res.json();
      if (data.success) {
        showToast(data.message);
        onRefresh();
      }
    } catch (e) { showToast('Error moderating product', 'error'); }
  };

  const deleteProduct = async (productId, name) => {
    if (!confirm(`Are you sure you want to permanently remove "${name}" from the platform?`)) return;
    try {
      const res = await fetch(`${API_BASE}/admin/products/${productId}`, {
        method: 'DELETE',
        headers: { Authorization: `Bearer ${token}` }
      });
      const data = await res.json();
      if (data.success) {
        showToast(data.message);
        onRefresh();
      }
    } catch (e) { showToast('Error removing product', 'error'); }
  };

  const updateOrderStatus = async (orderId, newStatus) => {
    try {
      const res = await fetch(`${API_BASE}/orders/${orderId}/status`, {
        method: 'PUT',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${token}`
        },
        body: JSON.stringify({ status: newStatus })
      });
      const data = await res.json();
      if (data.success) {
        showToast(`Order status updated to ${newStatus}`);
        onRefresh();
      }
    } catch (e) { showToast('Error updating status', 'error'); }
  };

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10 space-y-8 animate-fadeIn">
      {/* Admin Executive Header */}
      <div className="flex flex-wrap items-center justify-between gap-4 pb-6 border-b border-gray-200">
        <div>
          <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-amber-100 text-amber-950 text-xs font-black mb-2 border border-amber-300 shadow-sm">
            <span>👑</span>
            <span>Website Owner Executive Dashboard</span>
            <span className="text-amber-700">•</span>
            <span className="text-amber-800 font-semibold">{OWNER_EMAIL}</span>
          </div>
          <h1 className="text-3xl font-black text-gray-900 tracking-tight">Agriamart AI Central Governance</h1>
          <p className="text-xs text-gray-500">Master controls for platform verification, agricultural commerce, and revenue</p>
        </div>

        <button
          onClick={onRefresh}
          className="px-4 py-2.5 bg-white border border-gray-200 hover:bg-gray-50 text-gray-700 rounded-xl text-xs font-bold shadow-sm transition flex items-center gap-1.5"
        >
          <span>🔄</span>
          <span>Refresh Data</span>
        </button>
      </div>

      {/* 5 High-Level Platform Metric Cards (Total Farmers, Total Sellers, Total Products, Total Orders, Revenue) */}
      {stats && (
        <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-5 gap-4">
          <div className="bg-white p-5 rounded-3xl border border-gray-100 shadow-sm">
            <span className="text-[10px] uppercase font-bold text-gray-400">Total Farmers</span>
            <p className="text-3xl font-black text-agri-700 mt-1">{stats.totalFarmers}</p>
            <span className="text-[10px] text-gray-400">Harvest Suppliers</span>
          </div>

          <div className="bg-white p-5 rounded-3xl border border-gray-100 shadow-sm">
            <span className="text-[10px] uppercase font-bold text-gray-400">Total Sellers</span>
            <p className="text-3xl font-black text-blue-700 mt-1">{stats.totalSellers}</p>
            <span className="text-[10px] text-gray-400">Fertilizer & Agro Shops</span>
          </div>

          <div className="bg-white p-5 rounded-3xl border border-gray-100 shadow-sm">
            <span className="text-[10px] uppercase font-bold text-gray-400">Total Products</span>
            <p className="text-3xl font-black text-purple-700 mt-1">{stats.totalProducts}</p>
            <span className="text-[10px] text-gray-400">{stats.approvedProducts} Live Catalog Items</span>
          </div>

          <div className="bg-white p-5 rounded-3xl border border-gray-100 shadow-sm">
            <span className="text-[10px] uppercase font-bold text-gray-400">Total Orders</span>
            <p className="text-3xl font-black text-amber-600 mt-1">{stats.totalOrders}</p>
            <span className="text-[10px] text-gray-400">Processed Platform Wide</span>
          </div>

          <div className="bg-white p-5 rounded-3xl border border-gray-100 shadow-sm">
            <span className="text-[10px] uppercase font-bold text-gray-400">Gross Revenue</span>
            <p className="text-3xl font-black text-emerald-600 mt-1">₹{stats.totalRevenue.toLocaleString()}</p>
            <span className="text-[10px] text-emerald-700 font-bold">100% Retained by Farmers/Shops</span>
          </div>
        </div>
      )}

      {/* 7 Dedicated Admin Navigation Tabs */}
      <div className="flex items-center gap-2 overflow-x-auto pb-2 border-b border-gray-200 text-xs font-bold no-scrollbar">
        <button
          onClick={() => setAdminTab('overview')}
          className={`px-4 py-2 rounded-xl transition whitespace-nowrap ${
            adminTab === 'overview' ? 'bg-amber-600 text-white shadow-md' : 'text-gray-600 hover:bg-gray-100'
          }`}
        >
          📊 Overview
        </button>

        <button
          onClick={() => setAdminTab('farmers')}
          className={`px-4 py-2 rounded-xl transition whitespace-nowrap ${
            adminTab === 'farmers' ? 'bg-amber-600 text-white shadow-md' : 'text-gray-600 hover:bg-gray-100'
          }`}
        >
          🚜 Manage Farmers ({farmers.length})
        </button>

        <button
          onClick={() => setAdminTab('sellers')}
          className={`px-4 py-2 rounded-xl transition whitespace-nowrap ${
            adminTab === 'sellers' ? 'bg-amber-600 text-white shadow-md' : 'text-gray-600 hover:bg-gray-100'
          }`}
        >
          🏪 Manage Sellers ({sellers.length})
        </button>

        <button
          onClick={() => setAdminTab('products')}
          className={`px-4 py-2 rounded-xl transition whitespace-nowrap ${
            adminTab === 'products' ? 'bg-amber-600 text-white shadow-md' : 'text-gray-600 hover:bg-gray-100'
          }`}
        >
          📦 Approve Products ({products.length})
        </button>

        <button
          onClick={() => setAdminTab('orders')}
          className={`px-4 py-2 rounded-xl transition whitespace-nowrap ${
            adminTab === 'orders' ? 'bg-amber-600 text-white shadow-md' : 'text-gray-600 hover:bg-gray-100'
          }`}
        >
          🛒 Manage Orders ({orders.length})
        </button>

        <button
          onClick={() => setAdminTab('settings')}
          className={`px-4 py-2 rounded-xl transition whitespace-nowrap ${
            adminTab === 'settings' ? 'bg-amber-600 text-white shadow-md' : 'text-gray-600 hover:bg-gray-100'
          }`}
        >
          ⚙️ Website Settings
        </button>

        <button
          onClick={() => setAdminTab('analytics')}
          className={`px-4 py-2 rounded-xl transition whitespace-nowrap ${
            adminTab === 'analytics' ? 'bg-amber-600 text-white shadow-md' : 'text-gray-600 hover:bg-gray-100'
          }`}
        >
          📈 Analytics
        </button>
      </div>

      {/* TAB 1: OVERVIEW */}
      {adminTab === 'overview' && (
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">
          <div className="lg:col-span-8 bg-white rounded-3xl border border-gray-100 shadow-sm p-6 space-y-4">
            <h3 className="text-sm font-bold text-gray-900">Recent Platform Operations</h3>
            <div className="divide-y divide-gray-100">
              {stats?.recentActivities && stats.recentActivities.length > 0 ? (
                stats.recentActivities.map((act, idx) => (
                  <div key={idx} className="py-3 flex items-center justify-between text-xs">
                    <div className="flex items-center gap-3">
                      <span className="w-8 h-8 rounded-full bg-gray-100 flex items-center justify-center text-sm">
                        {act.type === 'order' ? '🛒' : '👤'}
                      </span>
                      <div>
                        <p className="font-bold text-gray-900">{act.title}</p>
                        <p className="text-gray-400 text-[11px]">{act.detail}</p>
                      </div>
                    </div>
                    <span className="text-[10px] text-gray-400">{new Date(act.timestamp).toLocaleTimeString()}</span>
                  </div>
                ))
              ) : (
                <p className="text-xs text-gray-400 py-4">No recent activity logged.</p>
              )}
            </div>
          </div>

          <div className="lg:col-span-4 space-y-4">
            <div className="bg-amber-50 rounded-3xl border border-amber-200/80 p-6 text-xs text-amber-950 space-y-2">
              <span className="font-bold text-amber-900 flex items-center gap-1.5">
                <span>🛡️</span>
                <span>Owner Security Status</span>
              </span>
              <p className="leading-relaxed">
                Logged in securely as <strong>{OWNER_EMAIL}</strong>.
                Role-based middleware actively protects all <code>/api/admin/*</code> routes with HMAC-SHA256 JWT tokens.
              </p>
            </div>

            <div className="bg-white rounded-3xl border border-gray-100 shadow-sm p-6 text-xs space-y-3">
              <span className="font-bold text-gray-900 block">Quick Administrative Actions</span>
              <button
                onClick={() => setAdminTab('farmers')}
                className="w-full text-left p-2.5 bg-gray-50 hover:bg-gray-100 rounded-xl font-medium transition"
              >
                🚜 Verify & Moderate Farmers →
              </button>
              <button
                onClick={() => setAdminTab('sellers')}
                className="w-full text-left p-2.5 bg-gray-50 hover:bg-gray-100 rounded-xl font-medium transition"
              >
                🏪 Review Fertilizer Dealer Shops →
              </button>
              <button
                onClick={() => setAdminTab('products')}
                className="w-full text-left p-2.5 bg-gray-50 hover:bg-gray-100 rounded-xl font-medium transition"
              >
                📦 Inspect Active Product Catalog →
              </button>
            </div>
          </div>
        </div>
      )}

      {/* TAB 2: MANAGE FARMERS */}
      {adminTab === 'farmers' && (
        <div className="bg-white rounded-3xl border border-gray-100 shadow-sm overflow-hidden p-6 space-y-4">
          <div className="flex items-center justify-between">
            <h3 className="text-sm font-bold text-gray-900">Registered Agricultural Farmers ({farmers.length})</h3>
            <span className="text-xs text-gray-500">Farmers can list fruits, vegetables, grains, pulses, and spices</span>
          </div>

          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs">
              <thead className="bg-gray-50 text-gray-400 uppercase text-[10px]">
                <tr>
                  <th className="p-3">Farmer Name</th>
                  <th className="p-3">Email & Mobile</th>
                  <th className="p-3">Location</th>
                  <th className="p-3">Farm Details</th>
                  <th className="p-3">Account Status</th>
                  <th className="p-3 text-right">Owner Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-gray-100">
                {farmers.map((f) => (
                  <tr key={f._id} className="hover:bg-gray-50/50">
                    <td className="p-3 font-bold text-gray-900 flex items-center gap-2">
                      <div className="w-8 h-8 rounded-full bg-emerald-100 text-emerald-800 flex items-center justify-center font-black">
                        {f.name.charAt(0)}
                      </div>
                      <span>{f.name}</span>
                    </td>
                    <td className="p-3">
                      <p className="text-gray-800 font-medium">{f.email}</p>
                      <p className="text-gray-400 text-[11px]">{f.phone || 'No phone'}</p>
                    </td>
                    <td className="p-3 text-gray-600">
                      {f.village ? `${f.village}, ${f.district}, ${f.state}` : 'Registered Producer'}
                    </td>
                    <td className="p-3 text-gray-500 max-w-xs truncate">{f.farmDetails || 'N/A'}</td>
                    <td className="p-3">
                      <span className={`px-2 py-0.5 rounded-full text-[10px] font-bold ${
                        f.isBlocked ? 'bg-red-100 text-red-700' : 'bg-green-100 text-green-700'
                      }`}>
                        {f.isBlocked ? 'Blocked' : 'Active'}
                      </span>
                    </td>
                    <td className="p-3 text-right space-x-2">
                      <button
                        onClick={() => toggleUserBlock(f._id)}
                        className={`font-bold hover:underline ${f.isBlocked ? 'text-green-600' : 'text-amber-600'}`}
                      >
                        {f.isBlocked ? 'Unblock' : 'Block'}
                      </button>
                      <button
                        onClick={() => deleteUser(f._id, f.name)}
                        className="font-bold text-red-600 hover:underline"
                      >
                        Delete
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {/* TAB 3: MANAGE SELLERS */}
      {adminTab === 'sellers' && (
        <div className="bg-white rounded-3xl border border-gray-100 shadow-sm overflow-hidden p-6 space-y-4">
          <div className="flex items-center justify-between">
            <h3 className="text-sm font-bold text-gray-900">Fertilizer & Agro-Chemical Dealers ({sellers.length})</h3>
            <span className="text-xs text-gray-500">Authorized suppliers of fertilizers, pesticides, seeds & irrigation tools</span>
          </div>

          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs">
              <thead className="bg-gray-50 text-gray-400 uppercase text-[10px]">
                <tr>
                  <th className="p-3">Shop & Owner</th>
                  <th className="p-3">Email & Contact</th>
                  <th className="p-3">GST Number</th>
                  <th className="p-3">Address</th>
                  <th className="p-3">Verification</th>
                  <th className="p-3 text-right">Verification Action</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-gray-100">
                {sellers.map((s) => (
                  <tr key={s._id} className="hover:bg-gray-50/50">
                    <td className="p-3">
                      <p className="font-bold text-gray-900">{s.shopName || s.name}</p>
                      <p className="text-[11px] text-gray-400">Owner: {s.ownerName || s.name}</p>
                    </td>
                    <td className="p-3 text-gray-600">
                      <p>{s.email}</p>
                      <p className="text-[11px] text-gray-400">{s.phone}</p>
                    </td>
                    <td className="p-3 font-mono font-semibold text-gray-700">{s.gstNumber || 'Unspecified'}</td>
                    <td className="p-3 text-gray-500 max-w-xs truncate">
                      {typeof s.shopAddress === 'object' ? `${s.shopAddress.street || ''}, ${s.shopAddress.city || ''}` : (s.shopAddress || 'Shop Location')}
                    </td>
                    <td className="p-3">
                      <span className={`px-2 py-0.5 rounded-full text-[10px] font-bold ${
                        s.verificationStatus === 'verified' ? 'bg-green-100 text-green-800' :
                        s.verificationStatus === 'rejected' ? 'bg-red-100 text-red-800' : 'bg-amber-100 text-amber-800'
                      }`}>
                        {s.verificationStatus || 'verified'}
                      </span>
                    </td>
                    <td className="p-3 text-right space-x-2">
                      <button
                        onClick={() => verifySeller(s._id, 'verified')}
                        className="text-xs font-bold text-emerald-600 hover:underline"
                      >
                        Approve
                      </button>
                      <button
                        onClick={() => verifySeller(s._id, 'rejected')}
                        className="text-xs font-bold text-red-600 hover:underline"
                      >
                        Reject
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {/* TAB 4: APPROVE PRODUCTS */}
      {adminTab === 'products' && (
        <div className="bg-white rounded-3xl border border-gray-100 shadow-sm overflow-hidden p-6 space-y-4">
          <div className="flex items-center justify-between">
            <h3 className="text-sm font-bold text-gray-900">Product Moderation & Approval ({products.length})</h3>
            <span className="text-xs text-gray-500">Approve compliant produce or remove fake/counterfeit chemical listings</span>
          </div>

          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs">
              <thead className="bg-gray-50 text-gray-400 uppercase text-[10px]">
                <tr>
                  <th className="p-3">Product Name</th>
                  <th className="p-3">Seller & Type</th>
                  <th className="p-3">Category</th>
                  <th className="p-3">Price</th>
                  <th className="p-3">Stock</th>
                  <th className="p-3">Status</th>
                  <th className="p-3 text-right">Moderation Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-gray-100">
                {products.map((p) => (
                  <tr key={p._id} className="hover:bg-gray-50/50">
                    <td className="p-3 font-bold text-gray-900 flex items-center gap-2">
                      <img src={(p.images && p.images[0]) || ''} className="w-9 h-9 rounded-lg object-cover" />
                      <span className="max-w-xs truncate">{p.name}</span>
                    </td>
                    <td className="p-3">
                      <span className={`px-1.5 py-0.5 rounded text-[10px] font-bold uppercase mr-1.5 ${
                        p.sellerType === 'farmer' ? 'bg-emerald-100 text-emerald-800' : 'bg-blue-100 text-blue-800'
                      }`}>
                        {p.sellerType}
                      </span>
                      <span className="text-gray-700">{p.sellerName}</span>
                    </td>
                    <td className="p-3 text-gray-600">{p.category}</td>
                    <td className="p-3 font-black text-gray-900">₹{p.price} /{p.unit}</td>
                    <td className="p-3 text-gray-700">{p.availableQuantity} {p.unit}</td>
                    <td className="p-3">
                      <span className={`px-2 py-0.5 rounded-full text-[10px] font-bold ${
                        p.status === 'approved' ? 'bg-green-100 text-green-800' :
                        p.status === 'rejected' ? 'bg-red-100 text-red-800' : 'bg-amber-100 text-amber-800'
                      }`}>
                        {p.status}
                      </span>
                    </td>
                    <td className="p-3 text-right space-x-2">
                      {p.status !== 'approved' && (
                        <button
                          onClick={() => moderateProduct(p._id, 'approved')}
                          className="font-bold text-green-600 hover:underline"
                        >
                          Approve
                        </button>
                      )}
                      {p.status !== 'rejected' && (
                        <button
                          onClick={() => moderateProduct(p._id, 'rejected')}
                          className="font-bold text-amber-600 hover:underline"
                        >
                          Reject
                        </button>
                      )}
                      <button
                        onClick={() => deleteProduct(p._id, p.name)}
                        className="font-bold text-red-600 hover:underline"
                      >
                        Remove
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {/* TAB 5: MANAGE ORDERS */}
      {adminTab === 'orders' && (
        <div className="bg-white rounded-3xl border border-gray-100 shadow-sm overflow-hidden p-6 space-y-4">
          <div className="flex items-center justify-between">
            <h3 className="text-sm font-bold text-gray-900">Nationwide Platform Orders ({orders.length})</h3>
            <span className="text-xs text-gray-500">Live transaction ledger with full delivery lifecycle tracking</span>
          </div>

          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs">
              <thead className="bg-gray-50 text-gray-400 uppercase text-[10px]">
                <tr>
                  <th className="p-3">Order Number</th>
                  <th className="p-3">Customer Info</th>
                  <th className="p-3">Items Ordered</th>
                  <th className="p-3">Total Amount</th>
                  <th className="p-3">Payment Method</th>
                  <th className="p-3">Live Status</th>
                  <th className="p-3 text-right">Update Order</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-gray-100">
                {orders.map((ord) => (
                  <tr key={ord._id} className="hover:bg-gray-50/50">
                    <td className="p-3 font-bold text-gray-900">#{ord.orderNumber}</td>
                    <td className="p-3">
                      <p className="font-bold text-gray-800">{ord.userName}</p>
                      <p className="text-[10px] text-gray-400">{ord.userPhone}</p>
                      <p className="text-[10px] text-gray-400 truncate max-w-xs">{ord.shippingAddress?.district}, {ord.shippingAddress?.state}</p>
                    </td>
                    <td className="p-3 text-gray-600">
                      {ord.items.map((it, idx) => (
                        <div key={idx} className="truncate max-w-xs">
                          {it.quantity} {it.unit} × {it.name}
                        </div>
                      ))}
                    </td>
                    <td className="p-3 font-black text-gray-900">₹{ord.totalPrice}</td>
                    <td className="p-3 text-gray-600">
                      <span className="font-medium">{ord.paymentMethod}</span>
                      <span className={`block text-[10px] font-bold ${ord.paymentStatus === 'Paid' ? 'text-green-600' : 'text-amber-600'}`}>
                        ({ord.paymentStatus})
                      </span>
                    </td>
                    <td className="p-3">
                      <span className="px-2 py-0.5 rounded-full text-[10px] font-bold bg-agri-100 text-agri-800">
                        {ord.orderStatus}
                      </span>
                    </td>
                    <td className="p-3 text-right">
                      <select
                        value={ord.orderStatus}
                        onChange={(e) => updateOrderStatus(ord._id, e.target.value)}
                        className="p-1.5 bg-gray-50 border border-gray-200 rounded-lg text-xs font-semibold focus:outline-none"
                      >
                        <option value="Placed">Placed</option>
                        <option value="Processing">Processing</option>
                        <option value="Dispatched">Dispatched</option>
                        <option value="Out for Delivery">Out for Delivery</option>
                        <option value="Delivered">Delivered</option>
                        <option value="Cancelled">Cancelled</option>
                      </select>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {/* TAB 6: WEBSITE SETTINGS */}
      {adminTab === 'settings' && (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
          <div className="bg-white rounded-3xl border border-gray-100 shadow-sm p-6 space-y-4 text-xs">
            <h3 className="text-sm font-bold text-gray-900">Website Configuration Parameters</h3>
            <div>
              <label className="font-bold text-gray-700 block mb-1">Platform Name</label>
              <input type="text" readOnly value={settings?.platformName || 'Agriamart AI'} className="w-full p-2.5 bg-gray-50 border border-gray-200 rounded-xl" />
            </div>
            <div>
              <label className="font-bold text-gray-700 block mb-1">Official Platform Tagline</label>
              <input type="text" readOnly value={settings?.tagline || 'Smart Farming, Better Future.'} className="w-full p-2.5 bg-gray-50 border border-gray-200 rounded-xl" />
            </div>
            <div>
              <label className="font-bold text-gray-700 block mb-1">Authorized Website Owner Email</label>
              <input type="text" readOnly value={OWNER_EMAIL} className="w-full p-2.5 bg-amber-50 border border-amber-200 font-mono font-bold text-amber-900 rounded-xl" />
            </div>
            <div className="grid grid-cols-2 gap-3">
              <div>
                <label className="font-bold text-gray-700 block mb-1">Farmer Helpline</label>
                <input type="text" readOnly value={settings?.supportPhone || '1800-AGRI-MART'} className="w-full p-2.5 bg-gray-50 border border-gray-200 rounded-xl" />
              </div>
              <div>
                <label className="font-bold text-gray-700 block mb-1">Middlemen Commission</label>
                <input type="text" readOnly value={settings?.commissionRate || '0%'} className="w-full p-2.5 bg-emerald-50 border border-emerald-200 text-emerald-800 font-bold rounded-xl" />
              </div>
            </div>
          </div>

          <div className="bg-white rounded-3xl border border-gray-100 shadow-sm p-6 space-y-4 text-xs">
            <h3 className="text-sm font-bold text-gray-900">Promotional Hero Banners</h3>
            {settings?.banners && settings.banners.length > 0 ? (
              settings.banners.map((b, idx) => (
                <div key={idx} className="p-3 bg-gray-50 rounded-2xl border border-gray-100 space-y-1">
                  <p className="font-bold text-gray-900">{b.title}</p>
                  <p className="text-gray-500 text-[11px]">{b.subtitle}</p>
                  <span className="text-[10px] text-agri-700 font-semibold">Active Banner</span>
                </div>
              ))
            ) : (
              <p className="text-gray-400">No custom banners uploaded.</p>
            )}
          </div>
        </div>
      )}

      {/* TAB 7: ANALYTICS */}
      {adminTab === 'analytics' && (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-8 text-xs">
          <div className="bg-white rounded-3xl border border-gray-100 shadow-sm p-6 space-y-4">
            <h3 className="text-sm font-bold text-gray-900">Fulfillment Pipeline Breakdown</h3>
            {analytics?.orderStatuses && (
              <div className="space-y-3 pt-2">
                {Object.entries(analytics.orderStatuses).map(([status, count]) => (
                  <div key={status} className="flex items-center justify-between p-3 bg-gray-50 rounded-2xl border border-gray-100">
                    <span className="font-bold text-gray-800">{status}</span>
                    <span className="px-2.5 py-1 bg-white font-black text-gray-900 rounded-xl border border-gray-200 shadow-sm">
                      {count} orders
                    </span>
                  </div>
                ))}
              </div>
            )}
          </div>

          <div className="bg-white rounded-3xl border border-gray-100 shadow-sm p-6 space-y-4">
            <h3 className="text-sm font-bold text-gray-900">Category Catalog Distribution</h3>
            {analytics?.categoryDistribution && (
              <div className="space-y-2 pt-2">
                {Object.entries(analytics.categoryDistribution).map(([cat, count]) => (
                  <div key={cat} className="flex items-center justify-between text-xs py-1.5 border-b border-gray-100">
                    <span className="text-gray-700 font-medium">{cat}</span>
                    <span className="font-bold text-agri-700">{count} active items</span>
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>
      )}
    </div>
  );
}

// 8. CART DRAWER
function CartDrawer({ t, isOpen, onClose, cart, onUpdateQty, onRemove, subtotal, shipping, tax, total, onCheckout }) {
  return (
    <div className="fixed inset-0 z-50 overflow-hidden">
      <div className="absolute inset-0 bg-black/40 backdrop-blur-sm transition-opacity" onClick={onClose}></div>
      <div className="absolute inset-y-0 right-0 max-w-full flex pl-10">
        <div className="w-screen max-w-md bg-white shadow-2xl flex flex-col">
          <div className="p-6 border-b border-gray-100 flex items-center justify-between">
            <h2 className="text-lg font-extrabold text-gray-900 flex items-center gap-2">
              <span>🛒</span>
              <span>{t.cartTitle}</span>
            </h2>
            <button onClick={onClose} className="p-2 text-gray-400 hover:text-gray-600 rounded-full">✕</button>
          </div>

          <div className="flex-1 overflow-y-auto p-6 space-y-4">
            {cart.length === 0 ? (
              <div className="text-center py-20">
                <span className="text-4xl block mb-2">🛒</span>
                <p className="text-xs text-gray-500 font-medium">{t.cartEmpty}</p>
              </div>
            ) : (
              cart.map((item) => (
                <div key={item.product._id} className="flex items-center gap-4 p-3 bg-gray-50 rounded-2xl border border-gray-100">
                  <img
                    src={(item.product.images && item.product.images[0]) || ''}
                    alt={item.product.name}
                    className="w-16 h-16 rounded-xl object-cover bg-white"
                  />
                  <div className="flex-1 min-w-0">
                    <h4 className="text-xs font-bold text-gray-900 truncate">{item.product.name}</h4>
                    <p className="text-xs text-agri-700 font-black mt-0.5">
                      ₹{item.product.price} <span className="text-[10px] text-gray-400 font-normal">/{item.product.unit || 'kg'}</span>
                    </p>
                    <div className="flex items-center gap-2 mt-2">
                      <button
                        onClick={() => onUpdateQty(item.product._id, -1)}
                        className="w-6 h-6 rounded bg-white border border-gray-200 text-xs font-bold flex items-center justify-center hover:bg-gray-100"
                      >
                        -
                      </button>
                      <span className="text-xs font-bold px-1">{item.quantity}</span>
                      <button
                        onClick={() => onUpdateQty(item.product._id, 1)}
                        className="w-6 h-6 rounded bg-white border border-gray-200 text-xs font-bold flex items-center justify-center hover:bg-gray-100"
                      >
                        +
                      </button>
                    </div>
                  </div>
                  <button onClick={() => onRemove(item.product._id)} className="text-xs text-red-500 hover:text-red-700 p-2">
                    🗑️
                  </button>
                </div>
              ))
            )}
          </div>

          {cart.length > 0 && (
            <div className="p-6 border-t border-gray-100 bg-gray-50/50 space-y-3 text-xs">
              <div className="flex justify-between text-gray-500">
                <span>{t.subtotal}</span>
                <span className="font-bold text-gray-800">₹{subtotal}</span>
              </div>
              <div className="flex justify-between text-gray-500">
                <span>{t.tax}</span>
                <span className="font-bold text-gray-800">₹{tax}</span>
              </div>
              <div className="flex justify-between text-gray-500">
                <span>{t.shipping}</span>
                <span className="font-bold text-gray-800">
                  {shipping === 0 ? <span className="text-emerald-600 font-black">FREE</span> : `₹${shipping}`}
                </span>
              </div>
              <div className="flex justify-between text-sm font-black text-gray-900 pt-2 border-t border-gray-200">
                <span>{t.total}</span>
                <span className="text-lg text-agri-800">₹{total}</span>
              </div>

              <button
                onClick={onCheckout}
                className="w-full py-3.5 bg-agri-700 hover:bg-agri-800 text-white font-bold rounded-2xl shadow-lg transition mt-4"
              >
                {t.proceedCheckout} →
              </button>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}

// 9. CHECKOUT MODAL
function CheckoutModal({ t, user, token, cart, total, onClose, onSuccess, showToast }) {
  const [address, setAddress] = useState({
    fullName: user?.name || '',
    phone: user?.phone || '',
    addressLine: user?.address?.street || '',
    village: user?.village || 'Baramati',
    district: user?.district || 'Pune',
    state: user?.state || 'Maharashtra',
    pincode: '411038'
  });
  const [paymentMethod, setPaymentMethod] = useState('Cash on Delivery');
  const [isSubmitting, setIsSubmitting] = useState(false);

  const handlePlaceOrder = async (e) => {
    e.preventDefault();
    setIsSubmitting(true);

    try {
      let paymentResult = null;
      if (paymentMethod === 'Razorpay') {
        paymentResult = {
          id: 'pay_test_' + Date.now(),
          status: 'Success',
          method: 'UPI / NetBanking Test',
          verifiedAt: new Date().toISOString()
        };
      }

      const res = await fetch(`${API_BASE}/orders`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${token}`
        },
        body: JSON.stringify({
          items: cart.map(i => ({ ...i.product, quantity: i.quantity })),
          shippingAddress: address,
          paymentMethod,
          paymentResult
        })
      });

      const data = await res.json();
      if (data.success) {
        onSuccess(data.order);
      } else {
        showToast(data.message || 'Failed to place order', 'error');
      }
    } catch (err) {
      showToast('Connection error', 'error');
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/50 backdrop-blur-sm">
      <div className="bg-white rounded-3xl max-w-lg w-full p-6 shadow-2xl border border-gray-100 max-h-[90vh] overflow-y-auto">
        <div className="flex items-center justify-between pb-4 border-b border-gray-100 mb-6">
          <h2 className="text-lg font-extrabold text-gray-900">{t.checkoutTitle}</h2>
          <button onClick={onClose} className="text-gray-400 hover:text-gray-600">✕</button>
        </div>

        <form onSubmit={handlePlaceOrder} className="space-y-4 text-xs">
          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="font-bold text-gray-700 block mb-1">{t.fullName}</label>
              <input
                required
                type="text"
                value={address.fullName}
                onChange={(e) => setAddress({ ...address, fullName: e.target.value })}
                className="w-full p-2.5 bg-gray-50 border border-gray-200 rounded-xl"
              />
            </div>
            <div>
              <label className="font-bold text-gray-700 block mb-1">{t.phone}</label>
              <input
                required
                type="tel"
                value={address.phone}
                onChange={(e) => setAddress({ ...address, phone: e.target.value })}
                className="w-full p-2.5 bg-gray-50 border border-gray-200 rounded-xl"
              />
            </div>
          </div>

          <div>
            <label className="font-bold text-gray-700 block mb-1">House / Flat / Farm Address</label>
            <input
              required
              type="text"
              value={address.addressLine}
              onChange={(e) => setAddress({ ...address, addressLine: e.target.value })}
              className="w-full p-2.5 bg-gray-50 border border-gray-200 rounded-xl"
            />
          </div>

          <div className="grid grid-cols-3 gap-3">
            <div>
              <label className="font-bold text-gray-700 block mb-1">{t.village}</label>
              <input
                required
                type="text"
                value={address.village}
                onChange={(e) => setAddress({ ...address, village: e.target.value })}
                className="w-full p-2.5 bg-gray-50 border border-gray-200 rounded-xl"
              />
            </div>
            <div>
              <label className="font-bold text-gray-700 block mb-1">{t.district}</label>
              <input
                required
                type="text"
                value={address.district}
                onChange={(e) => setAddress({ ...address, district: e.target.value })}
                className="w-full p-2.5 bg-gray-50 border border-gray-200 rounded-xl"
              />
            </div>
            <div>
              <label className="font-bold text-gray-700 block mb-1">{t.pincode}</label>
              <input
                required
                type="text"
                value={address.pincode}
                onChange={(e) => setAddress({ ...address, pincode: e.target.value })}
                className="w-full p-2.5 bg-gray-50 border border-gray-200 rounded-xl"
              />
            </div>
          </div>

          {/* Payment Method */}
          <div className="pt-2">
            <label className="font-bold text-gray-700 block mb-2">{t.paymentMethod}</label>
            <div className="grid grid-cols-2 gap-3">
              <button
                type="button"
                onClick={() => setPaymentMethod('Cash on Delivery')}
                className={`p-3 rounded-2xl border text-left font-bold transition ${
                  paymentMethod === 'Cash on Delivery' ? 'border-agri-600 bg-agri-50 text-agri-900' : 'border-gray-200 bg-gray-50 text-gray-600'
                }`}
              >
                💵 {t.cod}
              </button>
              <button
                type="button"
                onClick={() => setPaymentMethod('Razorpay')}
                className={`p-3 rounded-2xl border text-left font-bold transition ${
                  paymentMethod === 'Razorpay' ? 'border-agri-600 bg-agri-50 text-agri-900' : 'border-gray-200 bg-gray-50 text-gray-600'
                }`}
              >
                💳 {t.razorpay}
              </button>
            </div>
          </div>

          {/* Total & Submit */}
          <div className="pt-4 border-t border-gray-100 flex items-center justify-between">
            <div>
              <span className="text-gray-400 block text-[10px]">Total Payable</span>
              <span className="text-xl font-black text-agri-800">₹{total}</span>
            </div>
            <button
              type="submit"
              disabled={isSubmitting}
              className="px-6 py-3 bg-agri-700 hover:bg-agri-800 text-white font-bold rounded-xl shadow-lg transition"
            >
              {isSubmitting ? 'Confirming...' : t.placeOrder}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}

// 10. PRODUCT DETAIL MODAL
function ProductDetailModal({ t, product, onClose, onAddToCart, onToggleWishlist, isWishlisted, token, showToast }) {
  if (!product) return null;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/50 backdrop-blur-sm">
      <div className="bg-white rounded-3xl max-w-2xl w-full p-6 shadow-2xl border border-gray-100 max-h-[90vh] overflow-y-auto">
        <div className="flex justify-between items-center pb-4 border-b border-gray-100 mb-6">
          <span className="text-xs font-bold text-agri-700 uppercase tracking-wider">{product.category}</span>
          <button onClick={onClose} className="text-gray-400 hover:text-gray-600">✕</button>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          <img
            src={(product.images && product.images[0]) || ''}
            alt={product.name}
            className="w-full h-64 object-cover rounded-2xl bg-gray-50"
          />

          <div className="space-y-4 text-xs">
            <h2 className="text-xl font-black text-gray-900 leading-snug">{product.name}</h2>
            <div className="flex items-center gap-2">
              <span className="text-2xl font-black text-agri-800">₹{product.price}</span>
              <span className="text-gray-500 font-bold">/{product.unit}</span>
              <span className="ml-auto px-2.5 py-0.5 rounded-full text-[10px] font-bold bg-green-100 text-green-800">
                {product.availableQuantity} {product.unit} in stock
              </span>
            </div>

            <p className="text-gray-600 leading-relaxed">{product.description}</p>

            <div className="bg-gray-50 p-3 rounded-xl space-y-1">
              <p className="font-bold text-gray-800">Sold by: {product.sellerName}</p>
              <p className="text-gray-500">Location: {product.location?.village}, {product.location?.district}, {product.location?.state}</p>
            </div>

            {product.fertilizerInfo && (
              <div className="bg-amber-50 p-3 rounded-xl border border-amber-200/60 space-y-1 text-amber-950">
                <p className="font-bold text-amber-900">⚠️ Usage Instructions & Safety Warnings:</p>
                <p>{product.fertilizerInfo.usageInstructions}</p>
                <p className="font-medium text-red-700">Safety: {product.fertilizerInfo.safetyWarnings}</p>
              </div>
            )}

            <div className="flex items-center gap-3 pt-4">
              <button
                onClick={() => onAddToCart(product, 1)}
                className="flex-1 py-3 bg-agri-700 hover:bg-agri-800 text-white font-bold rounded-xl shadow-md transition"
              >
                {t.addToCart}
              </button>
              <button
                onClick={() => onToggleWishlist(product._id)}
                className="p-3 bg-gray-100 rounded-xl hover:bg-gray-200"
              >
                {isWishlisted ? '❤️' : '🤍'}
              </button>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}

// 11. ADD / EDIT PRODUCT MODAL
function AddProductModal({ t, isOpen, isEdit, product, sellerType, user, token, onClose, onSuccess, showToast }) {
  const [formData, setFormData] = useState({
    name: product?.name || '',
    category: product?.category || (sellerType === 'farmer' ? 'Fruits' : 'Fertilizers'),
    price: product?.price || '',
    availableQuantity: product?.availableQuantity || '',
    unit: product?.unit || 'kg',
    description: product?.description || '',
    imageUrl: (product?.images && product?.images[0]) || '',
    usageInstructions: product?.fertilizerInfo?.usageInstructions || '',
    safetyWarnings: product?.fertilizerInfo?.safetyWarnings || '',
    activeIngredients: product?.fertilizerInfo?.activeIngredients || ''
  });

  const handleSubmit = async (e) => {
    e.preventDefault();
    try {
      const endpoint = isEdit ? `${API_BASE}/products/${product._id}` : `${API_BASE}/products`;
      const method = isEdit ? 'PUT' : 'POST';

      const payload = {
        name: formData.name,
        category: formData.category,
        price: Number(formData.price),
        availableQuantity: Number(formData.availableQuantity),
        unit: formData.unit,
        description: formData.description,
        images: formData.imageUrl ? [formData.imageUrl] : undefined,
        fertilizerInfo: sellerType === 'seller' ? {
          usageInstructions: formData.usageInstructions,
          safetyWarnings: formData.safetyWarnings,
          activeIngredients: formData.activeIngredients
        } : undefined
      };

      const res = await fetch(endpoint, {
        method,
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${token}`
        },
        body: JSON.stringify(payload)
      });

      const data = await res.json();
      if (data.success) {
        showToast(isEdit ? 'Product updated!' : 'Product listed successfully!');
        onSuccess();
      } else {
        showToast(data.message || 'Action failed', 'error');
      }
    } catch (e) { showToast('Connection error', 'error'); }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/50 backdrop-blur-sm">
      <div className="bg-white rounded-3xl max-w-lg w-full p-6 shadow-2xl border border-gray-100 max-h-[90vh] overflow-y-auto">
        <div className="flex justify-between items-center pb-4 border-b border-gray-100 mb-6">
          <h2 className="text-lg font-bold text-gray-900">{isEdit ? 'Edit Product' : 'Upload New Product'}</h2>
          <button onClick={onClose} className="text-gray-400 hover:text-gray-600">✕</button>
        </div>

        <form onSubmit={handleSubmit} className="space-y-4 text-xs">
          <div>
            <label className="font-bold text-gray-700 block mb-1">Product Name</label>
            <input
              required
              type="text"
              value={formData.name}
              onChange={(e) => setFormData({ ...formData, name: e.target.value })}
              className="w-full p-2.5 bg-gray-50 border border-gray-200 rounded-xl"
            />
          </div>

          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="font-bold text-gray-700 block mb-1">Category</label>
              <select
                value={formData.category}
                onChange={(e) => setFormData({ ...formData, category: e.target.value })}
                className="w-full p-2.5 bg-gray-50 border border-gray-200 rounded-xl font-medium"
              >
                {sellerType === 'farmer' ? (
                  <>
                    <option value="Fruits">Fruits</option>
                    <option value="Vegetables">Vegetables</option>
                    <option value="Grains">Grains</option>
                    <option value="Pulses">Pulses</option>
                    <option value="Spices">Spices</option>
                    <option value="Flowers">Flowers</option>
                    <option value="Other Agricultural Products">Other Agricultural Products</option>
                  </>
                ) : (
                  <>
                    <option value="Fertilizers">Fertilizers</option>
                    <option value="Organic Fertilizers">Organic Fertilizers</option>
                    <option value="Pesticides">Pesticides</option>
                    <option value="Insecticides">Insecticides</option>
                    <option value="Fungicides">Fungicides</option>
                    <option value="Seeds">Seeds</option>
                    <option value="Farming Equipment">Farming Equipment</option>
                    <option value="Irrigation Equipment">Irrigation Equipment</option>
                  </>
                )}
              </select>
            </div>

            <div>
              <label className="font-bold text-gray-700 block mb-1">Price (₹)</label>
              <input
                required
                type="number"
                value={formData.price}
                onChange={(e) => setFormData({ ...formData, price: e.target.value })}
                className="w-full p-2.5 bg-gray-50 border border-gray-200 rounded-xl"
              />
            </div>
          </div>

          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="font-bold text-gray-700 block mb-1">Available Quantity</label>
              <input
                required
                type="number"
                value={formData.availableQuantity}
                onChange={(e) => setFormData({ ...formData, availableQuantity: e.target.value })}
                className="w-full p-2.5 bg-gray-50 border border-gray-200 rounded-xl"
              />
            </div>
            <div>
              <label className="font-bold text-gray-700 block mb-1">Unit</label>
              <select
                value={formData.unit}
                onChange={(e) => setFormData({ ...formData, unit: e.target.value })}
                className="w-full p-2.5 bg-gray-50 border border-gray-200 rounded-xl"
              >
                <option value="kg">kg</option>
                <option value="quintal">quintal</option>
                <option value="ton">ton</option>
                <option value="litre">litre</option>
                <option value="pack">pack</option>
                <option value="piece">piece</option>
              </select>
            </div>
          </div>

          <div>
            <label className="font-bold text-gray-700 block mb-1">Product Image URL</label>
            <input
              type="url"
              placeholder="https://images.unsplash.com/..."
              value={formData.imageUrl}
              onChange={(e) => setFormData({ ...formData, imageUrl: e.target.value })}
              className="w-full p-2.5 bg-gray-50 border border-gray-200 rounded-xl"
            />
          </div>

          <div>
            <label className="font-bold text-gray-700 block mb-1">Description</label>
            <textarea
              rows="3"
              value={formData.description}
              onChange={(e) => setFormData({ ...formData, description: e.target.value })}
              className="w-full p-2.5 bg-gray-50 border border-gray-200 rounded-xl"
            ></textarea>
          </div>

          {sellerType === 'seller' && (
            <div className="p-3 bg-amber-50 rounded-2xl border border-amber-200 space-y-3">
              <p className="font-bold text-amber-900">Agro-Chemical Compliance Details</p>
              <div>
                <label className="block mb-1">Usage Instructions</label>
                <input
                  type="text"
                  value={formData.usageInstructions}
                  onChange={(e) => setFormData({ ...formData, usageInstructions: e.target.value })}
                  placeholder="2-3 ml per litre of water"
                  className="w-full p-2 bg-white rounded border border-gray-200"
                />
              </div>
              <div>
                <label className="block mb-1">Safety Warnings</label>
                <input
                  type="text"
                  value={formData.safetyWarnings}
                  onChange={(e) => setFormData({ ...formData, safetyWarnings: e.target.value })}
                  placeholder="Wear face mask and rubber gloves"
                  className="w-full p-2 bg-white rounded border border-gray-200"
                />
              </div>
            </div>
          )}

          <button
            type="submit"
            className="w-full py-3 bg-agri-700 hover:bg-agri-800 text-white font-bold rounded-xl shadow-md transition"
          >
            {isEdit ? 'Save Changes' : 'Publish Product Listing'}
          </button>
        </form>
      </div>
    </div>
  );
}

// 12. TRACKING MODAL
function OrderTrackingModal({ t, order, onClose }) {
  if (!order) return null;
  const steps = ['Placed', 'Processing', 'Dispatched', 'Out for Delivery', 'Delivered'];
  const currentIdx = steps.indexOf(order.orderStatus);

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/50 backdrop-blur-sm">
      <div className="bg-white rounded-3xl max-w-md w-full p-6 shadow-2xl border border-gray-100">
        <div className="flex justify-between items-center pb-4 border-b border-gray-100 mb-6">
          <div>
            <h3 className="font-extrabold text-gray-900">Live Order Tracking</h3>
            <p className="text-xs text-agri-700 font-bold">#{order.orderNumber}</p>
          </div>
          <button onClick={onClose} className="text-gray-400 hover:text-gray-600">✕</button>
        </div>

        <div className="space-y-6 py-2">
          {steps.map((st, idx) => {
            const isDone = currentIdx >= idx;
            const isCurrent = currentIdx === idx;
            return (
              <div key={st} className="flex items-center gap-4">
                <div className={`w-8 h-8 rounded-full flex items-center justify-center text-xs font-black ${
                  isDone ? 'bg-agri-600 text-white shadow-md' : 'bg-gray-100 text-gray-400'
                }`}>
                  {isDone ? '✓' : idx + 1}
                </div>
                <div>
                  <h4 className={`text-xs font-bold ${isCurrent ? 'text-agri-800' : (isDone ? 'text-gray-800' : 'text-gray-400')}`}>
                    {st}
                  </h4>
                  {isCurrent && <p className="text-[10px] text-agri-600 font-medium">In progress right now</p>}
                </div>
              </div>
            );
          })}
        </div>

        <div className="mt-6 pt-4 border-t border-gray-100 text-xs text-gray-500 text-center">
          Delivering to: <strong>{order.shippingAddress?.village}, {order.shippingAddress?.district}</strong>
        </div>
      </div>
    </div>
  );
}

// 13. AUTHENTICATION MODAL (Unified Login + Farmer/Seller Registration + Secure Admin)
function AuthModal({ t, mode, setMode, onClose, onSuccess, showToast }) {
  const [formData, setFormData] = useState({
    fullName: '',
    phone: '',
    email: mode === 'adminLogin' ? OWNER_EMAIL : '',
    password: '',
    village: '',
    district: '',
    state: 'Maharashtra',
    farmDetails: '',
    shopName: '',
    ownerName: '',
    shopAddress: '',
    gstNumber: ''
  });
  const [loading, setLoading] = useState(false);

  // Sync default email if mode is adminLogin
  useEffect(() => {
    if (mode === 'adminLogin') {
      setFormData(prev => ({ ...prev, email: OWNER_EMAIL }));
    }
  }, [mode]);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);

    try {
      let endpoint = `${API_BASE}/auth/login`;
      let payload = { email: formData.email, password: formData.password };

      if (mode === 'adminLogin') {
        endpoint = `${API_BASE}/auth/admin-login`;
      } else if (mode === 'registerFarmer') {
        endpoint = `${API_BASE}/auth/register-farmer`;
        payload = { ...formData };
      } else if (mode === 'registerSeller') {
        endpoint = `${API_BASE}/auth/register-seller`;
        payload = { ...formData };
      }

      const res = await fetch(endpoint, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(payload)
      });

      const data = await res.json();
      if (data.success) {
        onSuccess(data.user, data.token);
      } else {
        showToast(data.message || 'Authentication failed', 'error');
      }
    } catch (e) {
      showToast('Connection error', 'error');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/50 backdrop-blur-sm">
      <div className="bg-white rounded-3xl max-w-md w-full p-6 shadow-2xl border border-gray-100 max-h-[90vh] overflow-y-auto">
        <div className="flex justify-between items-center pb-4 border-b border-gray-100 mb-6">
          <div>
            <h2 className="text-lg font-black text-gray-900">
              {mode === 'login' ? 'Agriamart AI Login' :
               mode === 'adminLogin' ? 'Website Owner Admin' :
               mode === 'registerFarmer' ? 'Farmer Registration' : 'Fertilizer Seller Registration'}
            </h2>
            <p className="text-[11px] text-gray-400">
              {mode === 'adminLogin' ? 'Strictly Restricted to Website Owner' : 'Smart Farming, Better Future.'}
            </p>
          </div>
          <button onClick={onClose} className="text-gray-400 hover:text-gray-600">✕</button>
        </div>

        {mode === 'adminLogin' && (
          <div className="bg-amber-50 p-3.5 rounded-2xl border border-amber-200 text-xs text-amber-950 mb-4 flex items-start gap-2">
            <span className="text-base flex-shrink-0">🔐</span>
            <p>
              Private Website Owner Portal. Only the registered initial owner (<strong>{OWNER_EMAIL}</strong>) can authenticate here.
            </p>
          </div>
        )}

        <form onSubmit={handleSubmit} className="space-y-4 text-xs">
          {/* Specific Registration Fields */}
          {mode === 'registerFarmer' && (
            <>
              <div>
                <label className="font-bold text-gray-700 block mb-1">Farmer Full Name</label>
                <input
                  required
                  type="text"
                  value={formData.fullName}
                  onChange={(e) => setFormData({ ...formData, fullName: e.target.value })}
                  className="w-full p-2.5 bg-gray-50 border border-gray-200 rounded-xl"
                />
              </div>
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="font-bold text-gray-700 block mb-1">Mobile Number</label>
                  <input
                    required
                    type="tel"
                    value={formData.phone}
                    onChange={(e) => setFormData({ ...formData, phone: e.target.value })}
                    className="w-full p-2.5 bg-gray-50 border border-gray-200 rounded-xl"
                  />
                </div>
                <div>
                  <label className="font-bold text-gray-700 block mb-1">Village</label>
                  <input
                    required
                    type="text"
                    value={formData.village}
                    onChange={(e) => setFormData({ ...formData, village: e.target.value })}
                    className="w-full p-2.5 bg-gray-50 border border-gray-200 rounded-xl"
                  />
                </div>
              </div>
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="font-bold text-gray-700 block mb-1">District</label>
                  <input
                    required
                    type="text"
                    value={formData.district}
                    onChange={(e) => setFormData({ ...formData, district: e.target.value })}
                    className="w-full p-2.5 bg-gray-50 border border-gray-200 rounded-xl"
                  />
                </div>
                <div>
                  <label className="font-bold text-gray-700 block mb-1">State</label>
                  <input
                    required
                    type="text"
                    value={formData.state}
                    onChange={(e) => setFormData({ ...formData, state: e.target.value })}
                    className="w-full p-2.5 bg-gray-50 border border-gray-200 rounded-xl"
                  />
                </div>
              </div>
            </>
          )}

          {mode === 'registerSeller' && (
            <>
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="font-bold text-gray-700 block mb-1">Shop Name</label>
                  <input
                    required
                    type="text"
                    value={formData.shopName}
                    onChange={(e) => setFormData({ ...formData, shopName: e.target.value })}
                    className="w-full p-2.5 bg-gray-50 border border-gray-200 rounded-xl"
                  />
                </div>
                <div>
                  <label className="font-bold text-gray-700 block mb-1">Owner Name</label>
                  <input
                    required
                    type="text"
                    value={formData.ownerName}
                    onChange={(e) => setFormData({ ...formData, ownerName: e.target.value })}
                    className="w-full p-2.5 bg-gray-50 border border-gray-200 rounded-xl"
                  />
                </div>
              </div>
              <div>
                <label className="font-bold text-gray-700 block mb-1">Shop Address</label>
                <input
                  required
                  type="text"
                  value={formData.shopAddress}
                  onChange={(e) => setFormData({ ...formData, shopAddress: e.target.value })}
                  className="w-full p-2.5 bg-gray-50 border border-gray-200 rounded-xl"
                />
              </div>
            </>
          )}

          {/* Email & Password */}
          <div>
            <label className="font-bold text-gray-700 block mb-1">
              {mode === 'adminLogin' ? 'Website Owner Email' : 'Email Address'}
            </label>
            <input
              required
              type="email"
              value={formData.email}
              readOnly={mode === 'adminLogin'}
              onChange={(e) => setFormData({ ...formData, email: e.target.value })}
              className={`w-full p-2.5 border rounded-xl ${
                mode === 'adminLogin' ? 'bg-amber-50/50 border-amber-200 font-semibold text-gray-800' : 'bg-gray-50 border-gray-200'
              }`}
            />
          </div>

          <div>
            <label className="font-bold text-gray-700 block mb-1">Password</label>
            <input
              required
              type="password"
              placeholder="••••••••"
              value={formData.password}
              onChange={(e) => setFormData({ ...formData, password: e.target.value })}
              className="w-full p-2.5 bg-gray-50 border border-gray-200 rounded-xl"
            />
          </div>

          <button
            type="submit"
            disabled={loading}
            className={`w-full py-3 text-white font-bold rounded-xl shadow-lg transition ${
              mode === 'adminLogin' ? 'bg-amber-600 hover:bg-amber-700' : 'bg-agri-700 hover:bg-agri-800'
            }`}
          >
            {loading ? 'Authenticating...' : (mode.startsWith('register') ? 'Complete Registration' : (mode === 'adminLogin' ? 'Authenticate Owner' : 'Log In'))}
          </button>

          {/* Toggle Links */}
          <div className="pt-3 border-t border-gray-100 text-center space-y-1 text-gray-500">
            {mode === 'login' ? (
              <>
                <p>New to Agriamart? Register as:</p>
                <div className="flex justify-center gap-4 text-agri-700 font-bold">
                  <button type="button" onClick={() => setMode('registerFarmer')} className="hover:underline">Farmer</button>
                  <span>•</span>
                  <button type="button" onClick={() => setMode('registerSeller')} className="hover:underline">Fertilizer Seller</button>
                </div>
                <div className="pt-2">
                  <button type="button" onClick={() => setMode('adminLogin')} className="text-amber-800 font-bold hover:underline">
                    👑 Website Owner Portal →
                  </button>
                </div>
              </>
            ) : mode === 'adminLogin' ? (
              <button type="button" onClick={() => setMode('login')} className="text-gray-600 font-bold hover:underline">
                ← Return to Regular Portal Login
              </button>
            ) : (
              <button type="button" onClick={() => setMode('login')} className="text-agri-700 font-bold hover:underline">
                ← Already have an account? Log In
              </button>
            )}
          </div>
        </form>
      </div>
    </div>
  );
}

// 14. FOOTER
function Footer({ t, onNavigate }) {
  return (
    <footer className="bg-slate-900 text-slate-300 py-14 px-4 sm:px-6 lg:px-8 border-t border-slate-800">
      <div className="max-w-7xl mx-auto grid grid-cols-1 md:grid-cols-4 gap-8">
        <div className="space-y-4">
          <span className="text-xl font-black text-white flex items-center gap-2">
            <span>🌾</span> AGRIAMART AI
          </span>
          <p className="text-xs text-slate-400 leading-relaxed">
            {t.footerDesc}
          </p>
          <p className="text-xs text-harvest-400 font-bold">📞 {t.supportPhone}</p>
        </div>

        <div>
          <h4 className="text-xs font-bold text-white uppercase tracking-wider mb-4">{t.quickLinks}</h4>
          <ul className="space-y-2 text-xs">
            <li><button onClick={() => onNavigate('marketplace')} className="hover:text-white transition">Farmer Marketplace</button></li>
            <li><button onClick={() => onNavigate('fertilizers')} className="hover:text-white transition">Fertilizer & Agro Shop</button></li>
            <li><button onClick={() => onNavigate('cropDoctor')} className="hover:text-white transition">AI Crop Doctor</button></li>
            <li><button onClick={() => onNavigate('myOrders')} className="hover:text-white transition">Order Tracking</button></li>
          </ul>
        </div>

        <div>
          <h4 className="text-xs font-bold text-white uppercase tracking-wider mb-4">Farmer Support & Portals</h4>
          <ul className="space-y-2 text-xs">
            <li><button onClick={() => onNavigate('farmerDashboard')} className="hover:text-white transition">Farmer Harvest Upload</button></li>
            <li><button onClick={() => onNavigate('sellerDashboard')} className="hover:text-white transition">Fertilizer Dealer Store</button></li>
            <li><button onClick={() => onNavigate('adminDashboard')} className="hover:text-white transition">Owner Admin Portal</button></li>
            <li><a href="#" className="hover:text-white transition">Krishi Vigyan Kendra Helpline</a></li>
          </ul>
        </div>

        <div>
          <h4 className="text-xs font-bold text-white uppercase tracking-wider mb-4">Agriamart AI Guarantee</h4>
          <p className="text-xs text-slate-400 leading-relaxed mb-4">
            100% genuine farm produce and certified agricultural inputs with zero pesticide fraud.
          </p>
          <div className="flex gap-2">
            <span className="p-2 bg-slate-800 rounded-lg text-lg">🌾</span>
            <span className="p-2 bg-slate-800 rounded-lg text-lg">🔬</span>
            <span className="p-2 bg-slate-800 rounded-lg text-lg">🚜</span>
          </div>
        </div>
      </div>

      <div className="max-w-7xl mx-auto pt-8 mt-8 border-t border-slate-800 flex flex-wrap justify-between items-center text-xs text-slate-500 gap-4">
        <p>© 2026 {t.rights}</p>
        <div className="flex gap-4">
          <a href="#" className="hover:text-slate-300">Privacy Policy</a>
          <span>•</span>
          <a href="#" className="hover:text-slate-300">Terms & Conditions</a>
          <span>•</span>
          <a href="#" className="hover:text-slate-300">Agricultural Safety Guidelines</a>
        </div>
      </div>
    </footer>
  );
}

// Render Root
const rootElement = document.getElementById('root');
const root = ReactDOM.createRoot(rootElement);
root.render(<AgriamartApp />);
