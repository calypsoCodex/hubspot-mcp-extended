# HubSpot MCP Extended - API Documentation

## Overview

The HubSpot MCP Extended Server provides comprehensive access to HubSpot's APIs through the Model Context Protocol (MCP). This document outlines all available tools and their usage.

## Authentication

All tools require a HubSpot access token with appropriate scopes. You can use either a **Private App** or **Connected App** token. Configure your API key in the `.env` file:

```bash
HUBSPOT_ACCESS_TOKEN=your-hubspot-access-token-here
```

For instructions on obtaining your token, see:

- **Private App**: Settings → Integrations → Private Apps → Create app → Copy Access token
- **Connected App**: Settings → Integrations → Connected Apps → Select app → Auth tab → Copy Access token

## Tool Categories

### 1. CRM Objects

#### Contacts

- `hubspot_contacts_create` - Create a new contact
- `hubspot_contacts_read` - Read contact information
- `hubspot_contacts_update` - Update contact properties
- `hubspot_contacts_delete` - Delete a contact
- `hubspot_contacts_batch_create` - Create multiple contacts
- `hubspot_contacts_batch_update` - Update multiple contacts
- `hubspot_contacts_batch_delete` - Delete multiple contacts
- `hubspot_contacts_search` - Search contacts with filters

#### Companies

- `hubspot_companies_create` - Create a new company
- `hubspot_companies_read` - Read company information
- `hubspot_companies_update` - Update company properties
- `hubspot_companies_delete` - Delete a company
- `hubspot_companies_batch_create` - Create multiple companies
- `hubspot_companies_batch_update` - Update multiple companies
- `hubspot_companies_search` - Search companies with filters

#### Deals

- `hubspot_deals_create` - Create a new deal
- `hubspot_deals_read` - Read deal information
- `hubspot_deals_update` - Update deal properties
- `hubspot_deals_delete` - Delete a deal
- `hubspot_deals_batch_create` - Create multiple deals
- `hubspot_deals_batch_update` - Update multiple deals
- `hubspot_deals_search` - Search deals with filters

### 2. Associations

#### Association Management

- `hubspot_associations_create` - Create associations between objects
- `hubspot_associations_read` - Read object associations
- `hubspot_associations_delete` - Remove associations
- `hubspot_associations_batch_create` - Create multiple associations
- `hubspot_associations_batch_delete` - Remove multiple associations

### 3. Properties

#### Property Management

- `hubspot_properties_create` - Create custom properties
- `hubspot_properties_read` - Read property definitions
- `hubspot_properties_update` - Update property settings
- `hubspot_properties_delete` - Delete custom properties

### 4. Pipelines

#### Pipeline Management

- `hubspot_pipelines_create` - Create new pipelines
- `hubspot_pipelines_read` - Read pipeline information
- `hubspot_pipelines_update` - Update pipeline settings
- `hubspot_pipelines_delete` - Delete pipelines

## Error Handling

All tools implement comprehensive error handling:

- **400 Bad Request**: Invalid input parameters
- **401 Unauthorized**: Invalid or missing API key
- **403 Forbidden**: Insufficient permissions
- **404 Not Found**: Resource not found
- **429 Too Many Requests**: Rate limit exceeded
- **500 Internal Server Error**: HubSpot API error

## Rate Limiting

The server respects HubSpot's rate limits:

- **Standard APIs**: 100 requests per 10 seconds
- **Search APIs**: 4 requests per second
- **Batch APIs**: Varies by endpoint

## Examples

### Creating a Contact

```json
{
  "tool": "hubspot_contacts_create",
  "arguments": {
    "properties": {
      "firstname": "John",
      "lastname": "Doe",
      "email": "john.doe@example.com",
      "company": "Example Corp"
    }
  }
}
```

### Searching Deals

```json
{
  "tool": "hubspot_deals_search",
  "arguments": {
    "filterGroups": [
      {
        "filters": [
          {
            "propertyName": "amount",
            "operator": "GTE",
            "value": "1000"
          }
        ]
      }
    ],
    "limit": 10
  }
}
```

### Creating Associations

```json
{
  "tool": "hubspot_associations_create",
  "arguments": {
    "fromObjectType": "contacts",
    "toObjectType": "companies",
    "fromObjectId": "123",
    "toObjectId": "456",
    "associationType": "contact_to_company"
  }
}
```

## Best Practices

1. **Batch Operations**: Use batch endpoints for multiple operations
2. **Property Validation**: Validate property values before creating/updating
3. **Association Management**: Check existing associations before creating new ones
4. **Error Handling**: Always handle potential API errors gracefully
5. **Rate Limiting**: Implement appropriate delays for high-volume operations

## Support

For technical issues:

1. Check the [Technical Guide](../TECHNICAL_GUIDE.md)
2. Review [Security Documentation](../SECURITY.md)
3. Open an issue on the GitHub repository
