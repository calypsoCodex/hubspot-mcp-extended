# HubSpot Authentication Guide

This document explains how to obtain the required access token for the HubSpot MCP Extended server.

## Overview

The HubSpot MCP Extended server requires a **HubSpot Access Token** to authenticate API requests. You can obtain this token from either:

1. **Private App** (recommended for personal use)
2. **Connected App** (if you already have one configured)

Both methods generate an access token in the format: `pat-na1-xxxxxxxx-xxxx-xxxx-xxxx-xxxxxxxxxxxx`

## Option A: Private App (Recommended)

### When to Use

- You're setting up the MCP server for personal use
- You want a simple, non-expiring token
- You don't need OAuth workflows

### Setup Steps

1. **Navigate to Private Apps**
   - Go to [HubSpot Account](https://app.hubspot.com/)
   - Click **Settings** (gear icon) → **Integrations** → **Private Apps**

2. **Create a New Private App**
   - Click **"Create a private app"**
   - Give it a name (e.g., "Claude Desktop MCP")
   - Add a description (optional)

3. **Configure Scopes**

   Grant the following scopes based on your needs:

   **Essential CRM Scopes:**
   - `crm.objects.contacts.read` - Read contacts
   - `crm.objects.contacts.write` - Create/update contacts
   - `crm.objects.companies.read` - Read companies
   - `crm.objects.companies.write` - Create/update companies
   - `crm.objects.deals.read` - Read deals
   - `crm.objects.deals.write` - Create/update deals
   - `crm.objects.owners.read` - Read owners

   **Additional Scopes (Optional):**
   - `crm.schemas.contacts.read` - Contact schema
   - `crm.schemas.companies.read` - Company schema
   - `crm.schemas.deals.read` - Deal schema
   - `crm.objects.quotes.read` - Read quotes
   - `crm.objects.quotes.write` - Create/update quotes
   - `crm.objects.line_items.read` - Read line items
   - `crm.objects.line_items.write` - Create/update line items
   - `content` - Content access (if needed)

4. **Create and Copy Token**
   - Click **"Create app"**
   - Copy the **Access token** shown
   - ⚠️ **Important**: Save this token securely - you won't be able to see it again

5. **Add to .env File**
   ```bash
   HUBSPOT_ACCESS_TOKEN=pat-na1-xxxxxxxx-xxxx-xxxx-xxxx-xxxxxxxxxxxx
   ```

### Token Characteristics

- **Format**: `pat-na1-...` or `pat-eu1-...`
- **Expiration**: Does not expire automatically
- **Regeneration**: Can be regenerated from Private Apps settings
- **Revocation**: Can be revoked anytime from Private Apps settings

---

## Option B: Connected App

### When to Use

- You already have a Connected App configured for your organization
- You're integrating with an existing HubSpot integration
- You need to share the token across multiple services

### Setup Steps

1. **Navigate to Connected Apps**
   - Go to [HubSpot Account](https://app.hubspot.com/)
   - Click **Settings** (gear icon) → **Integrations** → **Connected Apps**

2. **Select Your Connected App**
   - Find your existing Connected App (e.g., "Salty-Tomato")
   - Click on the app name to open details

3. **Access the Auth Tab**
   - Click on the **Auth** tab
   - You'll see two credentials:
     - **Access token** - Used for API calls (this is what you need)
     - **Client secret** - Used for signature validation (not needed for MCP)

4. **Copy the Access Token**
   - Click **"Show token"** next to Access token
   - Copy the token (format: `pat-na1-...`)

5. **Add to .env File**
   ```bash
   HUBSPOT_ACCESS_TOKEN=pat-na1-xxxxxxxx-xxxx-xxxx-xxxx-xxxxxxxxxxxx
   ```

### Token Characteristics

- **Format**: `pat-na1-...` or `pat-eu1-...` (same as Private App)
- **Expiration**: Typically does not expire for Connected Apps
- **Management**: Managed through Connected Apps settings
- **Scopes**: Determined by the Connected App configuration

### Scopes Verification

To verify your Connected App has the necessary scopes:

1. Open your Connected App in HubSpot
2. Scroll down to the **Scopes** section
3. Ensure you have the required CRM scopes listed above
4. If scopes are missing, you may need to update the app configuration or contact your admin

---

## Token Security Best Practices

### ✅ DO:

- Store tokens in `.env` file (git-ignored by default)
- Use environment variables for deployment
- Regenerate tokens if compromised
- Use minimal required scopes
- Keep tokens confidential

### ❌ DON'T:

- Commit tokens to version control (git)
- Share tokens in public channels
- Use tokens in client-side code
- Store tokens in plaintext files
- Grant unnecessary scopes

---

## Troubleshooting

### "Unable to authenticate with HubSpot"

**Possible causes:**

1. Token is expired or revoked
2. Token format is incorrect
3. Required scopes are missing

**Solutions:**

1. Verify token format starts with `pat-na1-` or `pat-eu1-`
2. Regenerate token from Private Apps or Connected Apps
3. Check scopes in HubSpot settings

### "403 Forbidden" or "Insufficient permissions"

**Cause:** Missing required scopes

**Solution:**

1. Go to Private Apps or Connected Apps settings
2. Add missing scopes (see Essential CRM Scopes above)
3. Regenerate token if needed
4. Update `.env` file with new token
5. Restart the MCP server

### "Token not found in environment"

**Cause:** Environment variable not set correctly

**Solution:**

1. Verify `.env` file exists in project root
2. Check variable name is exactly: `HUBSPOT_ACCESS_TOKEN`
3. Ensure no extra spaces or quotes around token
4. Restart terminal/server after updating `.env`

---

## Comparison: Private App vs Connected App

| Feature              | Private App          | Connected App             |
| -------------------- | -------------------- | ------------------------- |
| **Setup Complexity** | Simple               | Moderate                  |
| **Token Format**     | `pat-na1-...`        | `pat-na1-...`             |
| **Expiration**       | No expiration        | No expiration (typically) |
| **Use Case**         | Personal/single-user | Organization-wide         |
| **Scope Management** | Per-app              | Per-app                   |
| **Best for MCP**     | ✅ Recommended       | ✅ Also works             |

---

## Next Steps

After obtaining your token:

1. **Configure the MCP Server**: Follow the [Quick Start Guide](../QUICK_START_GUIDE.md)
2. **Test the Connection**: Use the deployment scripts to verify
3. **Configure Claude Desktop**: Add the server to your Claude Desktop config

For deployment instructions, see:

- [Quick Start Guide](../QUICK_START_GUIDE.md)
- [README](../README.md)
- [Deployment Guide](deployment/README.md)
