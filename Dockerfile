# Multi-stage Dockerfile to build Web and serve with Backend
FROM node:20-alpine AS builder

WORKDIR /app

# Build Web Frontend
COPY web/package*.json ./web/
RUN cd web && npm ci

COPY web ./web
RUN cd web && npm run build

# Production Server Image
FROM node:20-alpine

WORKDIR /app

# Install backend dependencies (with build tools for better-sqlite3 if needed)
RUN apk add --no-cache python3 make g++

COPY backend/package*.json ./backend/
RUN cd backend && npm ci --omit=dev

COPY backend ./backend
COPY --from=builder /app/web/dist ./web/dist

ENV PORT=4000
ENV NODE_ENV=production

EXPOSE 4000

WORKDIR /app/backend
CMD ["npm", "start"]
