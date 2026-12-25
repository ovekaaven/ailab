FROM node:24-alpine AS build
WORKDIR /app

# Install build dependencies
COPY package.json package-lock.json ./
COPY frontend/package.json ./frontend/
COPY backend/package.json ./backend/
RUN npm ci

# Install source code
COPY . .
RUN npm run build

# Runtime image
FROM node:24-alpine AS runtime
WORKDIR /app
ENV NODE_ENV=production

# Install runtime dependencies
COPY package.json package-lock.json ./
COPY frontend/package.json ./frontend/
COPY backend/package.json ./backend/
RUN npm ci --omit=dev

# Install compiled code
COPY --from=build /app/backend/dist ./backend/dist
COPY --from=build /app/frontend/dist ./frontend/dist

RUN chown -R node:node /app

USER node

EXPOSE 3000

# Periodic webserver health check, just in case
HEALTHCHECK --interval=30s --timeout=5s --start-period=10s --retries=3 \
  CMD node -e "fetch('http://127.0.0.1:'+(process.env.PORT||3000)+'/api/health').then(r=>process.exit(r.ok?0:1)).catch(()=>process.exit(1))"

CMD ["node", "backend/dist/server.js"]
