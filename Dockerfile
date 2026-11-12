# Stage 1: Build React Application
FROM node:20-alpine AS builder

WORKDIR /app

# Install dependencies first for Docker layer caching
COPY package*.json ./
RUN npm ci --prefer-offline --ignore-scripts || npm install --ignore-scripts

# Copy application source files
COPY . .

# Build Vite SPA production bundle
RUN npm run build

# Stage 2: Serve SPA with Nginx
FROM nginx:alpine AS runner

WORKDIR /usr/share/nginx/html

# Clean default Nginx html
RUN rm -rf ./*

# Copy built bundle from builder stage
COPY --from=builder /app/dist .

# Copy custom Nginx configuration with reverse proxy to backend
COPY nginx.conf /etc/nginx/conf.d/default.conf

EXPOSE 80

CMD ["nginx", "-g", "daemon off;"]

