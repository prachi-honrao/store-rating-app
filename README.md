# Roxileer — Store Rating Platform
> FullStack Intern Coding Challenge  
> Stack: React.js · Express.js · MySQL

---

## Project Structure

```
roxileer/
├── backend/
│   ├── config/
│   │   ├── db.js               MySQL pool
│   │   └── schema.sql          DB schema + seed
│   ├── controllers/
│   │   ├── authController.js   register, login, me, updatePassword
│   │   ├── adminController.js  dashboard, users CRUD, stores CRUD
│   │   ├── storeController.js  browse stores, submit/update rating
│   │   └── ownerController.js  owner dashboard
│   ├── middleware/
│   │   └── auth.js             JWT verify + role guard
│   ├── routes/
│   │   ├── auth.js
│   │   ├── admin.js
│   │   └── stores.js
│   ├── .env.example
│   ├── package.json
│   └── server.js
│
└── frontend/
    ├── public/index.html
    └── src/
        ├── components/
        │   ├── ProtectedRoute.jsx
        │   ├── Sidebar.jsx
        │   └── UI.jsx            (Spinner, StarPicker, StarDisplay, SortIcon, RoleBadge…)
        ├── context/
        │   └── AuthContext.js
        ├── pages/
        │   ├── Login.jsx
        │   ├── Register.jsx
        │   ├── ChangePassword.jsx
        │   ├── Unauthorized.jsx
        │   ├── AdminDashboard.jsx
        │   ├── AdminUsers.jsx
        │   ├── AdminStores.jsx
        │   ├── StoresList.jsx
        │   └── OwnerDashboard.jsx
        ├── services/
        │   └── api.js
        ├── App.js
        ├── index.js
        ├── index.css
        └── .env
```

---

## Setup

### 1 — Database
Run `backend/config/schema.sql` in MySQL Workbench or terminal:
```bash
mysql -u root -p < backend/config/schema.sql
```

### 2 — Backend `.env`
```
cd backend
cp .env.example .env
# Edit .env: set DB_PASSWORD and JWT_SECRET
```

### 3 — Run Backend
```bash
cd backend
npm install
npm run dev
# ✅ MySQL connected
# 🚀 Server on http://localhost:5000
```

### 4 — Run Frontend
```bash
cd frontend
npm install
npm start
# Opens http://localhost:3000
```

---

## Creating the first Admin user

The schema does NOT auto-seed a working admin (bcrypt hash must match your chosen password).  
Easiest approach:

1. Register a normal user via `/register`
2. Open MySQL and run:
   ```sql
   USE roxileer_db;
   UPDATE users SET role = 'admin' WHERE email = 'youremail@example.com';
   ```
3. Log in — you'll land on the Admin Dashboard.

---

## Roles & Access

| Role        | Access |
|-------------|--------|
| **admin**       | Dashboard (stats), manage users (add/view/filter/sort), manage stores (add/view/filter/sort) |
| **user**        | Browse + search stores, submit rating (1–5), modify own rating, update password |
| **store_owner** | Dashboard showing raters list + average rating, update password |

---

## Form Validations (as per spec)

| Field    | Rule |
|----------|------|
| Name     | Min 20, Max 60 characters |
| Email    | Standard email format |
| Address  | Max 400 characters |
| Password | 8–16 chars, ≥1 uppercase, ≥1 special character |

---

## API Endpoints

### Auth
```
POST /api/auth/register
POST /api/auth/login
GET  /api/auth/me          (auth)
PUT  /api/auth/password    (auth)
```

### Admin (auth + admin role)
```
GET  /api/admin/dashboard
GET  /api/admin/users?sort=&order=&search=
GET  /api/admin/users/:id
POST /api/admin/users
GET  /api/admin/stores?sort=&order=&search=
POST /api/admin/stores
```

### Stores (auth + user role)
```
GET  /api/stores?search=&sort=&order=
POST /api/stores/:id/rating
```

### Owner (auth + store_owner role)
```
GET  /api/stores/owner/dashboard
```
