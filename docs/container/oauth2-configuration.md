# OAuth2 Configuration

This API uses OAuth2 for authentication. The MCP server can handle OAuth2 authentication in the following ways:

1. **Using a pre-acquired token**: You provide a token you've already obtained
2. **Using client credentials flow**: The server automatically acquires a token using your client ID and secret

## Environment Variables

### oauth2

**Configuration Variables:**

- `OAUTH_CLIENT_ID_OAUTH2`: Your OAuth client ID
- `OAUTH_CLIENT_SECRET_OAUTH2`: Your OAuth client secret
- `OAUTH_TOKEN_OAUTH2`: Pre-acquired OAuth token (required for authorization code flow)

**Authorization Code Flow:**

- Authorization URL: `https://app.hubspot.com/oauth/authorize`
- Token URL: `https://api.hubapi.com/oauth/v1/token`

**Available Scopes:**

- `crm.objects.line_items.read`: Line Items
- `crm.objects.invoices.write`: Write invoices
- `crm.objects.users.read`: Read User CRM objects
- `crm.objects.carts.read`: Read carts
- `crm.objects.listings.write`: Write listings
- `crm.schemas.commercepayments.read`: Read the COMMERCE_PAYMENT properties.
- `crm.schemas.courses.read`: Read courses property settings
- `crm.objects.courses.write`: Write courses
- `crm.objects.leads.read`: Read lead objects
- `crm.schemas.orders.read`: Read order property settings
- `crm.schemas.carts.read`: Read cart property settings
- `crm.schemas.line_items.read`: Line Items schemas
- `crm.objects.orders.read`: Read Orders
- `crm.objects.owners.read`:
- `crm.objects.companies.read`:
- `crm.objects.quotes.write`: Quotes
- `crm.objects.subscriptions.read`: Read Commerce Subscriptions
- `crm.schemas.subscriptions.read`: Read subscriptions schema
- `crm.schemas.companies.read`:
- `crm.objects.leads.write`: Modify lead objects
- `crm.objects.listings.read`: Read listings
- `crm.objects.companies.write`:
- `crm.objects.courses.read`: Read courses
- `crm.objects.invoices.read`: Read invoices objects
- `crm.schemas.listings.read`: Read listings property settings
- `crm.schemas.invoices.read`: Read invoices schema
- `crm.objects.contacts.write`:
- `crm.objects.appointments.write`: Write appointments
- `crm.objects.services.write`: Write services
- `crm.schemas.quotes.read`: Quotes schemas
- `crm.objects.contacts.read`:
- `crm.objects.services.read`: Read services
- `crm.objects.deals.read`:
- `crm.schemas.appointments.read`: Read appointments property settings
- `crm.objects.quotes.read`: Quotes
- `crm.objects.deals.write`:
- `crm.schemas.services.read`: Read services property settings
- `crm.objects.line_items.write`: Line Items
- `crm.objects.appointments.read`: Read appointments
- `crm.schemas.contacts.read`:
- `crm.schemas.deals.read`:
- `crm.schemas.companies.write`:
- `crm.objects.orders.write`: Write orders
- `crm.schemas.invoices.write`: Write invoices schema
- `crm.schemas.carts.write`: Write cart property settings
- `crm.schemas.contacts.write`:
- `crm.objects.carts.write`: Write cart
- `crm.schemas.appointments.write`: Write appointments property settings
- `crm.schemas.deals.write`:
- `crm.schemas.orders.write`: Write order property settings
- `crm.objects.users.write`: Write User CRM objects
- `crm.schemas.courses.write`: Write courses property settings
- `crm.schemas.listings.write`: Write listings property settings
- `crm.schemas.services.write`: Write services property settings

### oauth2_legacy

**Configuration Variables:**

- `OAUTH_CLIENT_ID_OAUTH2_LEGACY`: Your OAuth client ID
- `OAUTH_CLIENT_SECRET_OAUTH2_LEGACY`: Your OAuth client secret
- `OAUTH_TOKEN_OAUTH2_LEGACY`: Pre-acquired OAuth token (required for authorization code flow)

**Authorization Code Flow:**

- Authorization URL: `https://app.hubspot.com/oauth/authorize`
- Token URL: `https://api.hubapi.com/oauth/v1/token`

**Available Scopes:**

- `media_bridge.read`: Read media and media events
- `automation`: Read from and write to my Workflows
- `crm.objects.marketing_events.read`: Read marketing events
- `e-commerce`: e-commerce
- `crm.objects.custom.write`: Change custom object records
- `crm.objects.goals.read`: Read goals
- `crm.objects.feedback_submissions.read`: View feedback survey submissions
- `crm.schemas.custom.read`: View custom object definitions
- `crm.objects.goals.write`: Write goals
- `tickets`: Read and write tickets
- `crm.objects.custom.read`: View custom object records
- `crm.objects.marketing_events.write`: Write marketing events
- `crm.pipelines.orders.read`: View details about your cart pipelines including pipeline stage information
- `timeline`: Create timeline events
- `crm.pipelines.orders.write`: Create, delete, or make to your order pipelines or their respective stages

## Token Caching

The MCP server automatically caches OAuth tokens obtained via client credentials flow. Tokens are cached for their lifetime (as specified by the `expires_in` parameter in the token response) minus 60 seconds as a safety margin.

When making API requests, the server will:

1. Check for a cached token that's still valid
2. Use the cached token if available
3. Request a new token if no valid cached token exists
