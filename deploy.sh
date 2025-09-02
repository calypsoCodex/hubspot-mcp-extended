#!/bin/bash

# HubSpot MCP Extended Deployment Script
# Following the proven build process documented in BUILD_SUCCESS_GUIDE.md

set -e  # Exit on any error

echo "🚀 Starting HubSpot MCP Extended deployment..."

# Step 1: Verify we're on the correct branch
echo "📋 Checking branch..."
CURRENT_BRANCH=$(git branch --show-current)
if [ "$CURRENT_BRANCH" != "main" ]; then
    echo "❌ ERROR: Must be on main branch"
    echo "   Current branch: $CURRENT_BRANCH"
    echo "   Run: git checkout main"
    exit 1
fi
echo "✅ On correct branch: $CURRENT_BRANCH"

# Step 2: Install dependencies and build locally
echo "📦 Installing dependencies..."
npm install

echo "🔨 Building TypeScript..."
npm run build

# Step 3: Install production dependencies only
echo "📦 Installing production dependencies..."
npm install --omit=dev

# Step 4: Verify local build works
echo "🔍 Verifying local build..."
TOOL_COUNT=$(echo '{"jsonrpc": "2.0", "id": 1, "method": "tools/list"}' | node build/index.js --stdio | jq '.result.tools | length' || echo "0")
if [ "$TOOL_COUNT" = "71" ]; then
    echo "✅ Local build verified: $TOOL_COUNT tools"
else
    echo "❌ ERROR: Local build failed. Expected 71 tools, got: $TOOL_COUNT"
    exit 1
fi

# Step 5: Build Docker image
echo "🐳 Building Docker image..."
docker build -f Dockerfile -t hubspot-mcp-complete .

# Step 6: Verify Docker image
echo "🔍 Verifying Docker image..."
DOCKER_TOOL_COUNT=$(echo '{"jsonrpc": "2.0", "id": 1, "method": "tools/list"}' | docker run -i --rm hubspot-mcp-complete node build/index.js --stdio | jq '.result.tools | length' || echo "0")
if [ "$DOCKER_TOOL_COUNT" = "71" ]; then
    echo "✅ Docker image verified: $DOCKER_TOOL_COUNT tools"
else
    echo "❌ ERROR: Docker image failed. Expected 71 tools, got: $DOCKER_TOOL_COUNT"
    exit 1
fi

# Step 7: Show deployment options
echo ""
echo "🎉 Deployment successful!"
echo ""
echo "📊 Summary:"
echo "  - Local build: ✅ $TOOL_COUNT tools"
echo "  - Docker image: ✅ $DOCKER_TOOL_COUNT tools"
echo "  - Image name: hubspot-mcp-complete"
echo ""
echo "🚀 Next steps:"
echo "  Run locally:  node build/index.js --stdio"
echo "  Run Docker:   docker run -i --rm hubspot-mcp-complete node build/index.js --stdio"
echo "  Use compose:  docker-compose up -d"
echo ""

# Optional: Tag the image with timestamp
TIMESTAMP=$(date +%Y%m%d-%H%M%S)
docker tag hubspot-mcp-complete hubspot-mcp-complete:$TIMESTAMP
echo "🏷️  Tagged image: hubspot-mcp-complete:$TIMESTAMP"

echo "✅ Deployment complete!"
