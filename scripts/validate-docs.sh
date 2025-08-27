#!/bin/bash

# HubSpot MCP Extended Server - Documentation Validation Script
# Validates all markdown files for common issues

set -e

echo "🔍 Validating documentation files..."

PROJECT_ROOT=$(pwd)
DOCS_DIR="docs"
ERRORS=0

# Check if docs directory exists
if [ ! -d "$DOCS_DIR" ]; then
    echo "❌ Error: docs/ directory not found"
    exit 1
fi

# Function to check if file exists
check_file_exists() {
    local file_path="$1"
    local reference_file="$2"
    
    # Convert relative path to absolute path
    if [[ "$file_path" == ../* ]]; then
        # Parent directory reference
        local abs_path="$(dirname "$reference_file")/$file_path"
    elif [[ "$file_path" == ./* ]]; then
        # Current directory reference
        local abs_path="$(dirname "$reference_file")/$file_path"
    else
        # Assume it's relative to docs directory
        local abs_path="$DOCS_DIR/$file_path"
    fi
    
    # Normalize the path
    abs_path=$(realpath -m "$abs_path" 2>/dev/null || echo "$abs_path")
    
    if [ ! -f "$abs_path" ]; then
        echo "❌ Broken link in $reference_file: $file_path -> $abs_path"
        ERRORS=$((ERRORS + 1))
    else
        echo "✅ Valid link: $file_path"
    fi
}

# Find all markdown files
echo "📁 Scanning markdown files..."
MARKDOWN_FILES=$(find . -name "*.md" -not -path "./node_modules/*" -not -path "./.git/*")

for file in $MARKDOWN_FILES; do
    echo ""
    echo "📄 Checking: $file"
    
    # Check for encoding issues
    if ! iconv -f utf-8 -t utf-8 "$file" >/dev/null 2>&1; then
        echo "❌ Encoding issue in: $file"
        ERRORS=$((ERRORS + 1))
    fi
    
    # Extract markdown links [text](path) but exclude external URLs
    LINKS=$(grep -oE '\[([^\]]+)\]\(([^)]+)\)' "$file" | grep -E '\]\([^http]' || true)
    
    if [ -n "$LINKS" ]; then
        echo "🔗 Found internal links:"
        while IFS= read -r link; do
            if [ -n "$link" ]; then
                # Extract just the path part
                path=$(echo "$link" | sed -E 's/.*\]\(([^)]+)\)/\1/')
                echo "   Checking: $path"
                check_file_exists "$path" "$file"
            fi
        done <<< "$LINKS"
    else
        echo "ℹ️  No internal links found"
    fi
    
    # Check for common markdown issues
    if grep -q "^#[^# ]" "$file"; then
        echo "⚠️  Headers without space after # in: $file"
    fi
    
    # Check for trailing whitespace
    if grep -q " $" "$file"; then
        echo "⚠️  Trailing whitespace found in: $file"
    fi
done

echo ""
echo "📊 Validation Summary:"
if [ $ERRORS -eq 0 ]; then
    echo "✅ All documentation files are valid!"
    echo "🎉 No broken links or encoding issues found"
else
    echo "❌ Found $ERRORS error(s) in documentation"
    echo "🔧 Please fix the issues listed above"
    exit 1
fi