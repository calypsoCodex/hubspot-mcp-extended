# Deployment Guide

This guide covers different deployment options for the HubSpot MCP Extended Server.

## Local Development

### Prerequisites

- Node.js ≥ 20.0.0
- npm or yarn
- HubSpot Private App with API access

### Setup

```bash
# Clone and setup
git clone <repository-url>
cd hubspot-mcp-optimizado
./scripts/setup.sh

# Configure environment
cp .env.example .env
# Edit .env with your HubSpot API credentials
```

### Development Server

```bash
# Start development server with hot reload
npm run dev

# Run in production mode
npm run build
npm start
```

## Docker Deployment

### Build Image

```bash
# Build the Docker image
docker build -t hubspot-mcp-extended .

# Verify the image
docker images | grep hubspot-mcp-extended
```

### Run Container

```bash
# Run with environment variables
docker run -d \
  --name hubspot-mcp-server \
  -e API_KEY_PRIVATE_APPS=your-hubspot-token \
  -p 3000:3000 \
  hubspot-mcp-extended

# Check container status
docker ps | grep hubspot-mcp-server

# View logs
docker logs hubspot-mcp-server
```

### Docker Compose

```yaml
# docker-compose.yml
version: '3.8'

services:
  hubspot-mcp:
    build: .
    container_name: hubspot-mcp-server
    environment:
      - API_KEY_PRIVATE_APPS=${HUBSPOT_API_KEY}
    ports:
      - '3000:3000'
    restart: unless-stopped
    healthcheck:
      test: ['CMD', 'node', 'build/index.js', '--version']
      interval: 30s
      timeout: 10s
      retries: 3
```

## Claude Desktop Integration

### Configuration File Location

- **macOS**: `~/Library/Application Support/Claude/claude_desktop_config.json`
- **Windows**: `%APPDATA%\Claude\claude_desktop_config.json`

### Local Integration

```json
{
  "mcpServers": {
    "hubspot-crm-extended": {
      "command": "node",
      "args": ["/path/to/hubspot-mcp-optimizado/build/index.js"],
      "env": {
        "API_KEY_PRIVATE_APPS": "your-hubspot-token"
      }
    }
  }
}
```

### Docker Integration

```json
{
  "mcpServers": {
    "hubspot-crm-extended": {
      "command": "docker",
      "args": [
        "exec",
        "-i",
        "-e",
        "API_KEY_PRIVATE_APPS=your-hubspot-token",
        "hubspot-mcp-server",
        "node",
        "build/index.js",
        "--stdio"
      ]
    }
  }
}
```

## Production Deployment

### Server Requirements

- **CPU**: 1+ cores
- **RAM**: 512MB minimum, 1GB recommended
- **Storage**: 1GB minimum
- **Network**: HTTPS endpoint (for webhooks)

### Environment Variables

```bash
# Required
API_KEY_PRIVATE_APPS=your-hubspot-private-app-token

# Optional
NODE_ENV=production
LOG_LEVEL=info
PORT=3000

# Security (if needed)
RATE_LIMIT_MAX=100
RATE_LIMIT_WINDOW=60000
```

### Process Management

#### PM2 (Recommended)

```bash
# Install PM2
npm install -g pm2

# Start application
pm2 start build/index.js --name "hubspot-mcp"

# Configure auto-restart
pm2 startup
pm2 save

# Monitor
pm2 status
pm2 logs hubspot-mcp
```

#### Systemd Service

```ini
# /etc/systemd/system/hubspot-mcp.service
[Unit]
Description=HubSpot MCP Extended Server
After=network.target

[Service]
Type=simple
User=nodejs
WorkingDirectory=/opt/hubspot-mcp
Environment=NODE_ENV=production
Environment=API_KEY_PRIVATE_APPS=your-token-here
ExecStart=/usr/bin/node build/index.js
Restart=always
RestartSec=10

[Install]
WantedBy=multi-user.target
```

### Reverse Proxy (Nginx)

```nginx
server {
    listen 80;
    server_name your-domain.com;

    location / {
        proxy_pass http://localhost:3000;
        proxy_http_version 1.1;
        proxy_set_header Upgrade $http_upgrade;
        proxy_set_header Connection 'upgrade';
        proxy_set_header Host $host;
        proxy_set_header X-Real-IP $remote_addr;
        proxy_set_header X-Forwarded-For $proxy_add_x_forwarded_for;
        proxy_set_header X-Forwarded-Proto $scheme;
        proxy_cache_bypass $http_upgrade;
    }
}
```

## Security Considerations

### API Key Management

- Use environment variables, never hardcode keys
- Rotate API keys regularly
- Use least-privilege principle for scopes
- Monitor API usage and set up alerts

### Network Security

- Use HTTPS in production
- Implement rate limiting
- Set up proper firewall rules
- Monitor access logs

### Container Security

```dockerfile
# Use non-root user
RUN addgroup -g 1001 -S nodejs
RUN adduser -S nodejs -u 1001
USER nodejs

# Security headers and best practices
EXPOSE 3000
HEALTHCHECK --interval=30s --timeout=3s --start-period=5s --retries=3 \
  CMD node build/index.js --version || exit 1
```

## Monitoring & Logging

### Health Checks

```bash
# Application health
curl http://localhost:3000/health

# Docker health
docker health inspect hubspot-mcp-server
```

### Logging Setup

```javascript
// Configure structured logging
const winston = require('winston');
const logger = winston.createLogger({
  level: process.env.LOG_LEVEL || 'info',
  format: winston.format.json(),
  transports: [
    new winston.transports.File({ filename: 'error.log', level: 'error' }),
    new winston.transports.File({ filename: 'combined.log' }),
  ],
});
```

## Troubleshooting

### Common Issues

1. **API Key Invalid**

   ```bash
   # Verify API key format and scopes
   curl -H "Authorization: Bearer YOUR_TOKEN" \
        https://api.hubapi.com/oauth/v1/access-tokens/YOUR_TOKEN
   ```

2. **Port Already in Use**

   ```bash
   # Find process using port
   lsof -i :3000
   # Kill process if needed
   kill -9 PID
   ```

3. **Docker Issues**
   ```bash
   # Check container logs
   docker logs hubspot-mcp-server
   # Restart container
   docker restart hubspot-mcp-server
   ```

### Performance Tuning

- Adjust Node.js heap size for large datasets
- Configure connection pooling
- Implement caching strategies
- Monitor memory usage and CPU utilization
