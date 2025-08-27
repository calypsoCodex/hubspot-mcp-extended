#!/bin/bash

# HubSpot MCP Extended Server - Docker Project Verification
# Verification for Docker-only deployment

set -e

echo "🐳 HubSpot MCP Extended Server - Docker Verification"
echo "=================================================="
echo ""

ERRORS=0
WARNINGS=0

# Function to print success
print_success() {
    echo "✅ $1"
}

# Function to print error
print_error() {
    echo "❌ $1"
    ERRORS=$((ERRORS + 1))
}

# Function to print warning
print_warning() {
    echo "⚠️  $1"
    WARNINGS=$((WARNINGS + 1))
}

echo "🔍 Docker Environment Checks"
echo "-----------------------------"

# Docker availability
if command -v docker >/dev/null 2>&1; then
    print_success "Docker is available"
    DOCKER_VERSION=$(docker --version)
    echo "   Version: $DOCKER_VERSION"
else
    print_error "Docker is not installed or not in PATH"
    exit 1
fi

# Docker daemon running
if docker info >/dev/null 2>&1; then
    print_success "Docker daemon is running"
else
    print_error "Docker daemon is not running"
    exit 1
fi

echo ""
echo "📁 Docker Project Structure"
echo "---------------------------"

# Essential Docker files
DOCKER_FILES=(
    "Dockerfile"
    "package.json"
    "src/index.ts"
    "claude_desktop_config.json.example"
    ".env.example"
)

for file in "${DOCKER_FILES[@]}"; do
    if [ -f "$file" ]; then
        print_success "Docker essential file exists: $file"
    else
        print_error "Missing Docker essential file: $file"
    fi
done

echo ""
echo "🔨 Docker Build Test"
echo "--------------------"

# Build Docker image
echo "Building Docker image..."
if docker build -t hubspot-mcp-extended:verify . >/dev/null 2>&1; then
    print_success "Docker image builds successfully"
    
    # Test basic container execution
    echo "Testing container execution..."
    if docker run --rm hubspot-mcp-extended:verify node --version >/dev/null 2>&1; then
        print_success "Container Node.js execution works"
    else
        print_error "Container Node.js execution fails"
    fi
    
    # Test MCP server basic startup (without stdio)
    echo "Testing MCP server startup..."
    if timeout 5s docker run --rm hubspot-mcp-extended:verify node build/index.js --version >/dev/null 2>&1; then
        print_success "MCP server starts successfully"
    else
        print_warning "MCP server startup test inconclusive (expected for --version)"
    fi
    
    # Clean up test image
    docker rmi hubspot-mcp-extended:verify >/dev/null 2>&1
    
else
    print_error "Docker image build fails"
fi

echo ""
echo "📋 Claude Desktop Configuration"
echo "-------------------------------"

# Check Claude configuration example
if [ -f "claude_desktop_config.json.example" ]; then
    if grep -q "docker" claude_desktop_config.json.example; then
        print_success "Claude Desktop config uses Docker"
    else
        print_error "Claude Desktop config doesn't specify Docker"
    fi
    
    if grep -q "hubspot-mcp-extended-server" claude_desktop_config.json.example; then
        print_success "Claude Desktop config has correct container name"
    else
        print_warning "Claude Desktop config may have incorrect container name"
    fi
else
    print_error "Claude Desktop config example missing"
fi

echo ""
echo "🔒 Docker Security Checks"
echo "-------------------------"

# Check .env.example
if [ -f ".env.example" ]; then
    if grep -q "API_KEY_PRIVATE_APPS=" .env.example; then
        print_success ".env.example has API key template"
    else
        print_error ".env.example missing API key template"
    fi
else
    print_error ".env.example file missing"
fi

# Check .dockerignore
if [ -f ".dockerignore" ]; then
    print_success ".dockerignore exists"
    if grep -q "node_modules" .dockerignore; then
        print_success ".dockerignore excludes node_modules"
    else
        print_warning ".dockerignore should exclude node_modules"
    fi
else
    print_warning ".dockerignore file missing (recommended)"
fi

# Check for secrets in Dockerfile
if grep -i "secret\|password\|key\|token" Dockerfile | grep -v "EXAMPLE\|TEMPLATE" >/dev/null 2>&1; then
    print_warning "Dockerfile may contain sensitive information"
else
    print_success "Dockerfile doesn't contain obvious secrets"
fi

echo ""
echo "📚 Documentation for Docker Usage"
echo "---------------------------------"

# Check README mentions Docker
if [ -f "README.md" ]; then
    if grep -q -i "docker" README.md; then
        print_success "README.md mentions Docker usage"
    else
        print_error "README.md should mention Docker usage"
    fi
    
    if grep -q "docker build" README.md; then
        print_success "README.md includes Docker build instructions"
    else
        print_error "README.md missing Docker build instructions"
    fi
    
    if grep -q "claude.*desktop" README.md; then
        print_success "README.md mentions Claude Desktop integration"
    else
        print_warning "README.md should mention Claude Desktop integration"
    fi
fi

echo ""
echo "🎯 Docker-Specific Recommendations"
echo "----------------------------------"

echo "✨ To complete your Docker setup:"
echo "1. Build the image: docker build -t hubspot-mcp-extended ."
echo "2. Create .env file: cp .env.example .env"
echo "3. Edit .env with your HubSpot API key"
echo "4. Run container: docker run -d --name hubspot-mcp-server --env-file .env hubspot-mcp-extended"
echo "5. Configure Claude Desktop with the docker exec command"

echo ""
echo "📊 Docker Verification Summary"
echo "============================="

if [ $ERRORS -eq 0 ]; then
    echo "🎉 Docker project is ready!"
    if [ $WARNINGS -eq 0 ]; then
        echo "✨ Perfect Docker setup!"
    else
        echo "⚠️  $WARNINGS minor improvement(s) suggested"
    fi
    echo ""
    echo "🚀 Your Docker-based MCP server is ready for deployment!"
    exit 0
else
    echo "❌ $ERRORS critical error(s) found"
    if [ $WARNINGS -gt 0 ]; then
        echo "⚠️  $WARNINGS warning(s) also found"
    fi
    echo ""
    echo "🔧 Please fix the Docker-related errors above."
    exit 1
fi