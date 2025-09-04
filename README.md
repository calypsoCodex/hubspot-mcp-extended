[![CI/CD Pipeline](https://github.com/calypsoCodex/hubspot-mcp-extended/actions/workflows/ci.yml/badge.svg)](https://github.com/calypsoCodex/hubspot-mcp-extended/actions/workflows/ci.yml) [![CodeQL](https://github.com/calypsoCodex/hubspot-mcp-extended/actions/workflows/codeql.yml/badge.svg)](https://github.com/calypsoCodex/hubspot-mcp-extended/actions/workflows/codeql.yml) [![Codecov](https://codecov.io/gh/calypsoCodex/hubspot-mcp-extended/branch/main/graph/badge.svg)](https://codecov.io/gh/calypsoCodex/hubspot-mcp-extended)

> **Note**: Coverage reporting will be available after setting up Codecov token and app integration.

# HubSpot MCP Extended

A secure, production-ready Model Context Protocol (MCP) server with 71 comprehensive HubSpot tools - Professional alternative to the basic HubSpot MCP with complete CRM functionality for AI assistants like Claude Desktop.

## 🚀 Features

- **71 HubSpot Tools** - Complete CRM functionality including contacts, companies, deals, tickets, and more
- **Docker Support** - Containerized deployment for consistent environments
- **Security First** - Environment variable-based configuration, no hardcoded secrets
- **Production Ready** - Comprehensive error handling, logging, and testing
- **TypeScript** - Fully typed for reliability and developer experience

## 📋 Prerequisites

- Docker and Docker Compose
- HubSpot Private App with appropriate scopes
- Claude Desktop or compatible MCP client

## 🔧 Quick Start

### 1. Clone Repository

```bash
git clone https://github.com/calypsoCodex/hubspot-mcp-extended.git
cd hubspot-mcp-extended
```

### 2. Configure Environment

```bash
# Copy environment template
cp .env.example .env

# Edit .env and add your HubSpot API token
# HUBSPOT_ACCESS_TOKEN=your-hubspot-private-app-token

# Alternative 1: You can use the HubSpot CLI to authenticate and get an API token
# for the HubSpot portal you want to access:
# hs account auth
# This will open your browser and guide you through the authentication process
```

### 3. Deploy

```bash
# Build and start the server
./deploy.sh
docker compose up -d
```

### 4. Connect to Claude Desktop

To integrate this MCP server with Claude Desktop, you need to add the configuration to your Claude Desktop MCP settings file.

Location of the settings file:

- macOS: ~/Library/Application Support/Claude/claude_desktop_config.json
- Windows: %APPDATA%/Claude/claude_desktop_config.json
- Add this configuration to your Claude Desktop MCP settings:

```json
{
  "mcpServers": {
    "hubspot": {
      "command": "docker",
      "args": [
        "run",
        "-i",
        "--rm",
        "--env",
        "HUBSPOT_ACCESS_TOKEN=${HUBSPOT_ACCESS_TOKEN}",
        "hubspot-mcp-extended",
        "node",
        "build/index.js",
        "--stdio"
      ]
    }
  }
}
```

##### Important notes:

- Make sure Docker is running before starting Claude Desktop
- The ${HUBSPOT_ACCESS_TOKEN} environment variable should be available in your system
- Restart Claude Desktop after adding this configuration
- You can verify the connection by asking Claude to list your HubSpot contacts or companies

## 🔐 Security

- All sensitive data is stored in .env file (git-ignored)
- No hardcoded API keys or secrets
- Secure environment variable loading
- Production-grade Docker configuration

## 🧪 Testing

```bash
# Run unit tests
npm test

# Run integration tests
npm run test:integration

# Test Docker deployment
./scripts/verify-docker-project.sh
```

## 📚 Documentation

- [API Coverage](docs/API_COVERAGE.md) - Complete list of supported HubSpot APIs
- [Security Guide](docs/SECURITY.md) - Security configuration and best practices
- [Technical Guide](docs/TECHNICAL_GUIDE.md) - Architecture and technical details
- [Build Guide](BUILD_SUCCESS_GUIDE.md) - Detailed build and deployment information

## 🛠 Available Tools

This server provides 71 HubSpot tools across multiple categories:

- Contacts - Create, read, update, delete contact records
- Companies - Manage company information and associations
- Deals - Track sales pipeline and deal progression
- Tickets - Handle customer service requests
- Products - Manage product catalog
- Quotes - Generate and manage sales quotes
- And much more...

See [Tool Manifest](docs/TOOL_MANIFEST.md) for the complete list.

## 🤝 Contributing

1. Fork the repository
2. Create your feature branch (git checkout -b feature/amazing-feature)
3. Commit your changes (git commit -m 'Add amazing feature')
4. Push to the branch (git push origin feature/amazing-feature)
5. Open a Pull Request

## 📄 License

This project is licensed under the MIT License - see the [LICENSE](LICENSE) file for details.

## 🆘 Support

- Create an [Issue](https://github.com/your-username/hubspot-mcp-extended/issues) for bug reports
- Submit a [Feature Request](https://github.com/your-username/hubspot-mcp-extended/issues) for enhancements
- Check [Documentation](docs) for detailed guides

Built with ❤️ for the AI and automation community
 
