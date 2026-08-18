# Metro Times (Since 1995) — Luxury Horology Boutique & Clinic

> Metro Times (Est. 1995) is a luxury full-stack watch boutique & horology clinic web app built with Node.js, Express & MongoDB. Features dual customer/admin auth (JWT), interactive watch carousel, live wrist sizer, real-time repair tracking, and a hybrid shopping engine with Porter Express same-day delivery & VIP In-Store Velvet Tray try-ons.

---

## 🌟 Key Features

- **🏆 Official Brand Identity & Design System**: Custom circular MT Since 1995 medallion emblem styled with a Deep British Racing Emerald & Brushed Platinum horological theme.
- **🎠 Interactive Hero Watch Carousel**: Auto-rotating watch carousel with smooth transitions, progress indicators, pause-on-hover, and 1-click Porter checkout actions.
- **🛒 Dual-Mode Hybrid Commerce Engine**:
  - **Option 1 (Online)**: Instant door-to-door delivery powered by **Porter Express** (same-day delivery in Surat, insured pan-India).
  - **Option 2 (Offline)**: **VIP Velvet Tray In-Store Pass** with QR code generation for physical try-on and complimentary bracelet link sizing at the Surat boutique.
- **🔐 Full-Stack Dual Authentication (User & Staff Admin)**:
  - **Customer Portal**: Sign up/sign in with Phone/Email, password hashing (bcrypt), JWT sessions, and a personal dashboard for Porter orders, Velvet Tray passes, and repair job cards.
  - **Staff Admin Center** (`admin.html`): Staff PIN / credential login, watch catalog CRUD, photo compression, Porter fulfillment updater, repair job card management, and registered customer views.
- **🔬 Certified Horology Repair Bench & Tracker**: Interactive diagnostic repair estimator and real-time repair progress tracking by Job ID (`MT-1042`) or Phone number.
- **📏 Interactive Wrist Sizer & Visualizer**: Visual dial diameter simulator (32mm to 44mm) to help customers choose proportional watch cases for their wrist.
- **📲 Instant WhatsApp Dispatch Integration**: Directly dispatches orders, service requests, and VIP passes to WhatsApp (**`+91 63543 10153`**).

---

## 🛠️ Tech Stack

- **Frontend**: HTML5, CSS3 (Modern Glassmorphism & Custom Properties), Vanilla JavaScript (Modular ES6+)
- **Backend**: Node.js, Express.js
- **Database**: MongoDB with Mongoose ODM
- **Security**: JSON Web Tokens (JWT), BcryptJS Password Hashing
- **Logistics Integration**: Porter Express Delivery & WhatsApp Business API

---

## 🚀 Quick Start & Installation

### 1. Clone the Repository
```bash
git clone https://github.com/Jeetrakholiya/Metro-Times.git
cd Metro-Times
```

### 2. Install Dependencies
```bash
npm install
```

### 3. Configure Environment Variables
Copy `.env.example` to `.env`:
```bash
cp .env.example .env
```
Ensure your `.env` contains:
```env
PORT=5000
MONGODB_URI=mongodb://127.0.0.1:27017/metrotimes
JWT_SECRET=your_jwt_secret_key_here
ADMIN_PIN=1234
ADMIN_EMAIL=admin@metrotimes.com
ADMIN_PASSWORD=admin123
```

### 4. Run the Full-Stack Server
```bash
npm start
```

### 5. Access the Application
- **Customer Storefront**: `http://localhost:5000`
- **Watch Vault & Sizer**: `http://localhost:5000/collections.html`
- **Horology Repair Clinic**: `http://localhost:5000/services.html`
- **Showroom Location & Contact**: `http://localhost:5000/contact.html`
- **Admin Control Center**: `http://localhost:5000/admin.html` *(PIN: `1234`)*
- **API Health Endpoint**: `http://localhost:5000/api/health`

---

## 🌐 REST API Endpoints

| Endpoint | Method | Description | Access |
| :--- | :--- | :--- | :--- |
| `/api/auth/register` | `POST` | Register new customer account | Public |
| `/api/auth/login` | `POST` | Customer login (JWT) | Public |
| `/api/auth/admin-login` | `POST` | Admin staff PIN login | Public |
| `/api/auth/me` | `GET` | Current user profile & orders | User Token |
| `/api/auth/users` | `GET` | List all registered customers | Admin Token |
| `/api/watches` | `GET` | Retrieve watch catalog & filters | Public |
| `/api/watches` | `POST` | Add new watch with photo | Admin Token |
| `/api/watches/:id` | `PUT` | Update watch details / stock | Admin Token |
| `/api/watches/:id` | `DELETE` | Remove watch from catalog | Admin Token |
| `/api/orders` | `GET` | Retrieve Porter delivery orders | User / Admin |
| `/api/orders` | `POST` | Place Porter delivery order | Public / User |
| `/api/orders/:id/status` | `PUT` | Update Porter fulfillment status | Admin Token |
| `/api/jobs` | `GET` | Search / track repair job cards | Public / User |
| `/api/jobs` | `POST` | Create new repair job card | Admin Token |
| `/api/jobs/:id/status` | `PUT` | Update repair bench status | Admin Token |
| `/api/reservations` | `POST` | Create In-Store Velvet Tray Pass | Public / User |

---

## 📍 Store Information

- **Boutique**: Metro Times (Since 1995)
- **Location**: Near Central Market, Surat, Gujarat, India
- **Contact & WhatsApp**: +91 63543 10153
- **Official Delivery Partner**: Porter Express

---

## 📜 License
ISC License &copy; 2026 Metro Times. All Rights Reserved.
