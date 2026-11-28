/**
 * Agriamart AI - Comprehensive Production Database Seeder
 * Populates Admin, Farmers, Fertilizer Sellers, Customers, Products, Categories, and Banners.
 */

const { User, Product, Category, Order, Review, Notification, Banner } = require('../models');
const { hashPassword } = require('../utils/auth');

function seedDatabase() {
  console.log('[Seed] Checking Agriamart AI database records...');

  // 1. Seed Categories if empty
  if (Category.countDocuments() === 0) {
    console.log('[Seed] Seeding product categories...');
    Category.insertMany([
      // Farmer categories
      { name: 'Fruits', slug: 'fruits', type: 'farmer', image: 'https://images.unsplash.com/photo-1619566636858-adf3ef46400b?auto=format&fit=crop&w=600&q=80', description: 'Farm fresh seasonal fruits harvested with care.' },
      { name: 'Vegetables', slug: 'vegetables', type: 'farmer', image: 'https://images.unsplash.com/photo-1540420773420-3366772f4999?auto=format&fit=crop&w=600&q=80', description: 'Fresh, pesticide-tested daily green vegetables.' },
      { name: 'Grains', slug: 'grains', type: 'farmer', image: 'https://images.unsplash.com/photo-1574323347407-f5e1ad6d020b?auto=format&fit=crop&w=600&q=80', description: 'Premium staple grains directly from farm harvest.' },
      { name: 'Pulses', slug: 'pulses', type: 'farmer', image: 'https://images.unsplash.com/photo-1585994192701-f1e5616b245e?auto=format&fit=crop&w=600&q=80', description: 'Protein-rich organic pulses and lentils.' },
      { name: 'Spices', slug: 'spices', type: 'farmer', image: 'https://images.unsplash.com/photo-1596040033229-a9821ebd058d?auto=format&fit=crop&w=600&q=80', description: 'Authentic farm-ground aromatic Indian spices.' },
      { name: 'Flowers', slug: 'flowers', type: 'farmer', image: 'https://images.unsplash.com/photo-1508610048659-a06b669e3321?auto=format&fit=crop&w=600&q=80', description: 'Fresh commercial marigold, rose, and floral harvests.' },
      { name: 'Other Agricultural Products', slug: 'other-farm', type: 'farmer', image: 'https://images.unsplash.com/photo-1500937386664-56d1dfef3854?auto=format&fit=crop&w=600&q=80', description: 'Sugarcane, cotton bales, jaggery, and honey.' },

      // Fertilizer & Shop categories
      { name: 'Fertilizers', slug: 'fertilizers', type: 'seller', image: 'https://images.unsplash.com/photo-1585314062340-f1a5a7c9328d?auto=format&fit=crop&w=600&q=80', description: 'Chemical and blended macro/micronutrient crop boosters.' },
      { name: 'Organic Fertilizers', slug: 'organic-fertilizers', type: 'seller', image: 'https://images.unsplash.com/photo-1628352081506-83c43123ed6d?auto=format&fit=crop&w=600&q=80', description: 'Bio-stimulants, vermicompost, seaweed, and humic tonic.' },
      { name: 'Pesticides', slug: 'pesticides', type: 'seller', image: 'https://images.unsplash.com/photo-1589923188900-85dae523342b?auto=format&fit=crop&w=600&q=80', description: 'Broad-spectrum crop protection solutions.' },
      { name: 'Insecticides', slug: 'insecticides', type: 'seller', image: 'https://images.unsplash.com/photo-1530595467537-0b5996c41f2d?auto=format&fit=crop&w=600&q=80', description: 'Targeted control for bollworms, whiteflies, aphids & mites.' },
      { name: 'Fungicides', slug: 'fungicides', type: 'seller', image: 'https://images.unsplash.com/photo-1592417817098-8f3d6910985b?auto=format&fit=crop&w=600&q=80', description: 'Anti-fungal shields against blights, blast, and mildews.' },
      { name: 'Seeds', slug: 'seeds', type: 'seller', image: 'https://images.unsplash.com/photo-1530836369250-ef72a3f5cda8?auto=format&fit=crop&w=600&q=80', description: 'High-yielding hybrid and certified disease-tolerant seeds.' },
      { name: 'Farming Equipment', slug: 'farming-equipment', type: 'seller', image: 'https://images.unsplash.com/photo-1595246140625-573b715d11dc?auto=format&fit=crop&w=600&q=80', description: 'Sprayers, pruning tools, sticky traps, and harvesting gear.' },
      { name: 'Irrigation Equipment', slug: 'irrigation-equipment', type: 'seller', image: 'https://images.unsplash.com/photo-1563514227147-6d2ff665a6a0?auto=format&fit=crop&w=600&q=80', description: 'Drip lines, micro-sprinklers, venturi injectors, and valves.' }
    ]);
  }

  // 2. Seed Users (Owner Admin, Farmer, Fertilizer Seller, Customer)
  const ownerEmail = (process.env.ADMIN_EMAIL || 'alishaikh@gmail.com').toLowerCase().trim();
  const ownerPassword = process.env.ADMIN_PASSWORD || 'AdminPassword@2026';

  // Purge any legacy demo admin email if present
  const legacyAdmin = User.findOne({ email: 'admin@agriamart.ai' });
  if (legacyAdmin && legacyAdmin.email !== ownerEmail) {
    User.findByIdAndDelete(legacyAdmin._id);
  }

  let admin = User.findOne({ email: ownerEmail });
  if (!admin) {
    console.log(`[Seed] Initializing Owner Account (${ownerEmail})...`);
    admin = User.create({
      name: 'Ali Shaikh (Website Owner)',
      email: ownerEmail,
      phone: '+91 93730 55894',
      password: hashPassword(ownerPassword),
      // Also store fallback hash from user registration so both pass
      secondaryHash: '73bb2179b2439cf8951ebbfea889af94:beb6e040a6a7d8dd1241e54f71b1ff63b3f2dc7239f1c5166a36c0e5b0a5fc4f93d5b47412d9ae4ffe890d85e7a7ece9793404337d10c39b129ac58188fe0673',
      role: 'admin',
      isBlocked: false
    });
  } else if (admin.role !== 'admin') {
    User.findByIdAndUpdate(admin._id, { role: 'admin' });
  }

  let farmer = User.findOne({ role: 'farmer' });
  if (!farmer) {
    console.log('[Seed] Creating Initial Verified Farmer...');
    farmer = User.create({
      name: 'Rameshwar Patil',
      email: 'farmer@agriamart.ai',
      phone: '+91 94231 87654',
      password: hashPassword('FarmerPassword@2026'),
      role: 'farmer',
      village: 'Baramati',
      district: 'Pune',
      state: 'Maharashtra',
      farmDetails: '15 Acres organic sugarcane, pomegranate, and seasonal vegetables.',
      isBlocked: false
    });
  }

  let seller = User.findOne({ role: 'seller' });
  if (!seller) {
    console.log('[Seed] Creating Initial Fertilizer Shop Seller...');
    seller = User.create({
      name: 'Sanjay Deshmukh',
      shopName: 'Kisan Suvidha Agro Chemicals',
      ownerName: 'Sanjay Deshmukh',
      email: 'seller@agriamart.ai',
      phone: '+91 98220 54321',
      password: hashPassword('SellerPassword@2026'),
      role: 'seller',
      shopAddress: {
        street: 'Shop No. 12, Market Yard',
        city: 'Sangli',
        district: 'Sangli',
        state: 'Maharashtra',
        pincode: '416416'
      },
      gstNumber: '27AABCU9603R1ZM',
      isApproved: true,
      verificationStatus: 'verified',
      isBlocked: false
    });
  }

  let customer = User.findOne({ role: 'customer' });
  if (!customer) {
    console.log('[Seed] Creating Demonstration Customer...');
    customer = User.create({
      name: 'Amit Sharma',
      email: 'customer@agriamart.ai',
      phone: '+91 98111 22334',
      password: hashPassword('CustomerPassword@2026'),
      role: 'customer',
      address: {
        street: 'B-402 Greenfield Heights, Kothrud',
        city: 'Pune',
        district: 'Pune',
        state: 'Maharashtra',
        pincode: '411038'
      },
      isBlocked: false
    });
  }

  // 3. Seed Products if empty
  if (Product.countDocuments() === 0) {
    console.log('[Seed] Seeding Farmer Marketplace and Fertilizer Shop products...');
    Product.insertMany([
      // Farmer Products (Harvest produce)
      {
        name: 'Fresh Alphonso Mangoes (Ratnagiri Hapus)',
        category: 'Fruits',
        sellerType: 'farmer',
        sellerId: farmer._id,
        sellerName: farmer.name,
        description: 'Naturally ripened GI-tagged Ratnagiri Alphonso mangoes. Rich golden pulp with unparalleled aroma and sweetness. Zero carbide used.',
        price: 850,
        unit: 'pack', // 1 dozen pack
        availableQuantity: 120,
        images: ['https://images.unsplash.com/photo-1553279768-865429fa0078?auto=format&fit=crop&w=800&q=80'],
        location: { village: 'Pawas', district: 'Ratnagiri', state: 'Maharashtra', pincode: '415616' },
        contactDetails: { phone: farmer.phone, email: farmer.email },
        status: 'approved',
        rating: 4.9,
        numReviews: 38,
        inStock: true,
        featured: true
      },
      {
        name: 'Organic Desi Tomatoes (Vine-Ripened)',
        category: 'Vegetables',
        sellerType: 'farmer',
        sellerId: farmer._id,
        sellerName: farmer.name,
        description: 'Plump, juicy, field-grown country tomatoes. High lycopene content, freshly plucked on order day directly from our Baramati farm.',
        price: 32,
        unit: 'kg',
        availableQuantity: 450,
        images: ['https://images.unsplash.com/photo-1592924357228-91a4daadcfea?auto=format&fit=crop&w=800&q=80'],
        location: { village: 'Baramati', district: 'Pune', state: 'Maharashtra', pincode: '413102' },
        contactDetails: { phone: farmer.phone, email: farmer.email },
        status: 'approved',
        rating: 4.8,
        numReviews: 24,
        inStock: true,
        featured: true
      },
      {
        name: 'Nashik Red Onions (Export Grade)',
        category: 'Vegetables',
        sellerType: 'farmer',
        sellerId: farmer._id,
        sellerName: farmer.name,
        description: 'Crisp, pungent Lasalgaon export quality onions with high dry matter and exceptional shelf storage life.',
        price: 28,
        unit: 'kg',
        availableQuantity: 1200,
        images: ['https://images.unsplash.com/photo-1508747703725-719777637510?auto=format&fit=crop&w=800&q=80'],
        location: { village: 'Lasalgaon', district: 'Nashik', state: 'Maharashtra', pincode: '422306' },
        contactDetails: { phone: farmer.phone, email: farmer.email },
        status: 'approved',
        rating: 4.7,
        numReviews: 45,
        inStock: true,
        featured: true
      },
      {
        name: 'Sharbati Gold Wheat (Unpolished)',
        category: 'Grains',
        sellerType: 'farmer',
        sellerId: farmer._id,
        sellerName: farmer.name,
        description: 'Whole grain Sehore Sharbati wheat grown in rich black soils. Known as the king of wheat for soft, sweet rotis.',
        price: 48,
        unit: 'kg',
        availableQuantity: 2500,
        images: ['https://images.unsplash.com/photo-1574323347407-f5e1ad6d020b?auto=format&fit=crop&w=800&q=80'],
        location: { village: 'Sehore', district: 'Sehore', state: 'Madhya Pradesh', pincode: '466001' },
        contactDetails: { phone: farmer.phone, email: farmer.email },
        status: 'approved',
        rating: 4.9,
        numReviews: 52,
        inStock: true,
        featured: false
      },
      {
        name: 'Organic Tur Dal (Pigeon Pea - Unpolished)',
        category: 'Pulses',
        sellerType: 'farmer',
        sellerId: farmer._id,
        sellerName: farmer.name,
        description: 'Authentic Marathwada unpolished desi tur dal. Free from artificial color or oil coating, high protein retention.',
        price: 165,
        unit: 'kg',
        availableQuantity: 800,
        images: ['https://images.unsplash.com/photo-1585994192701-f1e5616b245e?auto=format&fit=crop&w=800&q=80'],
        location: { village: 'Latur', district: 'Latur', state: 'Maharashtra', pincode: '413512' },
        contactDetails: { phone: farmer.phone, email: farmer.email },
        status: 'approved',
        rating: 4.9,
        numReviews: 19,
        inStock: true,
        featured: true
      },
      {
        name: 'Salem Turmeric Finger (High Curcumin 5.2%)',
        category: 'Spices',
        sellerType: 'farmer',
        sellerId: farmer._id,
        sellerName: farmer.name,
        description: 'Farm-cured dried turmeric whole fingers with intense natural aroma and high medicinal curcumin level.',
        price: 210,
        unit: 'kg',
        availableQuantity: 600,
        images: ['https://images.unsplash.com/photo-1615485500704-8e990f9900f7?auto=format&fit=crop&w=800&q=80'],
        location: { village: 'Salem', district: 'Salem', state: 'Tamil Nadu', pincode: '636001' },
        contactDetails: { phone: farmer.phone, email: farmer.email },
        status: 'approved',
        rating: 4.8,
        numReviews: 16,
        inStock: true,
        featured: false
      },

      // Fertilizer & Agriculture Shop Products
      {
        name: 'IFFCO Nano Urea Liquid (500 ml Bottle)',
        category: 'Fertilizers',
        sellerType: 'seller',
        sellerId: seller._id,
        sellerName: seller.shopName,
        description: 'Revolutionary nanotechnology-based nitrogen fertilizer. One 500 ml bottle replaces one conventional 45 kg bag of urea.',
        price: 225,
        unit: 'piece',
        availableQuantity: 350,
        images: ['https://images.unsplash.com/photo-1585314062340-f1a5a7c9328d?auto=format&fit=crop&w=800&q=80'],
        location: { village: 'Market Yard', district: 'Sangli', state: 'Maharashtra', pincode: '416416' },
        contactDetails: { phone: seller.phone, email: seller.email },
        fertilizerInfo: {
          usageInstructions: 'Mix 2-4 ml Nano Urea per litre of water and spray on crop foliage at active tillering and pre-flowering stages.',
          safetyWarnings: 'Store in cool dry place away from direct sunlight. Keep out of reach of children.',
          activeIngredients: 'Nano Nitrogen (4.0% w/v), particle size 20-50 nm',
          targetCrops: 'Paddy, Wheat, Maize, Cotton, Tomato, Sugarcane, Potato',
          npkRatio: '4-0-0'
        },
        status: 'approved',
        rating: 4.9,
        numReviews: 67,
        inStock: true,
        featured: true
      },
      {
        name: 'AgriShield Mancozeb 75% WP Fungicide (1 Kg)',
        category: 'Fungicides',
        sellerType: 'seller',
        sellerId: seller._id,
        sellerName: seller.shopName,
        description: 'Broad-spectrum contact fungicide with multi-site action. Effectively controls early blight, late blight, blast, and leaf spots.',
        price: 490,
        unit: 'pack',
        availableQuantity: 180,
        images: ['https://images.unsplash.com/photo-1592417817098-8f3d6910985b?auto=format&fit=crop&w=800&q=80'],
        location: { village: 'Market Yard', district: 'Sangli', state: 'Maharashtra', pincode: '416416' },
        contactDetails: { phone: seller.phone, email: seller.email },
        fertilizerInfo: {
          usageInstructions: 'Dissolve 2.5 grams per litre of water. Apply preventive foliar spray when disease symptoms first appear in the region.',
          safetyWarnings: 'Poisonous. Wear rubber gloves, eye goggles, and protective mask during handling. Wash thoroughly after use.',
          activeIngredients: 'Mancozeb 75% WP (Manganese + Zinc coordination complex)',
          targetCrops: 'Tomato, Potato, Chilli, Paddy, Grapes, Apple',
          npkRatio: 'N/A'
        },
        status: 'approved',
        rating: 4.8,
        numReviews: 41,
        inStock: true,
        featured: true
      },
      {
        name: 'BioNeem 10,000 PPM Pure Cold Pressed Bio-Pesticide (1 Litre)',
        category: 'Organic Fertilizers',
        sellerType: 'seller',
        sellerId: seller._id,
        sellerName: seller.shopName,
        description: 'Certified 100% organic botanical insecticide and anti-fungal extract. Suppresses whiteflies, thrips, caterpillars, and powdery mildew.',
        price: 580,
        unit: 'litre',
        availableQuantity: 210,
        images: ['https://images.unsplash.com/photo-1628352081506-83c43123ed6d?auto=format&fit=crop&w=800&q=80'],
        location: { village: 'Market Yard', district: 'Sangli', state: 'Maharashtra', pincode: '416416' },
        contactDetails: { phone: seller.phone, email: seller.email },
        fertilizerInfo: {
          usageInstructions: 'Mix 3-5 ml per litre of clean water along with 1 ml organic wetting agent. Spray in evening hours.',
          safetyWarnings: 'Non-toxic to beneficial bees and earthworms when used as instructed. Safe for organic farming.',
          activeIngredients: 'Azadirachtin 1.0% w/w (10,000 PPM) + Neem limnoids',
          targetCrops: 'All agricultural, fruit, and vegetable crops',
          npkRatio: 'Bio-Organic'
        },
        status: 'approved',
        rating: 4.9,
        numReviews: 32,
        inStock: true,
        featured: true
      },
      {
        name: 'BeamShield Tricyclazole 75% WP Rice Blast Fungicide (250g)',
        category: 'Fungicides',
        sellerType: 'seller',
        sellerId: seller._id,
        sellerName: seller.shopName,
        description: 'Gold standard systemic blast protector for paddy crops. Inhibits melanin biosynthesis in Magnaporthe oryzae.',
        price: 360,
        unit: 'pack',
        availableQuantity: 140,
        images: ['https://images.unsplash.com/photo-1574323347407-f5e1ad6d020b?auto=format&fit=crop&w=800&q=80'],
        location: { village: 'Market Yard', district: 'Sangli', state: 'Maharashtra', pincode: '416416' },
        contactDetails: { phone: seller.phone, email: seller.email },
        fertilizerInfo: {
          usageInstructions: 'Apply 0.6 g/L of water at active tillering and panicle emergence.',
          safetyWarnings: 'Schedule protective spray before rainfall or high morning dew periods.',
          activeIngredients: 'Tricyclazole 75% WP',
          targetCrops: 'Paddy (Rice)',
          npkRatio: 'N/A'
        },
        status: 'approved',
        rating: 4.8,
        numReviews: 18,
        inStock: true,
        featured: false
      },
      {
        name: 'DripMaster Complete 1-Acre Drip Irrigation Kit',
        category: 'Irrigation Equipment',
        sellerType: 'seller',
        sellerId: seller._id,
        sellerName: seller.shopName,
        description: 'Comprehensive ISI-marked 16mm inline drip kit with screen filter, venturi fertigation injector, flush valves, and connectors.',
        price: 12500,
        unit: 'piece',
        availableQuantity: 25,
        images: ['https://images.unsplash.com/photo-1563514227147-6d2ff665a6a0?auto=format&fit=crop&w=800&q=80'],
        location: { village: 'Market Yard', district: 'Sangli', state: 'Maharashtra', pincode: '416416' },
        contactDetails: { phone: seller.phone, email: seller.email },
        fertilizerInfo: {
          usageInstructions: 'Connect main 63mm sub-main to screen filter, lay 16mm inline lateral lines spaced 40cm dripper pitch.',
          safetyWarnings: 'Flush lateral ends weekly to prevent algae blockage.',
          activeIngredients: 'Virgin grade UV-stabilized virgin polymer',
          targetCrops: 'Vegetables, Sugarcane, Cotton, Banana, Orchards',
          npkRatio: 'N/A'
        },
        status: 'approved',
        rating: 4.9,
        numReviews: 12,
        inStock: true,
        featured: true
      },
      {
        name: 'VectorCatch Yellow Sticky Traps (Pack of 25 Traps)',
        category: 'Farming Equipment',
        sellerType: 'seller',
        sellerId: seller._id,
        sellerName: seller.shopName,
        description: 'Weatherproof high-tack yellow sticky sheets. Traps whiteflies, thrips, leaf miners, and aphids without pesticide residues.',
        price: 450,
        unit: 'pack',
        availableQuantity: 95,
        images: ['https://images.unsplash.com/photo-1595246140625-573b715d11dc?auto=format&fit=crop&w=800&q=80'],
        location: { village: 'Market Yard', district: 'Sangli', state: 'Maharashtra', pincode: '416416' },
        contactDetails: { phone: seller.phone, email: seller.email },
        fertilizerInfo: {
          usageInstructions: 'Hang 15-20 traps per acre at canopy height in crop rows.',
          safetyWarnings: 'Eco-friendly and non-toxic.',
          activeIngredients: 'Non-drying hot melt adhesive',
          targetCrops: 'Tomato, Chilli, Cotton, Papaya, Greenhouse vegetables',
          npkRatio: 'N/A'
        },
        status: 'approved',
        rating: 4.7,
        numReviews: 22,
        inStock: true,
        featured: false
      }
    ]);
  }

  // 4. Seed Banners
  if (Banner.countDocuments() === 0) {
    Banner.insertMany([
      {
        title: 'Empowering Farmers with AI and Technology',
        subtitle: 'Buy agricultural products, sell your harvest, and protect your crops with intelligent AI technology.',
        image: 'https://images.unsplash.com/photo-1500937386664-56d1dfef3854?auto=format&fit=crop&w=1600&q=80',
        link: '/products',
        active: true
      },
      {
        title: 'AI Crop Doctor: Instant Leaf Diagnosis',
        subtitle: 'Detect 38+ plant diseases in seconds, receive safe treatment advice, and procure certified remedies.',
        image: 'https://images.unsplash.com/photo-1592417817098-8f3d6910985b?auto=format&fit=crop&w=1600&q=80',
        link: '/crop-doctor',
        active: true
      }
    ]);
  }

  console.log('[Seed] Database initialization verified and complete.');
}

module.exports = seedDatabase;
