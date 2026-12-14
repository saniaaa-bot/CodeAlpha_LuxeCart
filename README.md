# LuxeCart — Interactive MERN E-Commerce

A responsive, interactive MERN store starter with:
- React + Vite frontend, responsive navigation and product catalog
- Search, category filters, sorting, product detail modal
- Interactive cart with quantity controls and persistent local storage
- Register/login with JWT and bcrypt password hashing
- MongoDB/Mongoose products, users and orders
- Checkout (Cash on Delivery demo), customer order history
- Admin dashboard to create/delete products and update order status

## Requirements
- Node.js 18+
- MongoDB running locally OR a MongoDB Atlas connection string

## Run it
### 1) Backend
```bash
cd backend
npm install
```
Copy `.env.example` to `.env`, then set `MONGO_URI` and a long random `JWT_SECRET`.
```bash
npm run seed
npm run dev
```
API runs at `http://localhost:5000`.

Demo accounts (created by seed):
- Admin: `admin@luxecart.com` / `Admin123!`
- Customer: `demo@luxecart.com` / `Demo123!`

### 2) Frontend (new terminal)
```bash
cd frontend
npm install
```
Copy `.env.example` to `.env`.
```bash
npm run dev
```
Open `http://localhost:5173`.

## Important
- Checkout is a working demo order flow using Cash on Delivery; no card/payment gateway is connected.
- Product photos are remote Unsplash images and need internet access.
- Change seeded demo passwords before any public deployment.
- Before production, add rate limiting, email verification, password reset, image uploads, payment integration, security headers, and deployment secrets.
