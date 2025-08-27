#!/bin/bash

# HubSpot MCP Extended Server - Project Verification Script
# Comprehensive verification that all systems are working correctly

set -e

echo "🔍 HubSpot MCP Extended Server - Project Verification"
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

# Function to run command and check result
check_command() {
    local cmd="$1"
    local description="$2"
    
    if eval "$cmd" >/dev/null 2>&1; then
        print_success "$description"
        return 0
    else
        print_error "$description"
        return 1
    fi
}

echo "🔧 Development Environment Checks"
echo "----------------------------------"

# Node.js version
NODE_VERSION=$(node --version | cut -d'v' -f2)
MAJOR_VERSION=$(echo $NODE_VERSION | cut -d. -f1)
if [ $MAJOR_VERSION -ge 20 ]; then
    print_success "Node.js version: $NODE_VERSION (>= 20.0.0)"
else
    print_error "Node.js version: $NODE_VERSION (< 20.0.0)"
fi

# NPM and dependencies
check_command "npm list --depth=0" "NPM dependencies are installed"
check_command "npm run lint" "ESLint passes with no errors"
check_command "npm run typecheck" "TypeScript type checking passes"
check_command "npm test" "Jest tests pass"
check_command "npm run build" "TypeScript build succeeds"

echo ""
echo "📁 Project Structure Checks"
echo "---------------------------"

# Essential files
ESSENTIAL_FILES=(
    "package.json"
    "tsconfig.json"
    "eslint.config.js"
    "jest.config.cjs"
    "Dockerfile"
    "README.md"
    "LICENSE"
    ".env.example"
)

for file in "${ESSENTIAL_FILES[@]}"; do
    if [ -f "$file" ]; then
        print_success "Essential file exists: $file"
    else
        print_error "Missing essential file: $file"
    fi
done

# Directory structure
ESSENTIAL_DIRS=(
    "src"
    "docs"
    "scripts"
    "tests"
    ".github/workflows"
    ".github/ISSUE_TEMPLATE"
    "build"
)

for dir in "${ESSENTIAL_DIRS[@]}"; do
    if [ -d "$dir" ]; then
        print_success "Essential directory exists: $dir"
    else
        print_error "Missing essential directory: $dir"
    fi
done

echo ""
echo "📚 Documentation Checks"
echo "-----------------------"

# Run documentation validation
if [ -x "./scripts/validate-docs.sh" ]; then
    if ./scripts/validate-docs.sh >/dev/null 2>&1; then
        print_success "Documentation validation passes"
    else
        print_error "Documentation validation fails"
    fi
else
    print_warning "Documentation validation script not found or not executable"
fi

# Check for encoding issues
if grep -r "â\|ã\|Ã" docs/ >/dev/null 2>&1; then
    print_error "Encoding issues found in documentation"
else
    print_success "No encoding issues in documentation"
fi

echo ""
echo "🐙 Git Repository Checks"
echo "------------------------"

# Git status
if [ -z "$(git status --porcelain)" ]; then
    print_success "Git working directory is clean"
else
    print_warning "Git working directory has uncommitted changes"
fi

# Branches
if git show-ref --verify --quiet refs/heads/main; then
    print_success "Main branch exists"
else
    print_error "Main branch missing"
fi

if git show-ref --verify --quiet refs/heads/develop; then
    print_success "Develop branch exists"
else
    print_error "Develop branch missing"
fi

echo ""
echo "🔒 Security and Configuration Checks"
echo "------------------------------------"

# Check for sensitive data
if grep -r "pat-eu1-" . --exclude-dir=node_modules --exclude-dir=.git >/dev/null 2>&1; then
    SENSITIVE_FILES=$(grep -r "pat-eu1-" . --exclude-dir=node_modules --exclude-dir=.git | grep -v ".example" | wc -l)
    if [ $SENSITIVE_FILES -gt 0 ]; then
        print_warning "Potential sensitive data found (check if in example files only)"
    else
        print_success "No sensitive data in committed files"
    fi
else
    print_success "No sensitive data patterns found"
fi

# Gitignore check
if [ -f ".gitignore" ]; then
    if grep -q ".env" .gitignore && grep -q "node_modules" .gitignore; then
        print_success ".gitignore properly configured"
    else
        print_warning ".gitignore may be missing important entries"
    fi
else
    print_error ".gitignore file missing"
fi

echo ""
echo "🐳 Docker Checks (Optional)"
echo "--------------------------"

if command -v docker >/dev/null 2>&1; then
    if docker build -q -t hubspot-mcp-verify . >/dev/null 2>&1; then
        print_success "Docker image builds successfully"
        # Cleanup
        docker rmi hubspot-mcp-verify >/dev/null 2>&1 || true
    else
        print_error "Docker build fails"
    fi
else
    print_warning "Docker not available (optional)"
fi

echo ""
echo "📊 Verification Summary"
echo "======================"

if [ $ERRORS -eq 0 ]; then
    echo "🎉 All critical checks passed!"
    if [ $WARNINGS -eq 0 ]; then
        echo "✨ Perfect! No warnings either."
    else
        echo "⚠️  $WARNINGS warning(s) found (non-critical)"
    fi
    echo ""
    echo "🚀 Your project is production-ready!"
    exit 0
else
    echo "❌ $ERRORS critical error(s) found"
    if [ $WARNINGS -gt 0 ]; then
        echo "⚠️  $WARNINGS warning(s) also found"
    fi
    echo ""
    echo "🔧 Please fix the errors above before proceeding."
    exit 1
fi