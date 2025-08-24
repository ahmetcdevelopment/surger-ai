FROM node:18-alpine

WORKDIR /app

# Copy package files
COPY package*.json ./
COPY tsconfig*.json ./
COPY nx.json ./

# Copy shared libraries
COPY libs/ ./libs/

# Copy clinic service source
COPY apps/clinic-service/ ./apps/clinic-service/

# Install dependencies
RUN npm ci --only=production

# Build the application
RUN npm run build clinic-service

# Expose port
EXPOSE 3004

# Start the service
CMD ["node", "dist/apps/clinic-service/main.js"]
