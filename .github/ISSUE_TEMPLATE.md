# 🐛 P1-BUG: Docker Compose Authentication Failure - Step 3 Documentation Issue

## **Priority Classification**

🐛 **P1-BUGS**: Functional issues affecting existing features  
**SLA**: 1-2 weeks resolution  
**Branch**: `bugfix/issue-XX-docker-compose-auth-fix`  
**Process**: Standard PR with full testing

## **Problem Description**

When users follow the README Step 3 instructions for Docker Compose configuration (Option 1 - Recommended), HubSpot API authentication fails, preventing all tools from working.

### **User Experience**

- User follows README Step 3 "Option 1: Docker Compose (Recommended)"
- Configures Claude Desktop with provided config
- Attempts to use HubSpot tools
- Gets authentication error: "El token de OAuth ha expirado, por lo que no puedo acceder a tu portal de HubSpot"

### **Root Cause Analysis**

The recommended Docker Compose configuration uses `docker exec` without properly passing environment variables:

```json
// PROBLEMATIC CONFIG (Current README Option 1)
{
  "mcpServers": {
    "hubspot": {
      "command": "docker",
      "args": ["exec", "-i", "hubspot-mcp-extended", "node", "build/index.js", "--stdio"]
    }
  }
}
```

**Technical Issue**: `docker exec` creates a NEW process inside the existing container that doesn't inherit environment variables from the original container startup.

## **Impact Assessment**

### **User Impact**

- ❌ Primary installation method fails
- ❌ Users following official documentation get broken setup
- ❌ No HubSpot API access (all 95 tools unusable)
- ❌ Confusing error messages about expired OAuth tokens

### **Documentation Impact**

- ❌ README Step 3 "Recommended" method doesn't work
- ❌ Mismatch between `claude_desktop_config.json.example` (working) and README (broken)
- ❌ Instructions claim "Environment variables are automatically loaded from .env" but this is misleading for `docker exec`

## **Evidence**

### **Working Configuration (Option 2)**

```json
{
  "mcpServers": {
    "hubspot": {
      "command": "docker",
      "args": [
        "run",
        "-i",
        "--rm",
        "--env-file",
        "/full/path/to/hubspot-mcp-extended/.env",
        "hubspot-mcp-extended",
        "node",
        "build/index.js",
        "--stdio"
      ]
    }
  }
}
```

### **Docker Compose Analysis**

- ✅ `docker-compose.yml` correctly sets `HUBSPOT_ACCESS_TOKEN=${HUBSPOT_ACCESS_TOKEN}`
- ✅ Container has environment variable available
- ❌ `docker exec` doesn't inherit this environment for new processes

## **Proposed Solution**

### **1. Fix Docker Compose Configuration (Primary Fix)**

Update `docker-compose.yml` to support environment inheritance for `docker exec`:

```yaml
services:
  hubspot-mcp:
    # ... existing config ...
    environment:
      - HUBSPOT_ACCESS_TOKEN=${HUBSPOT_ACCESS_TOKEN}
      - NODE_ENV=production
    # Add environment file directly to container
    env_file:
      - .env
```

### **2. Update README Documentation**

- Fix Option 1 configuration to properly pass environment variables
- Clarify environment variable handling
- Add troubleshooting section for authentication issues

### **3. Improve Configuration Examples**

- Update `claude_config_examples/` with working configurations
- Add environment validation commands
- Provide clear verification steps

### **4. Add Verification Steps**

- Document how to test authentication before configuring Claude Desktop
- Provide debugging commands for environment variable issues

## **Testing Requirements**

### **Before Fix**

- [ ] Reproduce issue with current README Option 1 configuration
- [ ] Verify authentication fails with `docker exec`
- [ ] Confirm Option 2 works as alternative

### **After Fix**

- [ ] Verify updated Option 1 configuration works
- [ ] Test environment variable inheritance in Docker Compose
- [ ] Validate all 95 tools function correctly
- [ ] Test both with and without `.env` file

### **Quality Gates**

- [ ] `npm run build` succeeds
- [ ] `npm run lint` passes
- [ ] `npm run format:check` passes
- [ ] Tool count verification: exactly 95 tools
- [ ] Authentication test with real HubSpot API

## **Version Impact**

**Proposed Version**: `v1.2.3` (PATCH - Bug fix, no new functionality)

## **Acceptance Criteria**

- [ ] Users following README Step 3 can successfully authenticate
- [ ] Docker Compose Option 1 works without modification
- [ ] Clear documentation of environment variable requirements
- [ ] Troubleshooting guide for common authentication issues
- [ ] All existing functionality remains intact

## **References**

- Current project version: v1.2.2
- Docker Compose file: `docker-compose.yml`
- README affected section: Step 3, Options 1-3
- Configuration examples: `claude_config_examples/`
