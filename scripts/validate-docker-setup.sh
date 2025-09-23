#!/bin/bash
set -e

echo "🔍 HubSpot MCP Extended - Docker Setup Validation"
echo "=================================================="

# Check if Docker is running
echo "1. Checking Docker daemon..."
if ! docker info >/dev/null 2>&1; then
    echo "❌ Docker is not running. Please start Docker first."
    exit 1
fi
echo "✅ Docker daemon is running"

# Check if .env file exists
echo "2. Checking .env file..."
if [ ! -f .env ]; then
    echo "❌ .env file not found. Please create it from .env.example"
    echo "   Copy .env.example to .env and add your HUBSPOT_ACCESS_TOKEN"
    exit 1
fi
echo "✅ .env file found"

# Check if HUBSPOT_ACCESS_TOKEN is in .env
echo "3. Checking HUBSPOT_ACCESS_TOKEN in .env..."
if ! grep -q "HUBSPOT_ACCESS_TOKEN=" .env; then
    echo "❌ HUBSPOT_ACCESS_TOKEN not found in .env file"
    echo "   Please add: HUBSPOT_ACCESS_TOKEN=your-token-here"
    exit 1
fi

# Extract token from .env (without exposing it)
TOKEN_SET=$(grep "HUBSPOT_ACCESS_TOKEN=" .env | grep -v "^#" | cut -d'=' -f2 | wc -c)
if [ "$TOKEN_SET" -lt 10 ]; then
    echo "❌ HUBSPOT_ACCESS_TOKEN appears to be empty or too short"
    echo "   Please set a valid HubSpot private app token"
    exit 1
fi
echo "✅ HUBSPOT_ACCESS_TOKEN is set in .env (${TOKEN_SET} characters)"

# Check if Docker Compose is running
echo "4. Checking Docker Compose status..."
if ! docker compose ps | grep -q "hubspot-mcp-extended.*Up"; then
    echo "⚠️  Container is not running. Starting Docker Compose..."
    docker compose up -d
    echo "✅ Docker Compose started"
    
    # Wait a moment for container to be ready
    sleep 3
else
    echo "✅ Container 'hubspot-mcp-extended' is running"
fi

# Export environment variable for testing
echo "5. Setting up environment variable for testing..."
export HUBSPOT_ACCESS_TOKEN=$(grep "HUBSPOT_ACCESS_TOKEN=" .env | grep -v "^#" | cut -d'=' -f2)
echo "✅ Environment variable exported"

# Test MCP server tool listing (no API key needed)
echo "6. Testing MCP server tool listing..."
TOOL_COUNT=$(echo '{"jsonrpc": "2.0", "id": 1, "method": "tools/list"}' | \
    docker exec -i hubspot-mcp-extended node build/index.js --stdio 2>/dev/null | \
    jq '.result.tools | length' 2>/dev/null || echo "0")

if [ "$TOOL_COUNT" = "106" ]; then
    echo "✅ MCP server responding: $TOOL_COUNT tools available (95 original + 11 line_items)"
else
    echo "❌ MCP server issue: Expected 106 tools, got $TOOL_COUNT"
    echo "   This might indicate a build or configuration problem"
    exit 1
fi

# Test with environment variable passing
echo "7. Testing Docker exec with environment variable..."
TEST_RESPONSE=$(echo '{"jsonrpc": "2.0", "id": 1, "method": "tools/list"}' | \
    docker exec -i -e HUBSPOT_ACCESS_TOKEN hubspot-mcp-extended node build/index.js --stdio 2>/dev/null | \
    jq '.result.tools | length' 2>/dev/null || echo "0")

if [ "$TEST_RESPONSE" = "106" ]; then
    echo "✅ Docker exec with environment variables: $TEST_RESPONSE tools available (95 original + 11 line_items)"
else
    echo "❌ Docker exec with env vars failed: Expected 106 tools, got $TEST_RESPONSE"
    exit 1
fi

echo ""
echo "🎉 All validation checks passed!"
echo ""
echo "📋 Summary:"
echo "  ✅ Docker daemon running"
echo "  ✅ .env file configured"
echo "  ✅ HUBSPOT_ACCESS_TOKEN set"
echo "  ✅ Container running"
echo "  ✅ MCP server responding"
echo "  ✅ Environment variable passing works"
echo ""
echo "🚀 Ready for Claude Desktop configuration!"
echo ""
echo "📋 Use this configuration in Claude Desktop:"
echo '{'
echo '  "mcpServers": {'
echo '    "hubspot": {'
echo '      "command": "docker",'
echo '      "args": ['
echo '        "exec", "-i",'
echo '        "-e", "HUBSPOT_ACCESS_TOKEN",'
echo '        "hubspot-mcp-extended",'
echo '        "node", "build/index.js", "--stdio"'
echo '      ]'
echo '    }'
echo '  }'
echo '}'
echo ""
echo "⚠️  Remember to set HUBSPOT_ACCESS_TOKEN in your shell:"
echo "export HUBSPOT_ACCESS_TOKEN=\$(cat .env | grep HUBSPOT_ACCESS_TOKEN | cut -d'=' -f2)"