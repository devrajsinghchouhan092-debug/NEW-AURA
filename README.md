# NEW AURA — Contemporary Men's Fashion E-Commerce Platform

A full-stack, production-quality men's fashion e-commerce platform built with **React (Vite + Tailwind CSS)**, **Node.js + Express.js**, and **MongoDB (Mongoose)**.

---

## Key Features

### Customer Storefront
- **Editorial Brand Identity**: Clean white canvases, high-contrast black typography (`Cormorant Garamond` + `Plus Jakarta Sans`), warm stone accents, custom `NEW AURA` brand mark, and sticky mega-menu navigation.
- **Dynamic Homepage**: Admin-editable announcement ticker, full-width Hero Carousel (`DEFINE YOUR OWN AURA.`), 8-card Shop by Category grid, Trending Now, New Arrivals, 3 Promotional Edit Banners, Best Sellers, Newsletter signup, and rich footer.
- **Product Discovery & Filtering**: Multi-facet filtering (Category, Price Range, Size, Colour swatches, Discount %), live search overlay + page search, sorting (Popularity, Price Low-High, High-Low, Newest, Highest Discount), and pagination.
- **Product Detail Page**: Multi-image gallery, colour & size selection validation, interactive Size Guide modal, quantity controls, Add to Cart, Buy Now, Wishlist toggle, 6-digit Indian PIN code delivery availability checker, product specifications, customer reviews & ratings, and related products.
- **Cart & Checkout**: Persistent MongoDB cart for logged-in users (with automatic guest-to-user cart merge on login), live coupon validation (`AURA10`, `STREET200`, `NEWSEASON15`), server-side price & inventory verification, saved address management, Cash on Delivery (COD), and payment-gateway-ready architecture.
- **Customer Dashboard (`/account`)**: My Profile, My Orders, Order Details (with status timeline & cancellation for pending/confirmed orders), My Wishlist, My Cart shortcut, Saved Addresses CRUD, Change Password, and Logout.

### Admin Console (`/admin`)
- Completely separate dark-slate sidebar layout.
- **Dashboard**: Live MongoDB KPIs (Total Revenue, Total Orders, Total Customers, Total Products, Pending Orders), 14-day Sales Overview chart, Recent Orders, Best-Selling Products, and Low/Out-of-Stock Alerts.
- **Catalog & Inventory**: Full Product CRUD with multi-image upload & centralized Media Library picker, size-wise stock matrix, Category CRUD, and inline Inventory stock editor.
- **Orders & Customers**: Order filtering/search, status transitions (`Pending` → `Confirmed` → `Processing` → `Shipped` → `Delivered` / `Cancelled` with automatic stock restoration), customer directory, order history drawer, and account activation/deactivation.
- **Marketing & CMS**: Coupons CRUD, Homepage Hero & Promo Banner manager, Review moderation, Newsletter subscriber list with CSV export, and Website Settings (brand logo, announcement bar, shipping thresholds, contact info, social links).

---

## Project Structure

```text
new aura/
├── backend/
│   ├── config/          # MongoDB + persistent embedded WiredTiger fallback
│   ├── controllers/     # Auth, Products, Categories, Cart, Orders, Admin, Upload
│   ├── middleware/      # JWT auth, RBAC, Multer uploads, error handler
│   ├── models/          # 13 Mongoose schemas
│   ├── routes/          # Express REST API routes
│   ├── seed/            # Catalog seed & createAdmin CLI script
│   ├── uploads/         # Local media assets & user uploads
│   └── server.js
├── frontend/
│   └── src/
│       ├── components/  # Reusable UI, ProductCard, SafeImage, BrandLogo, ImagePickerModal
│       ├── context/     # AuthContext, CartContext, StoreContext, ToastContext
│       ├── layouts/     # StoreLayout, AccountLayout, AdminLayout
│       ├── pages/       # Storefront, Account, and Admin pages
│       ├── services/    # Axios client & media URL resolver
│       └── utils/       # Currency, date, and status helpers
├── .env.example
└── README.md
```

---

## Setup & Installation

### 1. Prerequisites
- **Node.js** v18+ (LTS v22 recommended)
- **MongoDB** (local `mongod` on `127.0.0.1:27017` or MongoDB Atlas URI).
  - *Zero-Config Fallback*: If no external `mongod` service is running and `USE_EMBEDDED_MONGO=true` in `backend/.env`, the backend automatically starts a local MongoDB WiredTiger instance persisted at `backend/.mongodb-data`.

### 2. Install Dependencies
```bash
npm --prefix backend install
npm --prefix frontend install
```

### 3. Configure Environment Variables
Copy `.env.example` values into `backend/.env` and `frontend/.env` (already preconfigured for local development):

**`backend/.env`**
```env
PORT=5000
NODE_ENV=development
MONGODB_URI=mongodb://127.0.0.1:27017/new_aura
USE_EMBEDDED_MONGO=true
JWT_SECRET=replace_with_a_strong_random_secret
JWT_EXPIRES_IN=7d
CLIENT_URL=http://localhost:5173
ADMIN_NAME=New Aura Admin
ADMIN_EMAIL=admin@newaura.in
ADMIN_MOBILE=9876543210
ADMIN_PASSWORD=ChangeMe@NewAura2026
```

**`frontend/.env`**
```env
VITE_API_URL=http://localhost:5000/api
VITE_MEDIA_BASE_URL=http://localhost:5000
```

### 4. Seed Sample Products & Create Initial Admin
```bash
# Seed categories, 16 menswear products, banners, coupons, settings & sample orders
npm --prefix backend run seed

# Create or reset the initial administrator from backend/.env credentials
npm --prefix backend run create-admin
```
*(Note: The backend server also auto-seeds on first startup if the database is empty.)*

### 5. Start the Application
Run the backend and frontend in separate terminals:

```bash
# Terminal 1 — Start Express REST API (http://localhost:5000)
npm --prefix backend run dev

# Terminal 2 — Start React Vite Frontend (http://localhost:5173)
npm --prefix frontend run dev
```

---

## Login Instructions

### Admin Panel (`/admin/login`)
1. Navigate to `http://localhost:5173/admin/login`.
2. Sign in using the `ADMIN_EMAIL` and `ADMIN_PASSWORD` configured in `backend/.env` (default dev seed: `admin@newaura.in` — check your `backend/.env` for the configured password).
3. Update your admin password or create a new production `.env` before deploying.

### Demo Customer Account (`/login`)
- **Email:** `arjun@newaura.in`
- **Password:** `Customer@123`
- Or create a fresh customer account at `http://localhost:5173/register`.
