# 🚀 Quick Start Guide - New User Edition

**Goal**: Get HubSpot MCP Extended running in under 5 minutes without Docker!

> **About**: This is an independent MCP server implementation built directly from HubSpot's public OpenAPI specifications, providing 106 comprehensive tools for CRM automation (including invoices and line items).

## ✅ Prerequisites Check

**Before starting, ensure you have:**

- [ ] Node.js v20+ installed ([Download here](https://nodejs.org/))
- [ ] A HubSpot Developer Account
- [ ] Claude Desktop installed

## 📝 Step-by-Step Instructions

### Step 1: Get HubSpot API Token (2 minutes)

You can use either a **Private App** or a **Connected App** to get your access token:

#### Option A: Private App (Recommended for personal use)

1. Go to [HubSpot Developer Account](https://app.hubspot.com/)
2. Navigate to **Settings** → **Integrations** → **Private Apps**
3. Click **"Create a private app"**
4. Grant these scopes:
   - **CRM** → All permissions (contacts, companies, deals, etc.)
   - **Standard** → Read access
5. Click **"Create app"** and copy your **Access token** (format: `pat-na1-...`)

#### Option B: Connected App (If you already have one)

1. Go to [HubSpot Developer Account](https://app.hubspot.com/)
2. Navigate to **Settings** → **Integrations** → **Connected Apps**
3. Select your existing Connected App
4. Go to the **Auth** tab
5. Copy your **Access token** (format: `pat-na1-...`)

> **Note**: Both options generate an access token that works with this MCP server. The token format `pat-na1-...` does not expire automatically.

### Step 2: Clone and Setup (2 minutes)

```bash
# Clone the repository
git clone https://github.com/calypsoCodex/hubspot-mcp-extended.git
cd hubspot-mcp-extended

# Quick local deployment (no Docker required)
./deploy-local.sh
```

**What happens:**

- ✅ Creates `.env` file automatically
- ✅ Installs all dependencies
- ✅ Builds the project
- ✅ Validates all 106 tools work

### Step 3: Add Your Token (30 seconds)

Edit the `.env` file:

```bash
# Replace the placeholder with your actual token
HUBSPOT_ACCESS_TOKEN=your-actual-token-from-step-1
```

### Step 4: Test It Works (30 seconds)

```bash
# Test the server
echo '{"jsonrpc": "2.0", "id": 1, "method": "tools/list"}' | node build/index.js --stdio
```

**Expected result**: JSON response with 106 tools listed.

> **Important**: This command shows that 106 tools are **available** (contacts, companies, deals, tickets, quotes, invoices, line items, and more). To actually **use** them (get real data), you need a valid HubSpot API token in step 3.

### Step 5: Connect to Claude Desktop (1 minute)

Add this to your Claude Desktop config file:

**Location:**

- **macOS**: `~/Library/Application Support/Claude/claude_desktop_config.json`
- **Windows**: `%APPDATA%/Claude/claude_desktop_config.json`

**Config:**

```json
{
  "mcpServers": {
    "hubspot": {
      "command": "node",
      "args": ["/full/path/to/hubspot-mcp-extended/build/index.js", "--stdio"],
      "env": {
        "HUBSPOT_ACCESS_TOKEN": "your-token-here"
      }
    }
  }
}
```

**Replace `/full/path/to/hubspot-mcp-extended/` with your actual path.**

### Step 6: Restart Claude Desktop

Restart Claude Desktop and you should see **106 HubSpot tools** available!

## 🎯 Success Indicators

- ✅ `./deploy-local.sh` shows "LOCAL DEPLOYMENT SUCCESSFUL!"
- ✅ Test command returns JSON with 106 tools
- ✅ Claude Desktop shows HubSpot tools in the interface
- ✅ You can ask Claude: "List my HubSpot contacts" or "Show my invoices"

## ❓ Having Issues?

1. **Node.js not found**: Install from [nodejs.org](https://nodejs.org/)
2. **Permission denied**: Run `chmod +x deploy-local.sh`
3. **Build fails**: Check you have Node.js v20+: `node --version`
4. **0 tools found**: Check your `.env` file has the correct token
5. **Still stuck**: Try the detailed [README.md](README.md) or [create an issue](https://github.com/calypsoCodex/hubspot-mcp-extended/issues)

## 🚀 Next Steps

- **Production deployment**: Use `./deploy.sh` with Docker
- **Customize**: Explore [Configuration Guide](docs/)
- **Contribute**: See [CONTRIBUTING.md](CONTRIBUTING.md)

---

**Time to completion: ~5 minutes** ⏱️  
**Tools available: 106** 🛠️ (including invoices and line items)  
**Docker required: No** ❌  
**Happiness level: High** 😊
