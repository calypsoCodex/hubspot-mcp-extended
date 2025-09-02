# Stage 1: Builder - Installs all dependencies and builds the source code
FROM node:20-slim AS builder
WORKDIR /usr/src/app

# Copy package files and install all dependencies (including devDependencies)
COPY package*.json ./
RUN npm install

# Copy the rest of the application source code
COPY . .

# Build the TypeScript project
RUN npm run build

# Prune devDependencies for a clean production node_modules
RUN npm prune --production

# Stage 2: Production - Creates the final, lean image
FROM node:20-slim AS production
WORKDIR /usr/src/app

# Set NODE_ENV to production
ENV NODE_ENV=production

# Copy pruned node_modules from the builder stage
COPY --from=builder /usr/src/app/node_modules ./node_modules

# Copy the compiled JavaScript code from the builder stage
COPY --from=builder /usr/src/app/build ./build

# Copy package.json for runtime reference (e.g., version number)
COPY package.json .

# Expose the port the app runs on
EXPOSE 3000

# The command to run the application
CMD ["node", "build/index.js", "--stdio"]
