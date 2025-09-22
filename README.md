![CI/CD](https://github.com/calypsoCodex/hubspot-mcp-extended/actions/workflows/ci.yml/badge.svg) ![CodeQL](https://github.com/calypsoCodex/hubspot-mcp-extended/actions/workflows/codeql.yml/badge.svg) ![codecov](https://codecov.io/gh/calypsoCodex/hubspot-mcp-extended/branch/main/graph/badge.svg)

> **Note**: Coverage reporting will be available after setting up Codecov token and app integration.

# HubSpot MCP Extended

A secure, production-ready Model Context Protocol (MCP) server with 95 comprehensive HubSpot tools - Professional alternative to the basic HubSpot MCP with complete CRM functionality for AI assistants like Claude Desktop.

## 🆕 Recent Improvements

- ✅ **Fixed macOS Compatibility**: Deployment script now works natively on macOS without requiring GNU coreutils
- ✅ **Complete Tool Implementation**: All 95 HubSpot tools are now fully implemented and verified
- ✅ **Docker Compose Integration**: Optimized for persistent container with `docker exec` access
- ✅ **Enhanced Deployment Verification**: Automatic validation of tool count and JSON response integrity
- ✅ **Improved Error Handling**: Graceful handling of missing environment variables during deployment
- ✅ **Cross-Platform Support**: Works on macOS, Linux, and Windows with consistent behavior

## 🚀 Features

- **95 HubSpot Tools** - Complete CRM functionality including contacts, companies, deals, tickets, and more
- **Docker Support** - Containerized deployment for consistent environments
- **Security First** - Environment variable-based configuration, no hardcoded secrets
- **Production Ready** - Comprehensive error handling, logging, and testing
- **TypeScript** - Fully typed for reliability and developer experience

## 📋 Prerequisites

### Essential (Required)

- **Node.js** (v20 or higher)
- **npm** (for dependency management)
- **HubSpot Private App** with appropriate scopes
- **Claude Desktop** or compatible MCP client

### Optional (For Full Deployment)

- **Docker and Docker Compose** (only needed for `./deploy.sh`)
- **macOS/Linux/Windows** (deployment script optimized for macOS)

💡 **First time?** You can skip Docker and use `./deploy-local.sh` for quick testing!

## 🔧 Quick Start

### 1. Clone Repository

bash git clone https://github.com/calypsoCodex/hubspot-mcp-extended.git
cd hubspot-mcp-extended

### 2. Configure Environment

bash

Copy environment template

cp .env.example .env

Edit .env and add your HubSpot API token

Make sure the variable name is exactly: HUBSPOT_ACCESS_TOKEN
vim .env # or use your preferred editor

**⚠️ Critical**: Your `.env` file must contain:
HUBSPOT_ACCESS_TOKEN=your-hubspot-private-app-token

**NOT** `API_KEY_PRIVATE_APPS` or any other variable name.

**Get your HubSpot token:**

1. Go to HubSpot Developer Account → Private Apps
2. Create a new private app with required scopes (Contacts, Companies, Deals, etc.)
3. Copy the access token
4. Paste it in your .env file

### ⚠️ Important: Tool Listing vs Tool Execution

**This server has two modes of operation:**

#### 🔍 **Tool Listing Mode** (No API Key Required)

- **Purpose**: Validate deployment and show available tools
- **Works without**: HubSpot API token
- **Command**: `echo '{"jsonrpc": "2.0", "id": 1, "method": "tools/list"}' | node build/index.js --stdio`
- **Result**: Shows all 95 available tools ✅
- **Use case**: Deployment verification, Claude Desktop tool discovery

#### 🚀 **Tool Execution Mode** (API Key Required)

- **Purpose**: Make real calls to HubSpot API
- **Requires**: Valid `HUBSPOT_ACCESS_TOKEN` in `.env` file
- **Example**: Calling `get_v3_obj` to fetch contacts
- **Result**: Real data from your HubSpot account ✅
- **Use case**: Actual AI assistant functionality

**Why this design?** This allows you to verify the deployment works (95 tools listed) before configuring your API credentials, improving the setup experience.

#### 🔧 **Quick Validation Commands**

```bash
# 1. Verify deployment (no API key needed)
echo '{"jsonrpc": "2.0", "id": 1, "method": "tools/list"}' | node build/index.js --stdio | jq '.result.tools | length'
# Expected output: 95

# 2. Test tool execution (requires API key in .env)
echo '{"jsonrpc": "2.0", "id": 2, "method": "tools/call", "params": {"name": "get_v3_obj", "arguments": {"objectType": "contacts", "limit": "1"}}}' | node build/index.js --stdio
# Expected: Contact data or authentication error
```

### 3. Deploy

#### Option A: Quick Local Testing (No Docker Required) 🆕

Perfect for first-time users or quick validation:

```bash
# Quick local deployment and testing
./deploy-local.sh
```

**What it does:**

- ✅ Validates Node.js setup
- ✅ Installs dependencies
- ✅ Builds the project
- ✅ Verifies all 95 tools are **available** (tool listing)
- ✅ Provides next steps for Claude Desktop integration

**Benefits:**

- 🚀 No Docker required
- ⚡ Quick setup (2-3 minutes)
- 🔍 Perfect for testing before full deployment

> **Important**: This validates that 95 tools are **listed** correctly. To actually **use** the tools (make real API calls), you must configure your HubSpot API token in the `.env` file as described in the next steps.

#### Option B: Full Docker Deployment

For production use with containerization:

```bash
# Build and verify the MCP server (includes 95 tools verification)
./deploy.sh

# If deployment completes successfully, start with Docker Compose
docker compose up -d
```

**macOS Users**: The deployment script has been optimized for macOS compatibility and will work without requiring additional tools like timeout.

**Deployment Verification**: The script automatically:

- ✅ Builds the TypeScript code
- ✅ Verifies exactly 95 tools are available
- ✅ Tests the MCP server locally
- ✅ Builds the Docker image
- ✅ Tests the Docker container

**After successful deployment:**
bash

Verify the container is running (should show "Up" status)

docker compose ps

Check logs (should show "95 tools")

docker compose logs

Test the MCP server through Docker exec
echo '{"jsonrpc": "2.0", "id": 1, "method": "tools/list"}' | docker exec -i hubspot-mcp-extended node build/index.js --stdio

**Important**: The container is configured with `command: ["sleep", "infinity"]` to stay running for docker exec access.

**Expected Status**: Container should show "Up" (not "Restarting"). If restarting, check your .env file.

### 4. Connect to Claude Desktop

To integrate this MCP server with Claude Desktop, you need to add the configuration to your Claude Desktop MCP settings file.

**Location of the settings file:**

- **macOS**: `~/Library/Application Support/Claude/claude_desktop_config.json`
- **Windows**: `%APPDATA%/Claude/claude_desktop_config.json`

Add this configuration to your Claude Desktop MCP settings:

#### Option 1: Docker Compose (Recommended)

This method uses the running Docker container with proper environment variable handling:

```json
{
  "mcpServers": {
    "hubspot": {
      "command": "docker",
      "args": [
        "exec",
        "-i",
        "-e",
        "HUBSPOT_ACCESS_TOKEN",
        "hubspot-mcp-extended",
        "node",
        "build/index.js",
        "--stdio"
      ]
    }
  }
}
```

**Advantages:**

- ✅ No need for local file paths
- ✅ Uses the persistent container from `docker compose up -d`
- ✅ Environment variables properly inherited with `-e` flag
- ✅ Faster startup (container already running)

**Prerequisites:**

1. ✅ Make sure the Docker container is running: `docker compose ps`
2. ✅ Container should show status "Up" (not "Restarting")
3. ✅ Environment variable `HUBSPOT_ACCESS_TOKEN` must be set in your shell
4. ✅ Use exactly `hubspot-mcp-extended` as the container name

#### Option 2: Docker Run (Alternative)

If you prefer to run without Docker Compose:
json { "mcpServers": { "hubspot": { "command": "docker", "args": [ "run", "-i", "--rm", "--env-file", "/full/path/to/hubspot-mcp-extended/.env", "hubspot-mcp-extended", "node", "build/index.js", "--stdio" ] } }
}

**Replace `/full/path/to/hubspot-mcp-extended/` with your actual project directory.**

#### Option 3: Direct Node.js (Development)

For development or if you prefer not to use Docker:
json { "mcpServers": { "hubspot": { "command": "node", "args": ["/full/path/to/hubspot-mcp-extended/build/index.js", "--stdio"], "env": { "HUBSPOT_ACCESS_TOKEN": "your-hubspot-private-app-token" } } }
}

### Important Setup Notes:

**For Docker Compose (Option 1 - Recommended):**

1. ✅ Make sure the Docker container is running: `docker compose ps`
2. ✅ Container should show status "Up" (not "Restarting")
3. ✅ Environment variables must be available in your shell: `echo $HUBSPOT_ACCESS_TOKEN`
4. ✅ If the environment variable is not set, run: `export HUBSPOT_ACCESS_TOKEN=$(cat .env | grep HUBSPOT_ACCESS_TOKEN | cut -d'=' -f2)`
5. ✅ Use exactly `hubspot-mcp-extended` as the container name

**🔍 Troubleshooting Authentication Issues:**

If you get "OAuth token expired" errors, verify your environment:

```bash
# Check if container is running
docker compose ps

# Verify environment variable in your shell
echo $HUBSPOT_ACCESS_TOKEN

# Test the MCP server directly
echo '{"jsonrpc": "2.0", "id": 1, "method": "tools/list"}' | docker exec -i -e HUBSPOT_ACCESS_TOKEN hubspot-mcp-extended node build/index.js --stdio

# If tools/list shows 95 tools but authentication still fails, check your HubSpot token:
# 1. Go to HubSpot Developer Account → Private Apps
# 2. Regenerate your access token
# 3. Update your .env file
# 4. Restart Docker Compose: docker compose down && docker compose up -d

# Use the automated validation script for comprehensive troubleshooting:
./scripts/validate-docker-setup.sh
```

**For all configurations:**

- **Docker Required**: Make sure Docker is running before starting Claude Desktop (Options 1 & 2)
- **Restart Claude**: Restart Claude Desktop after adding this configuration
- **Verification**: You can verify the connection by asking Claude to list your HubSpot contacts or companies
- **Tool Count**: This server provides exactly 95 tools - if you see fewer tools, check your deployment logs

## 🔐 Security

- All sensitive data is stored in .env file (git-ignored)
- No hardcoded API keys or secrets
- Secure environment variable loading
- Production-grade Docker configuration

## 🧪 Testing

bash

Run unit tests

npm test

Run integration tests

npm run test:integration

Test tool listing (works without API key - shows 95 tools)
echo '{"jsonrpc": "2.0", "id": 1, "method": "tools/list"}' | node build/index.js --stdio

# Test actual tool execution (requires valid API key in .env)

echo '{"jsonrpc": "2.0", "id": 2, "method": "tools/call", "params": {"name": "get_v3_obj", "arguments": {"objectType": "contacts", "limit": "5"}}}' | node build/index.js --stdio

Test Docker deployment
./scripts/verify-docker-project.sh

# Automated Docker setup validation (NEW!)

./scripts/validate-docker-setup.sh

## 🔧 Troubleshooting

### Common Issues

#### First-time setup failing?

🆕 **Try the local deployment first:**

```bash
./deploy-local.sh
```

This skips Docker and helps identify basic setup issues.

#### "Expected 95 tools, got: 0"

- **Cause**: Build failure or corrupted src/index.ts file
- **Solution**:

  ```bash
  # Check file integrity
  wc -l src/index.ts  # Should show >2000 lines

  # If corrupted, regenerate
  npm run regenerate:all
  npm run build
  ```

- **Note**: Tool listing (showing 95 tools) should work WITHOUT an API key. If it doesn't, this indicates a build issue, not authentication.

#### "Tool shows but returns authentication error"

- **Cause**: Confusion between tool listing (works without API key) vs tool execution (requires API key)
- **Solution**:
  - ✅ **Tool listing works**: You can see 95 tools without API key
  - ❌ **Tool execution fails**: You need valid HUBSPOT_ACCESS_TOKEN in .env
  - **Fix**: Copy your HubSpot Private App token to .env file

#### "HUBSPOT_ACCESS_TOKEN variable is not set"

- **Cause**: .env file uses a different variable name (e.g., API_KEY_PRIVATE_APPS)
- **Solution**: Ensure .env contains `HUBSPOT_ACCESS_TOKEN=your-token` exactly

#### "timeout: command not found" (macOS)

- **Status**: ✅ FIXED - Deployment script now works natively on macOS
- **Previous Issue**: Original deployment script required GNU coreutils
- **Current Solution**: Uses Node.js-based timeout handling for cross-platform compatibility

#### "Cannot connect to the Docker daemon"

- **Cause**: Docker Desktop is not running
- **Solution**: Start Docker Desktop before running ./deploy.sh
- **Alternative**: Use direct Node.js configuration (see above)

#### Container shows "Restarting" status

- **Cause**: Missing or invalid HUBSPOT_ACCESS_TOKEN in .env file
- **Solution**: Verify .env contains `HUBSPOT_ACCESS_TOKEN=your-actual-token`
- **Fix**: Run `docker compose down && docker compose up -d` after fixing .env
- **Expected**: Container should show "Up" status for docker exec to work

#### "Tool count mismatch"

- **Expected**: Exactly 95 tools should be available
- **Debug**: Check deployment logs for JSON parsing errors
- **Verify Local**: Run `npm run build && node build/index.js --stdio` manually
- **Verify Docker**: Run `echo '{"jsonrpc": "2.0", "id": 1, "method": "tools/list"}' | docker exec -i hubspot-mcp-extended node build/index.js --stdio`

### Development Mode

bash

Install dependencies

npm install

Build TypeScript

npm run build

Run in development mode with auto-reload

npm run dev

Verify tool count
node -e "const tools = require('./build/index.js'); console.log('Tools:', tools.hubspotTools?.length || 'Not available');"

## 📚 Documentation

- [Quick Start Guide](QUICK_START_GUIDE.md) - 5-minute setup for new users 🆕
- [API Coverage](docs/API_COVERAGE.md) - Complete list of supported HubSpot APIs
- [Security Guide](docs/SECURITY.md) - Security configuration and best practices
- [Technical Guide](docs/TECHNICAL_GUIDE.md) - Architecture and technical details
- [Build Guide](BUILD_SUCCESS_GUIDE.md) - Detailed build and deployment information

## 🛠 Available Tools

This server provides exactly 95 HubSpot tools across multiple CRM categories:

### Core CRM Objects

- **Contacts** - Create, read, update, delete contact records
- **Companies** - Manage company information and associations
- **Deals** - Track sales pipeline and deal progression
- **Tickets** - Handle customer service requests
- **Quotes** - Generate and manage sales quotes
- **Invoices** - Create and manage invoice records

### Advanced Features

- **Associations** - Manage relationships between objects (v3 & v4 APIs)
- **Properties** - Define and manage custom properties
- **Schemas** - Work with custom object schemas
- **Search & Filtering** - Advanced search capabilities with up to 10,000 results
- **Batch Operations** - Process up to 100 records at once

See [Tool Manifest](docs/TOOL_MANIFEST_FINAL.md) for the complete list of all 95 tools.

## 🔄 Tool Regeneration

This server's tools are automatically generated from HubSpot's official OpenAPI specifications. To regenerate tools when HubSpot updates their APIs:

### Quick Regeneration

bash
npm run regenerate:all

### Manual Step-by-Step

bash

1. Ensure HubSpot specs are at known-good version (CRITICAL)

./scripts/ensure-hubspot-version.sh

2. Generate tools

npm run regenerate:specs npm run regenerate:tools

3. Test and verify

npm run test:tools ./deploy.sh --allow-non-main

4. Update documentation
   npm run regenerate:manifest

### Current Status

- **Tools**: 95 (regenerated 2024-09-17)
- **Source**: HubSpot official OpenAPI specs
- **Compatibility**: Claude Desktop (names < 64 chars)

## 🤝 Contributing

1. Fork the repository
2. Create your feature branch (`git checkout -b feature/amazing-feature`)
3. Commit your changes (`git commit -m 'Add amazing feature'`)
4. Push to the branch (`git push origin feature/amazing-feature`)
5. Open a Pull Request

## 📄 License

This project is licensed under the MIT License - see the [LICENSE](LICENSE) file for details.

## 🆘 Support

- Create an [Issue](https://github.com/calypsoCodex/hubspot-mcp-extended/issues) for bug reports
- Submit a [Feature Request](https://github.com/calypsoCodex/hubspot-mcp-extended/issues) for enhancements
- Check [Documentation](docs) for detailed guides

Built with ❤️ for the AI and automation community
