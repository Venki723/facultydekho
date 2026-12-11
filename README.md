# FacultyDekho — Online Lecture Marketplace

A full-stack, mobile-responsive Online Lecture Marketplace for **CA, CS, CMA, and CFA** aspirants, built with **Next.js (App Router)**, **TypeScript**, **Tailwind CSS**, **NestJS**, **Prisma ORM**, **MySQL**, **JWT Authentication**, and **Razorpay Test Mode**.

> **Note:** FacultyDekho is a lecture purchase marketplace (order & payment confirmation for recorded course batches). Video hosting, video streaming, live classes, and LMS functionality are intentionally excluded.

---

## Project Structure

```text
facultydekho/
├── .env.example              # Shared environment template
├── docker-compose.yml        # Local MySQL 8.0 service
├── README.md                 # Setup, migrations & API documentation
├── frontend/                 # Next.js 15 (App Router) + Tailwind CSS + Lucide React
│   ├── public/images/        # Local faculty portraits & lecture cover SVGs
│   └── src/
│       ├── app/              # Pages: Home, Courses, Faculty, Lectures, Cart, Checkout, Student Portal, Admin
│       ├── components/       # Navbar, Footer, Cards, Razorpay Test Checkout Modal
│       ├── context/          # AuthContext, CartContext, ToastContext
│       └── lib/              # REST API client, TypeScript types, formatting & demo fallback
└── backend/                  # NestJS REST API + Prisma ORM (MySQL)
    ├── prisma/
    │   ├── schema.prisma     # User, StudentProfile, Faculty, Category, Lecture, Order, OrderItem, Payment
    │   └── seed.ts           # 4 categories, 10 faculty, 24 lectures, demo accounts & sample orders
    └── src/
        ├── auth/             # JWT login, student registration, forgot/reset password
        ├── students/         # Student dashboard metrics, profile management, purchased lectures
        ├── categories/       # CA, CS, CMA, CFA categories
        ├── faculty/          # Faculty directory & profile endpoints
        ├── lectures/         # Search, category/subject/faculty/price filters & sorting
        ├── orders/           # Order creation & student order history
        ├── payments/         # Razorpay order creation & HMAC-SHA256 signature verification
        └── admin/            # RBAC-protected CRUD & order payment verification
```

---

## Tech Stack

- **Frontend:** Next.js 15 (App Router), React 19, TypeScript, Tailwind CSS, Lucide React
- **Backend:** NestJS 10, TypeScript, class-validator, bcryptjs, Passport JWT
- **Database & ORM:** MySQL 8.0 + Prisma ORM 6
- **Payments:** Razorpay Test Mode (`razorpay` Node SDK + HMAC-SHA256 signature verification)

---

## Local Setup Instructions

### 1. Prerequisites
- Node.js 20+ and npm 10+
- MySQL 8.0 (local installation or Docker Desktop)

### 2. Start MySQL Database
Using Docker Compose (recommended):
```bash
docker compose up -d
```
Or create a MySQL database named `facultydekho` manually and set `DATABASE_URL` in `backend/.env`.

### 3. Configure Environment Variables
Copy the example environment files:
```bash
cp .env.example backend/.env
cp frontend/.env.example frontend/.env.local
```
Key variables in `backend/.env`:
- `DATABASE_URL="mysql://facultydekho:facultydekho_pass@localhost:3306/facultydekho"`
- `JWT_SECRET="your-strong-secret-key"`
- `RAZORPAY_KEY_ID="rzp_test_..."` (Optional: leave demo placeholder to use the interactive Razorpay Test Mode Simulator)
- `RAZORPAY_KEY_SECRET="your-test-secret"` (Backend only — never expose on frontend)

### 4. Backend Installation, Migrations & Seed
```bash
cd backend
npm install
npx prisma generate
npx prisma migrate dev --name init
npm run prisma:seed
npm run start:dev
```
Backend API runs at `http://localhost:4000/api`.

### 5. Frontend Installation & Run
```bash
cd frontend
npm install
npm run dev
```
Frontend app runs at `http://localhost:3000`.

> **Standalone Frontend Preview:** If the backend/MySQL service is offline during a quick UI walkthrough, the frontend API client automatically activates an interactive browser `localStorage` demo store so catalog filtering, cart, Razorpay test checkout simulation, student portal, and admin CRUD remain demonstrable. When the NestJS + MySQL backend is running, all requests go directly to `NEXT_PUBLIC_API_URL`.

---

## Demo Accounts (Seeded)

| Role    | Email                       | Password      | Portal URL          |
|---------|-----------------------------|---------------|---------------------|
| Student | `student@facultydekho.com`  | `Student@123` | `/student/dashboard`|
| Student | `ananya.verma@example.com`  | `Student@123` | `/student/dashboard`|
| Admin   | `admin@facultydekho.com`    | `Admin@123`   | `/admin`            |

---

## Razorpay Test Mode Payment Flow

1. Student selects a lecture and clicks **Buy Now** (or checks out from **Cart**).
2. Frontend submits selected `lectureIds` to `POST /api/orders` (prices are calculated server-side from MySQL).
3. Frontend calls `POST /api/payments/razorpay/create-order` with `orderId`.
4. Backend creates a Razorpay order via the `razorpay` SDK (using `RAZORPAY_KEY_ID` + `RAZORPAY_KEY_SECRET`) and stores a `CREATED` payment record. When demo placeholder keys are used, it returns `isTestSimulator: true` so the UI opens a Razorpay Test Mode Checkout Simulator.
5. Student completes the test payment.
6. Frontend sends `{ orderId, razorpayOrderId, razorpayPaymentId, razorpaySignature }` to `POST /api/payments/razorpay/verify`.
7. Backend verifies the HMAC-SHA256 signature (`razorpay_order_id|razorpay_payment_id`) using `RAZORPAY_KEY_SECRET`, updates `Payment.status = VERIFIED` and `Order.status = PAID`.
8. Student is redirected to `/student/orders/[id]?confirmed=true` showing the payment confirmation receipt.

---

## REST API Documentation

Base URL: `http://localhost:4000/api`

### Authentication
- `POST /auth/register` — Register student (`name`, `email`, `password`, optional profile fields)
- `POST /auth/login` — Login & receive JWT `accessToken`
- `POST /auth/forgot-password` — Request password reset token
- `POST /auth/reset-password` — Reset password with token
- `GET /auth/me` *(JWT)* — Get current authenticated user & profile

### Public Catalog
- `GET /categories` — List active categories (`CA`, `CS`, `CMA`, `CFA`) with lecture counts
- `GET /categories/:slug` — Get category by slug or code
- `GET /faculty` — List faculty (`?featured=true&category=CA&search=...`)
- `GET /faculty/:idOrSlug` — Get faculty profile with available lectures
- `GET /lectures` — Filter & sort lectures (`?category=CA&subject=...&facultyId=...&minPrice=...&maxPrice=...&search=...&sort=popularity|price_asc|price_desc|latest`)
- `GET /lectures/subjects` — List distinct subjects (`?category=CA`)
- `GET /lectures/:idOrSlug` — Get lecture details & related courses

### Student Portal *(JWT Required)*
- `GET /students/dashboard` — Order KPIs, recent purchases, confirmed lectures
- `GET /students/profile` — Get student profile
- `PATCH /students/profile` — Update name, phone, city, state, targetCourse, attemptYear
- `GET /students/purchased-lectures` — List confirmed paid lectures
- `POST /orders` — Create order from `lectureIds`
- `GET /orders/my` — List student's orders
- `GET /orders/:id` — Get order details & payment records
- `POST /payments/razorpay/create-order` — Create Razorpay order
- `POST /payments/razorpay/verify` — Verify payment signature & confirm order
- `POST /payments/razorpay/fail` — Record failed payment attempt

### Admin Portal *(JWT + `ADMIN` Role Required)*
- `GET /admin/overview` — Total students, faculty, lectures, orders, revenue, recent orders
- `GET /admin/faculty` | `POST /admin/faculty` | `PATCH /admin/faculty/:id` | `DELETE /admin/faculty/:id`
- `GET /admin/lectures` | `POST /admin/lectures` | `PATCH /admin/lectures/:id` | `DELETE /admin/lectures/:id`
- `GET /admin/categories` | `POST /admin/categories` | `PATCH /admin/categories/:id` | `DELETE /admin/categories/:id`
- `GET /admin/students` — Search & filter student registrations
- `GET /admin/orders` — Search & filter orders
- `PATCH /admin/orders/:id/verify-payment` — Manually verify/update payment status (`PAID` | `PENDING` | `FAILED`)
