#!/bin/bash
# HubSpot MCP Extended Deployment Script
# Following the proven build process documented in BUILD_SUCCESS_GUIDE.md
set -e  # Exit on any error

# Parse command line arguments
ALLOW_NON_MAIN=false
for arg in "$@"; do
    case $arg in
        --allow-non-main)
            ALLOW_NON_MAIN=true
            shift
            ;;
        *)
            ;;
    esac
done

echo "🚀 Starting HubSpot MCP Extended deployment..."
echo "📊 Environment Information:"

# Function to check if command exists
command_exists() {
    command -v "$1" >/dev/null 2>&1
}

# Function to show installation instructions
show_install_instructions() {
    local tool="$1"
    echo "❌ ERROR: $tool is not installed"
    case $tool in
        node)
            echo "   Install Node.js from: https://nodejs.org/"
            echo "   Or use your package manager:"
            echo "   - Ubuntu/Debian: sudo apt install nodejs npm"
            echo "   - macOS: brew install node"
            echo "   - Windows: Download from https://nodejs.org/"
            ;;
        npm)
            echo "   npm is usually included with Node.js"
            echo "   If missing, install separately or reinstall Node.js"
            ;;
        jq)
            echo "   Install jq JSON processor:"
            echo "   - Ubuntu/Debian: sudo apt install jq"
            echo "   - macOS: brew install jq"
            echo "   - Windows: Download from https://jqlang.github.io/jq/"
            ;;
        docker)
            echo "   Install Docker from: https://docs.docker.com/get-docker/"
            echo "   - Ubuntu/Debian: Follow Docker's official installation guide"
            echo "   - macOS: Download Docker Desktop"
            echo "   - Windows: Download Docker Desktop"
            ;;
    esac
    echo ""
}

# Check dependencies
echo "🔍 Checking dependencies..."
DEPS_OK=true

if command_exists node; then
    NODE_VERSION=$(node --version)
    echo "✅ Node.js: $NODE_VERSION"
else
    show_install_instructions "node"
    DEPS_OK=false
fi

if command_exists npm; then
    NPM_VERSION=$(npm --version)
    echo "✅ npm: v$NPM_VERSION"
else
    show_install_instructions "npm"
    DEPS_OK=false
fi

if command_exists jq; then
    JQ_VERSION=$(jq --version)
    echo "✅ jq: $JQ_VERSION"
else
    echo "⚠️  jq not found - will use Node.js fallback for tool counting"
fi

if command_exists docker; then
    DOCKER_VERSION=$(docker --version 2>/dev/null || echo "Docker version unknown")
    echo "✅ Docker: $DOCKER_VERSION"
else
    show_install_instructions "docker"
    DEPS_OK=false
fi

if [ "$DEPS_OK" = false ]; then
    echo "❌ ERROR: Missing required dependencies. Please install them and try again."
    exit 1
fi

echo ""

# Function to count tools with fallback
count_tools() {
    local input="$1"
    if command_exists jq; then
        echo "$input" | jq '.result.tools | length' 2>/dev/null || echo "0"
    else
        # Fallback using Node.js
        echo "$input" | node -e "
            let data = '';
            process.stdin.on('data', chunk => data += chunk);
            process.stdin.on('end', () => {
                try {
                    const parsed = JSON.parse(data);
                    console.log(parsed.result?.tools?.length || 0);
                } catch (e) {
                    console.log('0');
                }
            });
        " 2>/dev/null || echo "0"
    fi
}

# Step 1: Verify we're on the correct branch (unless explicitly allowed)
echo "📋 Checking branch..."
CURRENT_BRANCH=$(git branch --show-current 2>/dev/null || echo "unknown")
if [ "$CURRENT_BRANCH" != "main" ] && [ "$ALLOW_NON_MAIN" = false ]; then
    echo "❌ ERROR: Must be on main branch"
    echo "   Current branch: $CURRENT_BRANCH"
    echo "   Run: git checkout main"
    echo "   Or use: ./deploy.sh --allow-non-main to skip this check"
    exit 1
fi
echo "✅ On branch: $CURRENT_BRANCH"
if [ "$CURRENT_BRANCH" != "main" ]; then
    echo "⚠️  Warning: Running on non-main branch (allowed by --allow-non-main flag)"
fi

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
echo "   Debug: Testing MCP server response..."
# Use a more reliable method for macOS without timeout dependency
MCP_RESPONSE=$(node -e "
const { spawn } = require('child_process');
const child = spawn('node', ['build/index.js', '--stdio'], { stdio: ['pipe', 'pipe', 'pipe'] });
let output = '';
let hasResponded = false;

child.stdout.on('data', (data) => {
  output += data.toString();
  // Strip any non-JSON prefix (like log lines) to ensure valid JSON
  const firstBrace = output.indexOf('{');
  if (firstBrace > 0) output = output.slice(firstBrace);
  
  // Check if we have a complete JSON response by trying to parse it
  if (output.includes('"result"') && !hasResponded) {
    try {
      JSON.parse(output);
      // If parsing succeeds, we have complete JSON
      hasResponded = true;
      console.log(output);
      child.kill();
      process.exit(0);
    } catch (e) {
      // JSON incomplete, wait for more data
    }
  }
});

child.stderr.on('data', () => {});

setTimeout(() => {
  child.stdin.write('{\"jsonrpc\": \"2.0\", \"id\": 1, \"method\": \"tools/list\"}\\n');
  child.stdin.end();
}, 100);

setTimeout(() => {
  if (!hasResponded) {
    console.log('{\"result\":{\"tools\":[]}}');
    child.kill();
    process.exit(0);
  }
}, 10000);
" 2>/dev/null || echo '{"result":{"tools":[]}}')
echo "   Debug: MCP response length: ${#MCP_RESPONSE} characters"
if [ ${#MCP_RESPONSE} -lt 50 ]; then
    echo "   Debug: Response too short, might be an error"
fi

TOOL_COUNT=$(count_tools "$MCP_RESPONSE")
echo "   Debug: Extracted tool count: $TOOL_COUNT"

if [ "$TOOL_COUNT" = "71" ]; then
    echo "✅ Local build verified: $TOOL_COUNT tools"
else
    echo "❌ ERROR: Local build failed. Expected 71 tools, got: $TOOL_COUNT"
    echo "   Debug: Full MCP response:"
    echo "   $MCP_RESPONSE" | head -c 500
    if [ ${#MCP_RESPONSE} -gt 500 ]; then
        echo "   ... (truncated)"
    fi
    echo ""
    echo "   Debug: Node.js version: $(node --version)"
    echo "   Debug: Build directory contents:"
    ls -la build/ 2>/dev/null || echo "   Build directory not found"
    exit 1
fi

# Step 5: Build Docker image
echo "🐳 Building Docker image..."
docker build -f Dockerfile -t hubspot-mcp-complete .

# Step 6: Verify Docker image
echo "🔍 Verifying Docker image..."
echo "   Debug: Testing Docker container..."
# Use a more reliable method for macOS without timeout dependency
DOCKER_RESPONSE=$(node -e "
const { spawn } = require('child_process');
const child = spawn('docker', ['run', '-i', '--rm', 'hubspot-mcp-complete', 'node', 'build/index.js', '--stdio'], { stdio: ['pipe', 'pipe', 'pipe'] });
let output = '';
let hasResponded = false;

child.stdout.on('data', (data) => {
  output += data.toString();
  // Strip any non-JSON prefix (like log lines) to ensure valid JSON
  const firstBrace = output.indexOf('{');
  if (firstBrace > 0) output = output.slice(firstBrace);
  
  // Check if we have a complete JSON response by trying to parse it
  if (output.includes('"result"') && !hasResponded) {
    try {
      JSON.parse(output);
      // If parsing succeeds, we have complete JSON
      hasResponded = true;
      console.log(output);
      child.kill();
      process.exit(0);
    } catch (e) {
      // JSON incomplete, wait for more data
    }
  }
});

child.stderr.on('data', () => {});

setTimeout(() => {
  child.stdin.write('{\"jsonrpc\": \"2.0\", \"id\": 1, \"method\": \"tools/list\"}\\n');
  child.stdin.end();
}, 500);

setTimeout(() => {
  if (!hasResponded) {
    console.log('{\"result\":{\"tools\":[]}}');
    child.kill();
    process.exit(0);
  }
}, 15000);
" 2>/dev/null || echo '{"result":{"tools":[]}}');
echo "   Debug: Docker response length: ${#DOCKER_RESPONSE} characters"

DOCKER_TOOL_COUNT=$(count_tools "$DOCKER_RESPONSE")
echo "   Debug: Extracted Docker tool count: $DOCKER_TOOL_COUNT"

if [ "$DOCKER_TOOL_COUNT" = "71" ]; then
    echo "✅ Docker image verified: $DOCKER_TOOL_COUNT tools"
else
    echo "❌ ERROR: Docker image failed. Expected 71 tools, got: $DOCKER_TOOL_COUNT"
    echo "   Debug: Full Docker response:"
    echo "   $DOCKER_RESPONSE" | head -c 500
    if [ ${#DOCKER_RESPONSE} -gt 500 ]; then
        echo "   ... (truncated)"
    fi
    echo ""
    echo "   Debug: Docker image info:"
    docker images hubspot-mcp-complete --format "table {{.Repository}}\t{{.Tag}}\t{{.Size}}\t{{.CreatedAt}}"
    exit 1
fi

# Step 7: Show deployment options
echo ""
echo "🎉 Deployment successful!"
echo ""
echo "📊 Summary:"
echo "  - Node.js: $NODE_VERSION"
echo "  - npm: v$NPM_VERSION"
echo "  - Branch: $CURRENT_BRANCH"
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
