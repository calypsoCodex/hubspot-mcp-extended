#!/bin/bash

# HubSpot MCP Extended Server - Setup Script
# This script sets up the development environment and builds the project

set -e

echo "🚀 Setting up HubSpot MCP Extended Server..."

# Check Node.js version
if command -v node >/dev/null 2>&1; then
    NODE_VERSION=$(node --version | cut -d'v' -f2)
    echo "✓ Node.js version: $NODE_VERSION"
    
    # Check if Node version is >= 20
    if [ "$(echo $NODE_VERSION | cut -d. -f1)" -lt 20 ]; then
        echo "❌ Error: Node.js version 20.0.0 or higher is required"
        echo "   Current version: $NODE_VERSION"
        echo "   Please upgrade Node.js: https://nodejs.org/"
        exit 1
    fi
else
    echo "❌ Error: Node.js is not installed"
    echo "   Please install Node.js: https://nodejs.org/"
    exit 1
fi

# Check if npm is available
if command -v npm >/dev/null 2>&1; then
    echo "✓ npm is available"
else
    echo "❌ Error: npm is not available"
    exit 1
fi

# Install dependencies
echo "📦 Installing dependencies..."
npm install

# Copy environment file if it doesn't exist
if [ ! -f .env ]; then
    if [ -f .env.example ]; then
        cp .env.example .env
        echo "✓ Created .env file from .env.example"
        echo "⚠️  Please edit .env and add your HubSpot API credentials"
    else
        echo "⚠️  No .env.example file found"
    fi
fi

# Run linting
echo "🔍 Running code quality checks..."
npm run lint

# Run formatting
echo "🎨 Formatting code..."
npm run format

# Run tests
echo "🧪 Running tests..."
npm test

# Build the project
echo "🔨 Building the project..."
npm run build

# Verify build
if [ -f "build/index.js" ]; then
    echo "✅ Build successful!"
    echo "📁 Built files are in the 'build/' directory"
else
    echo "❌ Build failed - no output file found"
    exit 1
fi

echo ""
echo "🎉 Setup complete!"
echo ""
echo "Next steps:"
echo "1. Edit .env file with your HubSpot API credentials"
echo "2. Test the server: npm start -- --version"
echo "3. Configure Claude Desktop with the provided configuration"
echo ""
echo "For more information, see README.md"