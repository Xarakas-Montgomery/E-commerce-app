# E-Commerce Marketplace

A full-stack e-commerce application focused on gaming products. Users can browse products, create their own listings, manage shopping carts and complete purchases through Stripe.

The project was built using React, Node.js, Express and PostgreSQL, with a focus on understanding how the frontend, backend and database work together.

## Features

### User accounts
- User registration and login.
- Session-based authentication using Passport.js and Express Session.
- GitHub authentication.
- Profile management.
- Protected routes and user-specific resources.

### Marketplace
- Browse and search available products.
- Filter products by category.
- View individual product details.
- Create, edit and delete product listings.
- Support for physical and digital products.
- Product availability scheduling.

### Shopping cart and orders
- Create and manage shopping carts.
- Add, update and remove cart items.
- Checkout and automatic order creation.
- Order history.
- Order and item ownership validation.

### Payments and stock management
- Stripe PaymentIntent integration.
- Stripe Payment Element for handling payments.
- Webhook integration for confirming successful payments.
- Stock reservation system for physical products.
- Automatic release of expired reservations after 30 minutes.

### Image uploads
- Product image uploads using Multer.
- Cloudinary integration for image storage.
- Support for updating existing product images.

### Interface
- Responsive layout for desktop, tablet and mobile.
- Dark theme with blue and violet accents.
- CSS Modules for component styling.
- Interactive navigation and search functionality.
- Loading and error handling.

## Technologies Used

**Frontend**
- React
- JavaScript
- React Router
- CSS Modules

**Backend**
- Node.js
- Express.js
- PostgreSQL
- Passport.js
- Express Session
- Multer

**External services and tools**
- Stripe
- Cloudinary
- Swagger / OpenAPI
- Git and GitHub

## Project Structure

```text
E-Commerce/
│
├── backend/
│   ├── config/
│   ├── db/
│   │   ├── models/
│   │   └── services/
│   ├── routes/
│   ├── app.js
│   └── index.js
│
├── frontend/
│   └── beta-my-ecommerce/
│       ├── public/
│       └── src/
│           ├── components/
│           ├── modules/
│           └── config/
│
├── .gitignore
└── README.md
```

## Running the Project Locally

### Requirements

- Node.js and npm
- PostgreSQL
- A Stripe account
- A Cloudinary account

### 1. Clone the repository

```bash
git clone YOUR_GITHUB_REPOSITORY_URL
cd E-Commerce
```

### 2. Install backend dependencies

```bash
cd backend
npm install
```

### 3. Configure environment variables

Create a `.env` file in the project root containing the configuration required by the backend.

This includes the database connection, session secret, Stripe credentials and Cloudinary credentials.

### 4. Install frontend dependencies

Open another terminal and navigate to the frontend:

```bash
cd frontend/beta-my-ecommerce
npm install
```

Create a `.env` file in this directory:

```env
REACT_APP_API_URL=http://localhost:3000
REACT_APP_STRIPE_PUBLISHABLE_KEY=YOUR_STRIPE_PUBLISHABLE_KEY
```

### 5. Start the backend

From the backend directory:

```bash
node index.js
```

The backend will run on:

`http://localhost:3000`

### 6. Start the frontend

From the frontend directory:

```bash
npm start
```

The frontend will run on:

`http://localhost:3001`

## API Documentation

The API is documented using Swagger and OpenAPI 3.0.3.

Once the backend is running, the documentation is available at:

`http://localhost:3000/api-docs`

It includes endpoints for authentication, users, products, carts, cart items, orders, order items and Stripe webhooks.

## What I Learned

Working on this project has given me practical experience with several aspects of full-stack development.

Some of the main challenges involved connecting the React frontend to an Express backend, structuring database operations, managing authentication sessions, integrating Stripe payments and handling stock reservations during checkout.

It also gave me the opportunity to work with external services such as Cloudinary and to document a REST API using Swagger.

The project is an ongoing part of my development journey, and there are still improvements I would like to make.

---

Built as a personal full-stack development project.
