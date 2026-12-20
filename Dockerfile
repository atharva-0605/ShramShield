# ==============================================================================
# ShramShield AI - Production Multi-Stage Dockerfile
# Single Cloud Run container hosting both React frontend and Express backend.
# ==============================================================================

# ------------------------------------------------------------------------------
# Stage 1: Build React Frontend
# ------------------------------------------------------------------------------
FROM node:20-alpine AS frontend-builder
WORKDIR /app/frontend

# Install dependencies with lockfile reproducibility
COPY frontend/package.json frontend/package-lock.json* ./
RUN npm ci --prefer-offline --no-audit

# Build-time arguments for public Firebase Web Client SDK identifiers
ARG VITE_FIREBASE_API_KEY
ARG VITE_FIREBASE_AUTH_DOMAIN
ARG VITE_FIREBASE_PROJECT_ID=shramshield
ARG VITE_FIREBASE_STORAGE_BUCKET=shramshield.firebasestorage.app
ARG VITE_FIREBASE_MESSAGING_SENDER_ID
ARG VITE_FIREBASE_APP_ID

# Populate build environment variables for Vite bundle embedding
ENV VITE_FIREBASE_API_KEY=$VITE_FIREBASE_API_KEY \
    VITE_FIREBASE_AUTH_DOMAIN=$VITE_FIREBASE_AUTH_DOMAIN \
    VITE_FIREBASE_PROJECT_ID=$VITE_FIREBASE_PROJECT_ID \
    VITE_FIREBASE_STORAGE_BUCKET=$VITE_FIREBASE_STORAGE_BUCKET \
    VITE_FIREBASE_MESSAGING_SENDER_ID=$VITE_FIREBASE_MESSAGING_SENDER_ID \
    VITE_FIREBASE_APP_ID=$VITE_FIREBASE_APP_ID

# Copy frontend source code and configurations
COPY frontend/tsconfig*.json frontend/vite.config.ts ./
COPY frontend/index.html ./
COPY frontend/public ./public
COPY frontend/src ./src

# Build production frontend bundle into /app/frontend/dist
RUN npm run build

# ------------------------------------------------------------------------------
# Stage 2: Compile Express Backend
# ------------------------------------------------------------------------------
FROM node:20-alpine AS backend-builder
WORKDIR /app/backend

# Install backend dependencies with lockfile reproducibility
COPY backend/package.json backend/package-lock.json* ./
RUN npm ci --prefer-offline --no-audit

# Copy backend TypeScript source code and configuration
COPY backend/tsconfig.json ./
COPY backend/src ./src

# Compile TypeScript to JavaScript into /app/backend/dist
RUN npm run build

# ------------------------------------------------------------------------------
# Stage 3: Production Runtime
# ------------------------------------------------------------------------------
FROM node:20-alpine AS runner
WORKDIR /app

# Production environment settings (Cloud Run defaults to PORT 8080, listening on 0.0.0.0)
ENV NODE_ENV=production \
    PORT=8080 \
    HOST=0.0.0.0

# Install production-only dependencies
COPY backend/package.json backend/package-lock.json* ./
RUN npm ci --omit=dev --prefer-offline --no-audit && npm cache clean --force

# Copy compiled backend output
COPY --chown=node:node --from=backend-builder /app/backend/dist ./dist

# Copy bundled Devanagari fonts for legal grievance PDF generation
COPY --chown=node:node backend/assets/fonts ./assets/fonts

# Copy compiled frontend static assets for unified single-origin serving
COPY --chown=node:node --from=frontend-builder /app/frontend/dist ./public

# Switch to non-root node user for container security
USER node

# Expose Cloud Run default port
EXPOSE 8080

# Built-in container health check probe
HEALTHCHECK --interval=30s --timeout=5s --start-period=10s --retries=3 \
  CMD wget -qO- http://localhost:8080/api/health || exit 1

# Launch production server
CMD ["node", "dist/index.js"]
