# 🍔 FoodieExpress — Full-Stack Food Ordering App

A complete food ordering application built with React, Vite, TypeScript, Tailwind CSS (frontend) and Node.js, Express, TypeScript, Prisma, SQLite (backend).

## Features

- 🏪 Browse restaurants with ratings, delivery time, and fees
- 🍽️ View categorized menus with item details
- 🛒 Cart with multi-item support and cross-restaurant protection
- 💳 Checkout with delivery details form
- 📦 Order confirmation with real-time status tracker
- 🔧 Admin dashboard: manage orders and menu items (CRUD)

## Tech Stack

| Layer    | Technologies                                      |
|----------|---------------------------------------------------|
| Frontend | React 18, Vite, TypeScript, Tailwind CSS, Axios   |
| Backend  | Node.js, Express, TypeScript, Prisma ORM, SQLite  |

## Quick Start

### Prerequisites
- Node.js 18+
- npm 9+

### 1. Install dependencies
```bash
npm run install:all
```

### 2. Set up the database
```bash
cd server
npx prisma migrate dev --name init --skip-seed
npx ts-node prisma/seed.ts
cd ..
```

### 3. Start development servers
```bash
npm run dev
```

- Frontend: http://localhost:5173
- Backend API: http://localhost:3001

## Project Structure

```
├── client/               # React + Vite frontend
│   ├── src/
│   │   ├── components/   # Navbar, CartDrawer
│   │   ├── context/      # CartContext
│   │   ├── pages/        # RestaurantList, RestaurantDetail, Checkout, OrderConfirmation, AdminDashboard
│   │   ├── api.ts        # Axios API calls
│   │   └── types.ts      # TypeScript interfaces
├── server/               # Express + Prisma backend
│   ├── src/index.ts      # Express app + all routes
│   └── prisma/
│       ├── schema.prisma # Database schema
│       └── seed.ts       # Seed data (3 restaurants, 21 menu items)
└── public/               # Static SVG images
    └── images/
        ├── restaurants/  # Restaurant hero images
        └── menu/         # Menu item thumbnails
```

## API Endpoints

| Method | Path                              | Description              |
|--------|-----------------------------------|--------------------------|
| GET    | /restaurants                      | List all restaurants     |
| GET    | /restaurants/:id                  | Get restaurant by ID     |
| GET    | /restaurants/:id/menu             | Get menu items           |
| POST   | /orders                           | Place an order           |
| GET    | /orders/:id                       | Get order by ID          |
| GET    | /admin/orders                     | List all orders (admin)  |
| PATCH  | /admin/orders/:id/status          | Update order status      |
| GET    | /admin/restaurants/:id/menu       | Get all menu items       |
| POST   | /admin/restaurants/:id/menu       | Create menu item         |
| PUT    | /admin/menu/:id                   | Update menu item         |
| DELETE | /admin/menu/:id                   | Delete menu item         |
