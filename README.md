# ShopEase — E-Commerce Frontend

React + Vite frontend for the microservices e-commerce project. This is the
Phase 2 slice: project scaffold, routing, Axios clients, auth context,
layout, Login/Register wired to the Auth Service, and Product listing /
details / admin CRUD wired to the Product Service.

## Stack

- React 19 + Vite
- React Router DOM (v7)
- Axios
- MUI (Material UI)
- React Hook Form
- Context API for auth state (no Redux)
- JWT stored in `localStorage`

## Getting started

```bash
npm install
cp .env.example .env   # adjust service URLs if needed
npm run dev
```

By default the app expects:

- Auth Service at `http://localhost:8000`
- Product Service at `http://localhost:8001`

Override via `VITE_AUTH_SERVICE_URL` / `VITE_PRODUCT_SERVICE_URL` in `.env`.

## Folder structure

```
src/
  components/
    common/       Navbar, Footer, LoadingState, ErrorState
    product/      ProductCard
  pages/
    auth/         LoginPage, RegisterPage
    customer/     HomePage, ProductListingPage, ProductDetailsPage
    admin/        CreateProductPage, UpdateProductPage
    NotFoundPage.jsx
  layouts/
    MainLayout.jsx        Navbar + Outlet + Footer shell
  routes/
    ProtectedRoute.jsx    Route guard (auth + optional role check)
  contexts/
    AuthContext.jsx       User/session state, login/signup/logout
  hooks/
    useAuth.js             useContext(AuthContext) convenience hook
  services/
    authClient.js          Axios instance for Auth Service (JWT interceptor)
    productClient.js        Axios instance for Product Service (JWT interceptor)
    authService.js          signup / login / getMe
    productService.js       CRUD calls matching the documented Product API
  utils/
    constants.js            Service base URLs, storage keys
    tokenStorage.js          Single place that touches localStorage
  theme.js                   Custom MUI theme (palette + type scale)
  App.jsx                    Route definitions
  main.jsx                   Providers: Theme, Router, Auth
```

## How auth flows

1. `LoginPage` / `RegisterPage` call `useAuth()`, which delegates to
   `authService` (Auth Service REST calls).
2. On successful login, the JWT is stored via `tokenStorage` and decoded
   client-side (`jwt-decode`) to populate `user` (`id`, `email`, `role`) in
   `AuthContext` — no extra `/me` round trip needed for basic UI state.
3. `authClient` / `productClient` Axios instances attach
   `Authorization: Bearer <token>` on every request automatically, and clear
   the session + redirect to `/login` on a 401 response.
4. `ProtectedRoute` guards routes that require login, and optionally a
   specific `role` (used for `/admin/*` routes, matching the Auth Service's
   `role` JWT claim).

## What's intentionally stubbed

- "Add to cart" button on the product details page is disabled — Cart
  Service isn't built yet.
- Admin pages are reachable via the user menu when `role === "admin"`, but
  there's no admin dashboard shell yet — just direct routes.
- Product search box filters client-side as a fallback if the Product
  Service doesn't yet support a `?search=` query param; swap this out once
  it does.

## Next steps (per the project roadmap)

- Cart Service + Cart pages
- Order Service + checkout flow
- Wire real role-based UI once the Auth Service issues `admin` roles
- Dockerfile + CI once the service is stable
