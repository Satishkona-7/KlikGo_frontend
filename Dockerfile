# ---------- Stage 1: Build ----------
FROM node:20-alpine AS builder

WORKDIR /app

# Copy dependency files first for layer caching
COPY package*.json ./

# Install dependencies
RUN npm install

# Copy application source
COPY . .

# Frontend API URLs reachable from browser via port-forward
ENV VITE_AUTH_SERVICE_URL=http://localhost:8000
ENV VITE_PRODUCT_SERVICE_URL=http://localhost:8001
ENV VITE_ORDER_SERVICE_URL=http://localhost:8002
ENV VITE_PAYMENT_SERVICE_URL=http://localhost:8003
ENV VITE_API_PREFIX=/api/v1

# Build production assets
RUN npm run build


# ---------- Stage 2: Serve with Nginx ----------
FROM nginx:1.27-alpine

# Remove default Nginx static files
RUN rm -rf /usr/share/nginx/html/*

# Copy built frontend assets
COPY --from=builder /app/dist /usr/share/nginx/html

# Copy custom Nginx config
COPY nginx.conf /etc/nginx/conf.d/default.conf

EXPOSE 80

CMD ["nginx", "-g", "daemon off;"]