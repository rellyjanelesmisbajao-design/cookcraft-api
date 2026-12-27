FROM node:22-alpine

# Run in production mode and store SQLite data in a writable folder
ENV NODE_ENV=production \
    PORT=5000 \
    DB_PATH=/app/data/cookcraft.db

WORKDIR /app

# Install only production dependencies cleanly from package-lock.json
COPY package.json package-lock.json ./
RUN npm ci --omit=dev

# Copy application source, website files, OpenAPI spec, and SQL scripts
COPY src ./src
COPY public ./public
COPY scripts ./scripts
COPY database ./database
COPY openapi.json ./openapi.json

# Prepare writable directory for the SQLite database under non-root user
RUN mkdir -p /app/data && chown -R node:node /app/data /app
USER node

EXPOSE 5000

HEALTHCHECK --interval=30s --timeout=5s --start-period=10s --retries=3 \
  CMD node -e "fetch('http://127.0.0.1:5000/health').then((r) => process.exit(r.ok ? 0 : 1)).catch(() => process.exit(1))"

CMD ["npm", "start"]
