#!/bin/bash

# HubSpot API Version Management Script
# This script ensures hubspot-specs directory is at the correct known-good commit
# Part of P0-CRITICAL fix for Issue #35 - API Dependency Risk Management

set -e  # Exit on any error

KNOWN_GOOD_COMMIT="aa2f6ee1ba"
HUBSPOT_REPO="https://github.com/HubSpot/HubSpot-public-api-spec-collection.git"
SPECS_DIR="hubspot-specs"

echo "🔒 HubSpot API Version Management"
echo "Known-good commit: $KNOWN_GOOD_COMMIT"
echo ""

# Check if directory exists
if [ ! -d "$SPECS_DIR" ]; then
    echo "📁 Directory $SPECS_DIR not found. Cloning..."
    git clone "$HUBSPOT_REPO" "$SPECS_DIR"
    cd "$SPECS_DIR"
    echo "✅ Repository cloned successfully"
else
    echo "📁 Directory $SPECS_DIR exists. Entering..."
    cd "$SPECS_DIR"
fi

# Check current commit
CURRENT_COMMIT=$(git rev-parse HEAD | cut -c1-10)
echo "Current commit: $CURRENT_COMMIT"

if [ "$CURRENT_COMMIT" != "$KNOWN_GOOD_COMMIT" ]; then
    echo "⚠️  Not on known-good commit. Switching..."
    
    # Fetch latest (in case commit doesn't exist locally)
    echo "📥 Fetching latest commits..."
    git fetch origin
    
    # Checkout known-good commit
    echo "🔄 Checking out known-good commit: $KNOWN_GOOD_COMMIT"
    git checkout "$KNOWN_GOOD_COMMIT"
    
    NEW_COMMIT=$(git rev-parse HEAD | cut -c1-10)
    
    if [ "$NEW_COMMIT" = "$KNOWN_GOOD_COMMIT" ]; then
        echo "✅ Successfully switched to known-good commit: $NEW_COMMIT"
    else
        echo "❌ ERROR: Failed to checkout known-good commit"
        echo "Expected: $KNOWN_GOOD_COMMIT"
        echo "Got: $NEW_COMMIT"
        exit 1
    fi
else
    echo "✅ Already on known-good commit: $CURRENT_COMMIT"
fi

echo ""
echo "🎯 hubspot-specs is now at the production-ready version"
echo "   This version is compatible with v1.2.0 (95 tools working)"
echo "   To update to a newer version, see ../HUBSPOT_API_VERSION.md"