# 🌱 AGRIAMART AI: Smart Farming, Better Future

> **Next-Generation Full-Stack AI-Powered Agriculture E-Commerce & Precision Crop Diagnostics Ecosystem**

---

## 📌 Executive Summary

**Agriamart AI** connects **Farmers**, **Licensed Fertilizer & Agro-Chemical Sellers**, and **Customers** across India and globally into one integrated digital marketplace. Built with a high-performance **React + Tailwind CSS** frontend, a scalable **Node.js + Express** REST API, a robust **MongoDB & persistent Document Engine**, and an advanced **Python FastAPI AI Plant Pathology Microservice**, Agriamart AI eliminates exploitative middlemen, ensures fair mandi pricing, provides instant crop leaf disease detection with laboratory accuracy, and delivers certified farm supplies directly to doorsteps.

---

## 🏗️ Architecture & Technology Stack

```mermaid
flowchart TD
    subgraph Client["Frontend Client (Port 5000 / Static)"]
        UI["React 18 + Tailwind CSS"]
        Lang["Multilingual Engine (EN, HI, MR)"]
        Cart["Shopping Cart & Wishlist"]
        DoctorUI["AI Crop Doctor Camera / Upload"]
    end

    subgraph Backend["Core Backend (Node.js & Express - Port 5000)"]
        Server["HTTP / Express REST API"]
        Auth["JWT & PBKDF2 Role Authentication"]
        OrderSys["Order Processing & Inventory Engine"]
        Payment["Razorpay Test & COD Engine"]
        AdminCtrl["Admin Platform Governance"]
        Store["Persistent Mongoose / Document Store"]
    end

    subgraph AI["AI Microservice (Python FastAPI - Port 8000)"]
        FastAPI["FastAPI Image Analysis REST API"]
        Model["Leaf Feature Extractor & Foliage Evaluator"]
        KB["Pathology Knowledge Base (38+ Conditions)"]
    end

    UI --> Server
    DoctorUI --> Server
    Server --> Store
    Server -->|Leaf Analysis Request| FastAPI
    FastAPI --> Model
    Model --> KB
    KB -->|Diagnosis, Treatment, Products| FastAPI
    FastAPI -->|JSON Report| Server
    Server --> UI
```

### 💻 Technologies Employed:
- **Frontend**: HTML5, CSS3, JavaScript, React.js (v18), Tailwind CSS, Lucide Icons, Responsive Mobile & Desktop Layouts, Multilingual Localization (English, Hindi, Marathi).
- **Backend**: Node.js (v24), Express.js REST architecture, JSON body streaming, CORS middleware.
- **Database**: MongoDB with Mongoose Schema validation, paired with a zero-setup persistent JSON document engine.
- **Security & Authentication**: JWT (HMAC-SHA256) stateless authentication, PBKDF2 salted password hashing, Role-Based Access Control (`farmer`, `seller`, `admin`, `customer`).
- **AI & Computer Vision**: Python 3.14, FastAPI, PyTorch, Pillow, NumPy, botanical vegetation index (ExG), necrosis & chlorosis edge detection, PlantVillage diagnostic ontology.
- **Payment Processing**: Cash on Delivery (COD) and Razorpay test mode integration.

---

## 📁 Project Directory Structure

```
agriamart-ai/
│
├── ai_service/                      # Python FastAPI AI Microservice
│   ├── main.py                      # FastAPI endpoints (/health, /api/detect-disease, /api/crops)
│   ├── model_engine.py              # Botanical computer vision & diagnostic engine
│   ├── disease_knowledge.py         # 38+ crop disease profiles (symptoms, treatments, products)
│   └── requirements.txt             # Python dependencies
│
├── backend/                         # Node.js & Express REST Backend
│   ├── config/
│   │   └── db.js                    # Database connector & persistent document storage adapter
│   ├── data/                        # Persistent JSON data stores (users, products, orders, categories)
│   ├── middleware/
│   │   └── auth.js                  # JWT verification & role authorization (protect, authorize)
│   ├── models/
│   │   └── index.js                 # Schemas: User, Product, Order, Category, Review, Notification
│   ├── routes/
│   │   ├── authRoutes.js            # Farmer, Seller, Customer registration & secure Admin login
│   │   ├── productRoutes.js         # Harvest listings & fertilizer store inventory management
│   │   ├── orderRoutes.js           # Shopping cart checkout, Razorpay test mode & order tracking
│   │   ├── aiRoutes.js              # Crop Doctor bridge, scan logging & product mapping
│   │   ├── adminRoutes.js           # Platform analytics, user blocking, seller verification
│   │   ├── categoryRoutes.js        # Agricultural category taxonomy
│   │   ├── reviewRoutes.js          # Product ratings and reviews
│   │   └── notificationRoutes.js    # In-app alerts and order updates
│   ├── seed/
│   │   └── seedData.js              # Production seeder for verified farmers, dealers & products
│   ├── utils/
│   │   └── auth.js                  # PBKDF2 salting & HMAC-SHA256 JWT utilities
│   ├── .env                         # Server port, JWT secrets, Razorpay keys
│   ├── package.json                 # Backend dependencies & npm scripts
│   ├── server.js                    # Express & native HTTP server with static frontend serving
│   └── in_memory_test.js            # Automated verification test suite
│
├── frontend/                        # React & Tailwind Single Page Application
│   ├── index.html                   # HTML5 entry with Tailwind CSS & React 18 CDN
│   ├── app.jsx                      # Comprehensive component tree & interactive client
│   └── translations.js              # Multilingual dictionary (English, Hindi, Marathi)
│
├── start_platform.bat               # Windows one-click launcher
├── start_platform.ps1               # PowerShell launcher
└── README.md                        # Documentation
```

---

## 🚀 Quick Start Guide

### 1. Prerequisites
- **Node.js**: v18+ (verified on v24.18.0)
- **Python**: 3.10+ (verified on Python 3.14.6)
- **FastAPI & Pillow**: Installed via `pip install fastapi uvicorn python-multipart pillow numpy`

### 2. Launching Backend & Frontend
Open a terminal in `backend/`:
```bash
cd backend
node server.js
```
The server will seed the database automatically and launch at:
👉 **http://127.0.0.1:5000** (Both API and interactive frontend are served here!)

### 3. Launching AI Crop Doctor Microservice
Open a second terminal in `ai_service/`:
```bash
cd ai_service
python -m uvicorn main:app --host 0.0.0.0 --port 8000 --reload
```
API Documentation (Swagger UI):
👉 **http://127.0.0.1:8000/docs**

---

## 🔑 Demo Seed Accounts & Credentials

For instantaneous review, you can log in with one click via the **"Quick Demo"** links in the navigation bar, or enter these pre-seeded credentials:

| Role | Name / Shop | Email | Password | Access Privileges |
| :--- | :--- | :--- | :--- | :--- |
| **Website Owner (Admin)** | Agriamart Owner | `admin@agriamart.ai` | `AdminPassword@2026` | Full platform governance, user block/unblock, seller verification, product moderation, financial analytics. |
| **Farmer** | Rameshwar Patil | `farmer@agriamart.ai` | `FarmerPassword@2026` | Harvest upload (fruits, veg, grains, pulses), edit stock, view buyer orders & contact info. |
| **Fertilizer Seller** | Kisan Suvidha Agro Chemicals | `seller@agriamart.ai` | `SellerPassword@2026` | Agro-chemicals, bio-pesticides, drip kit catalog, usage & safety instructions, sales history. |
| **Customer** | Amit Sharma | `customer@agriamart.ai` | `CustomerPassword@2026` | Browse marketplace, add to cart, wishlist, checkout (COD / Razorpay), track orders live. |

---

## 🔬 AI Crop Doctor Capabilities

The AI Crop Doctor analyzes plant foliage photographs across 38+ agricultural pathology classes:
1. **Foliage Validation**: Checks green vegetation reflectance (ExG index). If non-plant or blurry objects (e.g. blue noise or dark screen) are uploaded, it triggers a **Low Confidence Advisory (28.5%)** asking the user to provide a clear daylight leaf photo.
2. **Pathology Diagnosis**: Calculates exact confidence (e.g. 96.8%) matching concentric target lesions (Early Blight), water-soaked oomycete patches (Late Blight), or yellow leaf curls (TYLCV).
3. **Structured Guidance**:
   - Symptoms & morphological characteristics
   - Pathogen & environmental triggers (humidity, rainfall, spore vector)
   - Immediate cultural sanitation actions (pruning, drip irrigation, mulching)
   - Dual treatment protocols: **Organic / Bio-Control** and **Approved Chemical Intervention**
   - Direct integration with Agriamart store products for immediate procurement.
4. **Safety Disclaimer**: Prominently highlights that AI diagnostics are assistive and advises consulting certified Krishi Vigyan Kendra (KVK) officers before applying chemical sprays.

---

## 🛒 E-Commerce & Shopping Workflow

- **Filter & Search**: Real-time keyword search, categories, max price slider, state/district location filter, and sorting (price low-to-high, high-to-low, highest rated).
- **Cart & Wishlist**: Persistent localStorage cart with live badge counters, quantity increments, 5% GST calculation, and free shipping over ₹500.
- **Checkout & Payments**: Complete address collection, with instant selection between **Cash on Delivery (COD)** and **Razorpay Test Mode** (with simulated payment confirmation and order tracking ID).
- **Order Tracking**: Live visual 5-stage timeline (`Placed` ➔ `Processing` ➔ `Dispatched` ➔ `Out for Delivery` ➔ `Delivered`) and customer cancellation with restock capability.

---

## 🛡️ Admin Dashboard Features (Website Owner Only)

- Accessible exclusively via dedicated `/api/auth/admin-login` with strict JWT role validation (`authorize('admin')`). Never exposed via public registration.
- **Metrics**: Total Registered Farmers, Fertilizer Sellers, Products, Orders, and Gross Revenue (₹).
- **User Moderation**: View all registered farmers and dealers with 1-click account suspension (block/unblock) and deletion.
- **Seller Verification**: Approve or reject new fertilizer dealer storefronts with automatic in-app notification alerts.
- **Product Oversight**: Approve new listings or purge counterfeit and unauthorized chemicals.
- **Order Management**: Monitor nationwide transactions and update shipping statuses.

---

## 🌐 Multilingual Localization

Full instant language toggling across:
- **English (EN)**
- **हिंदी (Hindi)**
- **मराठी (Marathi)**

---

## 📄 License & Attribution

Developed for **Agriamart AI** © 2026. All rights reserved.
"Smart Farming, Better Future."
