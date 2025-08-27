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
   # Required: Your HubSpot Private App Token
   API_KEY_PRIVATE_APPS=pat-eu1-your-actual-token-here

   # Optional: Logging level (error, warn, info, debug)
   LOG_LEVEL=info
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

### HubSpot Private App Token

To get your HubSpot Private App Token:

1. Log in to your HubSpot Developer Account
2. Navigate to **Apps** → **Private Apps**
3. Create a new private app or select an existing one
4. Configure required scopes (CRM permissions)
5. Copy the generated token (starts with `pat-eu1-` or similar)

**⚠️ Important:** Never share or commit your private app token to version control.

## Previous Security Issues Fixed

- **FIXED**: Removed hardcoded API key `pat-eu1-3da49615-f367-4878-a759-2c27bfdbf270` from runner script
- **FIXED**: Implemented secure environment variable loading
- **FIXED**: Added credential masking in console output
- **FIXED**: Enhanced `.gitignore` to prevent credential leaks
