# Use Node 18 Alpine
FROM node:18-alpine

# Set working directory
WORKDIR /app

# Copy package configurations
COPY package*.json ./

# Install packages
RUN npm install

# Copy source
COPY . .

# Set dynamic building
ENV NEXT_TELEMETRY_DISABLED=1

# Build application
RUN npm run build

# Expose Port for NextJS
EXPOSE 3000

# Start command
CMD ["npm", "start"]
