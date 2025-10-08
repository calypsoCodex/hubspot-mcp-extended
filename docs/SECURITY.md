# Security Guide

## Environment Variables

This project uses environment variables to manage sensitive configuration data securely.

### Setup Process

1. **Copy the environment template:**

   ```bash
   cp .env.example .env
   ```

2. **Edit the `.env` file with your actual values:**

   ```bash
   # Required: Your HubSpot Access Token (from Private App or Connected App)
   HUBSPOT_ACCESS_TOKEN=your-hubspot-access-token-here

   # Note: Must be exactly HUBSPOT_ACCESS_TOKEN (not API_KEY_PRIVATE_APPS)
   ```

3. **Run the setup script:**

   ```bash
   ./scripts/setup.sh
   ```

### Security Best Practices

- ✅ **Never commit `.env` files** - They are automatically ignored by `.gitignore`
- ✅ **Use environment variables** - Sensitive data is loaded from `.env` at runtime
- ✅ **Mask credentials in logs** - Only first 15 characters of API keys are shown
- ✅ **Validate required variables** - Script exits if required credentials are missing

### HubSpot Access Token

To get your HubSpot Access Token, you can use either:

**Option A: Private App**

1. Log in to your HubSpot Developer Account
2. Navigate to **Settings** → **Integrations** → **Private Apps**
3. Create a new private app or select an existing one
4. Configure required scopes (CRM permissions)
5. Copy the **Access token** (format: `pat-na1-...` or `pat-eu1-...`)

**Option B: Connected App**

1. Log in to your HubSpot Developer Account
2. Navigate to **Settings** → **Integrations** → **Connected Apps**
3. Select your Connected App
4. Go to the **Auth** tab
5. Copy the **Access token** (format: `pat-na1-...` or `pat-eu1-...`)

**⚠️ Important:** Never share or commit your access token to version control.

## Previous Security Issues Fixed

- **FIXED**: Removed hardcoded API key `HUBSPOT_API_KEY_PLACEHOLDER` from runner script
- **FIXED**: Implemented secure environment variable loading
- **FIXED**: Added credential masking in console output
- **FIXED**: Enhanced `.gitignore` to prevent credential leaks
