# Use Node 18 Alpine
FROM node:18-alpine

# Set working directory
WORKDIR /app

# Copy dependency configs
COPY package*.json ./

# Install dependencies
RUN npm install

# Copy source files
COPY . .

# Expose API PORT
EXPOSE 5000

# Start command
CMD ["npm", "start"]
