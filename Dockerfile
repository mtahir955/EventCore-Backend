# ===========================================
# EventCore Backend - Dockerfile
# ===========================================
# Multi-stage build for production

# Stage 1: Build
FROM node:20-alpine AS builder

WORKDIR /app

# Copy package files
COPY package*.json ./

# Install dependencies
RUN npm ci

# Copy source code
COPY . .

# Build all services
RUN npm run build

# Stage 2: Production
FROM node:20-alpine AS production

WORKDIR /app

# Copy package files
COPY package*.json ./

# Install only production dependencies
RUN npm ci --only=production

# Copy built files from builder stage
COPY --from=builder /app/dist ./dist
COPY --from=builder /app/nest-cli.json ./

# Create uploads directory
RUN mkdir -p uploads

# Expose all service ports
EXPOSE 8080 8081 8082 8083

# Default command (can be overridden in docker-compose)
CMD ["node", "dist/apps/gateway-service/main.js"]

