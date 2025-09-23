#!/bin/bash
# HubSpot MCP Extended Local Deployment (No Docker Required)
# Quick validation for users who want to test without Docker
set -e

echo "🚀 Starting HubSpot MCP Extended LOCAL deployment..."
echo "📊 This version skips Docker - perfect for quick testing"
echo ""

# Check basic dependencies
echo "🔍 Checking basic dependencies..."

if ! command -v node >/dev/null 2>&1; then
    echo "❌ ERROR: Node.js is not installed"
    echo "   Install from: https://nodejs.org/"
    echo "   - Ubuntu/Debian: sudo apt install nodejs npm"
    echo "   - macOS: brew install node"
    echo "   - Windows: Download from https://nodejs.org/"
    exit 1
fi

if ! command -v npm >/dev/null 2>&1; then
    echo "❌ ERROR: npm is not installed"
    echo "   Usually comes with Node.js - try reinstalling Node.js"
    exit 1
fi

NODE_VERSION=$(node --version)
NPM_VERSION=$(npm --version)
echo "✅ Node.js: $NODE_VERSION"
echo "✅ npm: v$NPM_VERSION"

# Check minimum Node.js version (v20+)
NODE_MAJOR=$(echo $NODE_VERSION | cut -d'.' -f1 | sed 's/v//')
if [ "$NODE_MAJOR" -lt 20 ]; then
    echo "⚠️  Warning: Node.js v20+ recommended, you have $NODE_VERSION"
fi

echo ""

# Check .env file
if [ ! -f ".env" ]; then
    echo "⚠️  No .env file found. Creating from template..."
    if [ -f ".env.example" ]; then
        cp .env.example .env
        echo "✅ Created .env file from template"
        echo "📝 Please edit .env with your HubSpot token before using tools!"
    else
        echo "❌ ERROR: No .env.example file found"
        exit 1
    fi
else
    echo "✅ .env file exists"
fi

echo ""

# Install dependencies
echo "📦 Installing dependencies..."
if npm install --silent; then
    echo "✅ Dependencies installed successfully"
else
    echo "❌ ERROR: Failed to install dependencies"
    exit 1
fi

echo ""

# Build the project
echo "🔨 Building project..."
if npm run build --silent; then
    echo "✅ Build completed successfully"
else
    echo "❌ ERROR: Build failed"
    exit 1
fi

echo ""

# Test the tools
echo "🧪 Testing tools..."
if node test-schemas.js; then
    echo ""
    echo "🎉 LOCAL DEPLOYMENT SUCCESSFUL!"
else
    echo "❌ ERROR: Tool validation failed"
    exit 1
fi

echo ""
echo "📋 Next steps:"
echo ""
echo "1. 📝 Edit .env file with your HubSpot API token:"
echo "   HUBSPOT_ACCESS_TOKEN=your-actual-token"
echo ""
echo "2. 🧪 Test server manually:"
echo "   echo '{\"jsonrpc\": \"2.0\", \"id\": 1, \"method\": \"tools/list\"}' | node build/index.js --stdio"
echo ""
echo "3. 🔗 Configure Claude Desktop (see README.md for details)"
echo ""
echo "4. 🐳 For full deployment with Docker:"
echo "   ./deploy.sh"
echo ""
echo "📚 Documentation: README.md"
echo "🆘 Issues: https://github.com/calypsoCodex/hubspot-mcp-extended/issues"
echo ""
echo "✨ You now have 106 HubSpot tools ready to use! (95 original + 11 line_items)"