#!/bin/bash

# HubSpot MCP Extended Runner Script

# Define project root relative to the script location
PROJECT_ROOT=$(cd "$(dirname "$0")/.." && pwd)
SERVICE_DIR="$PROJECT_ROOT/hubspot-mcp-extended"

# Check if .env file exists
if [ ! -f "$SERVICE_DIR/.env" ]; then
    echo "⚠️  No .env file found. Creating from template..."
    cp "$SERVICE_DIR/.env.example" "$SERVICE_DIR/.env"
    echo "📋 Please edit $SERVICE_DIR/.env and add your HubSpot API key."
    exit 1
fi

# Source environment variables
source "$SERVICE_DIR/.env"

# Navigate to the service directory
cd "$SERVICE_DIR"

# Check if built version exists
if [ ! -f "build/index.js" ]; then
    echo "⚠️  Build not found, running npm run build..."
    npm run build
fi

# Run the server
echo "🚀 Starting HubSpot MCP Extended server..."
node build/index.js --stdio
