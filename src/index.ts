#!/usr/bin/env node
/**
 * MCP Server generated from OpenAPI spec for hubspot-crm-extended-api v1.0.0
 * Generated on: 2025-09-17T15:09:48.321Z
 * Total tools: 95
 */

// Load environment variables from .env file
import dotenv from 'dotenv';
dotenv.config();

import { Server } from '@modelcontextprotocol/sdk/server/index.js';
import { StdioServerTransport } from '@modelcontextprotocol/sdk/server/stdio.js';
import { CallToolRequestSchema, ListToolsRequestSchema } from '@modelcontextprotocol/sdk/types.js';
import { z } from 'zod';
import axios from 'axios';

// HubSpot API configuration
const HUBSPOT_API_BASE_URL = 'https://api.hubapi.com';
const ACCESS_TOKEN = process.env.HUBSPOT_ACCESS_TOKEN;

// Allow server to start without token for tool listing (required for deployment verification)
if (!ACCESS_TOKEN && process.argv.includes('--require-token')) {
  throw new Error('HUBSPOT_ACCESS_TOKEN environment variable is required');
}

// Interface for raw tool definitions with metadata
interface ToolRaw {
  method: string;
  endpointTemplate: string;
  description: string;
  inputSchema: any;
}

// Track generated names to ensure uniqueness
const generatedNames = new Set<string>();

// Generates deterministic tool names from method and endpoint template
function deterministicName(method: string, endpointTemplate: string): string {
  // Remove API base URL if present
  const cleanEndpoint = endpointTemplate.replace(HUBSPOT_API_BASE_URL, '');
 
  // For long names, use abbreviated format
  const parts = cleanEndpoint.split('/').filter(p => p && p !== 'crm');
  const version = parts.find(p => p.match(/v\d+/)) || 'v3';
  const pathSegments = parts.filter(p => !p.match(/v\d+/) && !p.startsWith('{'));
 
  // Create a mapping for common long patterns
  const shortMappings: Record<string, string> = {
    'associations': 'assoc',
    'definitions': 'def', 
    'configurations': 'config',
    'batch': 'b',
    'objects': 'obj',
    'properties': 'props',
    'schemas': 'schema',
    'enablement': 'enable',
    'library': 'lib',
    'default': 'def',
    'companies': 'comp',
    'contacts': 'cont',
    'tickets': 'tick',
    'products': 'prod',
    'object-library': 'obj-lib'
  };
 
  // Shorten segments
  const shortSegments = pathSegments.map(segment => {
    // Apply mappings
    if (shortMappings[segment]) {
      return shortMappings[segment];
    }
 
    // Keep first 8 chars for unknowns
    if (segment.length > 8) {
      return segment.substring(0, 8);
    }
 
    return segment;
  }).slice(0, 4); // Limit to 4 segments max
 
  // Build short name
  const methodShort = method.toLowerCase();
  const versionShort = version;
  const pathShort = shortSegments.join('_');
 
  let baseName = `${methodShort}_${versionShort}_${pathShort}`;
 
  // If still too long, truncate further
  if (baseName.length > 58) { // Leave space for suffix
    baseName = baseName.substring(0, 58);
  }
 
  // Clean up any trailing underscores
  baseName = baseName.replace(/_+$/, '');
 
  // Ensure uniqueness by adding suffix if needed
  let finalName = baseName;
  let counter = 1;
  
  while (generatedNames.has(finalName)) {
    finalName = `${baseName}_${counter}`;
    counter++;
    
    // Ensure we don't exceed 64 chars with suffix
    if (finalName.length > 64) {
      const maxBaseLength = 64 - `_${counter}`.length;
      finalName = `${baseName.substring(0, maxBaseLength)}_${counter}`;
    }
  }
  
  generatedNames.add(finalName);
  return finalName;
}

// Define all HubSpot tools with raw metadata
const toolsRaw: ToolRaw[] = [
  {
    method: 'POST',
    endpointTemplate: '/crm/v3/objects/{objectType}/batch/read',
    description: 'Read a batch of objects by internal ID, or unique property values',
    inputSchema: {
          "type": "object",
          "properties": {
                "objectType": {
                      "type": "string",
                      "description": "Parámetro objectType del path"
                }
          },
          "required": [
                "objectType"
          ]
    }
  },
  {
    method: 'GET',
    endpointTemplate: '/crm/v3/objects/{objectType}/{objectId}',
    description: 'Read',
    inputSchema: {
          "type": "object",
          "properties": {
                "objectType": {
                      "type": "string",
                      "description": "Parámetro objectType del path"
                },
                "objectId": {
                      "type": "string",
                      "description": "Parámetro objectId del path"
                }
          },
          "required": [
                "objectType",
                "objectId"
          ]
    }
  },
  {
    method: 'DELETE',
    endpointTemplate: '/crm/v3/objects/{objectType}/{objectId}',
    description: 'Archive',
    inputSchema: {
          "type": "object",
          "properties": {
                "objectType": {
                      "type": "string",
                      "description": "Parámetro objectType del path"
                },
                "objectId": {
                      "type": "string",
                      "description": "Parámetro objectId del path"
                }
          },
          "required": [
                "objectType",
                "objectId"
          ]
    }
  },
  {
    method: 'PATCH',
    endpointTemplate: '/crm/v3/objects/{objectType}/{objectId}',
    description: 'Update',
    inputSchema: {
          "type": "object",
          "properties": {
                "objectType": {
                      "type": "string",
                      "description": "Parámetro objectType del path"
                },
                "objectId": {
                      "type": "string",
                      "description": "Parámetro objectId del path"
                }
          },
          "required": [
                "objectType",
                "objectId"
          ]
    }
  },
  {
    method: 'POST',
    endpointTemplate: '/crm/v3/objects/{objectType}/merge',
    description: 'Merge two objects with same type',
    inputSchema: {
          "type": "object",
          "properties": {
                "objectType": {
                      "type": "string",
                      "description": "Parámetro objectType del path"
                }
          },
          "required": [
                "objectType"
          ]
    }
  },
  {
    method: 'POST',
    endpointTemplate: '/crm/v3/objects/{objectType}/batch/archive',
    description: 'Archive a batch of objects by ID',
    inputSchema: {
          "type": "object",
          "properties": {
                "objectType": {
                      "type": "string",
                      "description": "Parámetro objectType del path"
                }
          },
          "required": [
                "objectType"
          ]
    }
  },
  {
    method: 'PUT',
    endpointTemplate: '/crm/v3/objects/{objectType}/{objectId}/associations/{toObjectType}/{toObjectId}/{associationType}',
    description: 'Associate an object with another object',
    inputSchema: {
          "type": "object",
          "properties": {
                "objectType": {
                      "type": "string",
                      "description": "Parámetro objectType del path"
                },
                "objectId": {
                      "type": "string",
                      "description": "Parámetro objectId del path"
                },
                "toObjectType": {
                      "type": "string",
                      "description": "Parámetro toObjectType del path"
                },
                "toObjectId": {
                      "type": "string",
                      "description": "Parámetro toObjectId del path"
                },
                "associationType": {
                      "type": "string",
                      "description": "Parámetro associationType del path"
                }
          },
          "required": [
                "objectType",
                "objectId",
                "toObjectType",
                "toObjectId",
                "associationType"
          ]
    }
  },
  {
    method: 'DELETE',
    endpointTemplate: '/crm/v3/objects/{objectType}/{objectId}/associations/{toObjectType}/{toObjectId}/{associationType}',
    description: 'Remove an association between two objects',
    inputSchema: {
          "type": "object",
          "properties": {
                "objectType": {
                      "type": "string",
                      "description": "Parámetro objectType del path"
                },
                "objectId": {
                      "type": "string",
                      "description": "Parámetro objectId del path"
                },
                "toObjectType": {
                      "type": "string",
                      "description": "Parámetro toObjectType del path"
                },
                "toObjectId": {
                      "type": "string",
                      "description": "Parámetro toObjectId del path"
                },
                "associationType": {
                      "type": "string",
                      "description": "Parámetro associationType del path"
                }
          },
          "required": [
                "objectType",
                "objectId",
                "toObjectType",
                "toObjectId",
                "associationType"
          ]
    }
  },
  {
    method: 'GET',
    endpointTemplate: '/crm/v3/objects/{objectType}/{objectId}/associations/{toObjectType}',
    description: 'List associations of an object by type',
    inputSchema: {
          "type": "object",
          "properties": {
                "objectType": {
                      "type": "string",
                      "description": "Parámetro objectType del path"
                },
                "objectId": {
                      "type": "string",
                      "description": "Parámetro objectId del path"
                },
                "toObjectType": {
                      "type": "string",
                      "description": "Parámetro toObjectType del path"
                }
          },
          "required": [
                "objectType",
                "objectId",
                "toObjectType"
          ]
    }
  },
  {
    method: 'POST',
    endpointTemplate: '/crm/v3/objects/{objectType}/batch/create',
    description: 'Create a batch of objects',
    inputSchema: {
          "type": "object",
          "properties": {
                "objectType": {
                      "type": "string",
                      "description": "Parámetro objectType del path"
                }
          },
          "required": [
                "objectType"
          ]
    }
  },
  {
    method: 'POST',
    endpointTemplate: '/crm/v3/objects/{objectType}/batch/update',
    description: 'Update a batch of objects by internal ID, or unique property values',
    inputSchema: {
          "type": "object",
          "properties": {
                "objectType": {
                      "type": "string",
                      "description": "Parámetro objectType del path"
                }
          },
          "required": [
                "objectType"
          ]
    }
  },
  {
    method: 'POST',
    endpointTemplate: '/crm/v3/objects/{objectType}/gdpr-delete',
    description: 'GDPR DELETE',
    inputSchema: {
          "type": "object",
          "properties": {
                "objectType": {
                      "type": "string",
                      "description": "Parámetro objectType del path"
                }
          },
          "required": [
                "objectType"
          ]
    }
  },
  {
    method: 'POST',
    endpointTemplate: '/crm/v3/objects/{objectType}/batch/upsert',
    description: 'Create or update a batch of objects by unique property values',
    inputSchema: {
          "type": "object",
          "properties": {
                "objectType": {
                      "type": "string",
                      "description": "Parámetro objectType del path"
                }
          },
          "required": [
                "objectType"
          ]
    }
  },
  {
    method: 'GET',
    endpointTemplate: '/crm/v3/objects/{objectType}',
    description: 'List',
    inputSchema: {
          "type": "object",
          "properties": {
                "objectType": {
                      "type": "string",
                      "description": "Parámetro objectType del path"
                }
          },
          "required": [
                "objectType"
          ]
    }
  },
  {
    method: 'POST',
    endpointTemplate: '/crm/v3/objects/{objectType}',
    description: 'Create',
    inputSchema: {
          "type": "object",
          "properties": {
                "objectType": {
                      "type": "string",
                      "description": "Parámetro objectType del path"
                }
          },
          "required": [
                "objectType"
          ]
    }
  },
  {
    method: 'POST',
    endpointTemplate: '/crm/v3/objects/{objectType}/search',
    description: '(API v3) POST /crm/v3/objects/{objectType}/search',
    inputSchema: {
          "type": "object",
          "properties": {
                "objectType": {
                      "type": "string",
                      "description": "Parámetro objectType del path"
                }
          },
          "required": [
                "objectType"
          ]
    }
  },
  {
    method: 'POST',
    endpointTemplate: '/crm/v3/associations/{fromObjectType}/{toObjectType}/batch/create',
    description: 'Create a batch of associations',
    inputSchema: {
          "type": "object",
          "properties": {
                "fromObjectType": {
                      "type": "string",
                      "description": "Parámetro fromObjectType del path"
                },
                "toObjectType": {
                      "type": "string",
                      "description": "Parámetro toObjectType del path"
                }
          },
          "required": [
                "fromObjectType",
                "toObjectType"
          ]
    }
  },
  {
    method: 'POST',
    endpointTemplate: '/crm/v3/associations/{fromObjectType}/{toObjectType}/batch/read',
    description: 'Read a batch of associations',
    inputSchema: {
          "type": "object",
          "properties": {
                "fromObjectType": {
                      "type": "string",
                      "description": "Parámetro fromObjectType del path"
                },
                "toObjectType": {
                      "type": "string",
                      "description": "Parámetro toObjectType del path"
                }
          },
          "required": [
                "fromObjectType",
                "toObjectType"
          ]
    }
  },
  {
    method: 'POST',
    endpointTemplate: '/crm/v3/associations/{fromObjectType}/{toObjectType}/batch/archive',
    description: 'Archive a batch of associations',
    inputSchema: {
          "type": "object",
          "properties": {
                "fromObjectType": {
                      "type": "string",
                      "description": "Parámetro fromObjectType del path"
                },
                "toObjectType": {
                      "type": "string",
                      "description": "Parámetro toObjectType del path"
                }
          },
          "required": [
                "fromObjectType",
                "toObjectType"
          ]
    }
  },
  {
    method: 'POST',
    endpointTemplate: '/crm/objects/v4/{objectType}/batch/upsert',
    description: 'Create or update a batch of objects by unique property values',
    inputSchema: {
          "type": "object",
          "properties": {
                "objectType": {
                      "type": "string",
                      "description": "Parámetro objectType del path"
                }
          },
          "required": [
                "objectType"
          ]
    }
  },
  {
    method: 'POST',
    endpointTemplate: '/crm/v4/objects/{objectType}/gdpr-delete',
    description: 'GDPR DELETE',
    inputSchema: {
          "type": "object",
          "properties": {
                "objectType": {
                      "type": "string",
                      "description": "Parámetro objectType del path"
                }
          },
          "required": [
                "objectType"
          ]
    }
  },
  {
    method: 'POST',
    endpointTemplate: '/crm/v4/associations/definitions/configurations/{fromObjectType}/{toObjectType}/batch/purge',
    description: 'Delete',
    inputSchema: {
          "type": "object",
          "properties": {
                "fromObjectType": {
                      "type": "string",
                      "description": "Parámetro fromObjectType del path"
                },
                "toObjectType": {
                      "type": "string",
                      "description": "Parámetro toObjectType del path"
                }
          },
          "required": [
                "fromObjectType",
                "toObjectType"
          ]
    }
  },
  {
    method: 'POST',
    endpointTemplate: '/crm/v4/objects/{objectType}/batch/read',
    description: 'Read a batch of objects by internal ID, or unique property values',
    inputSchema: {
          "type": "object",
          "properties": {
                "objectType": {
                      "type": "string",
                      "description": "Parámetro objectType del path"
                }
          },
          "required": [
                "objectType"
          ]
    }
  },
  {
    method: 'GET',
    endpointTemplate: '/crm/v4/objects/{objectType}/{objectId}',
    description: 'Read',
    inputSchema: {
          "type": "object",
          "properties": {
                "objectType": {
                      "type": "string",
                      "description": "Parámetro objectType del path"
                },
                "objectId": {
                      "type": "string",
                      "description": "Parámetro objectId del path"
                }
          },
          "required": [
                "objectType",
                "objectId"
          ]
    }
  },
  {
    method: 'DELETE',
    endpointTemplate: '/crm/v4/objects/{objectType}/{objectId}',
    description: 'Archive',
    inputSchema: {
          "type": "object",
          "properties": {
                "objectType": {
                      "type": "string",
                      "description": "Parámetro objectType del path"
                },
                "objectId": {
                      "type": "string",
                      "description": "Parámetro objectId del path"
                }
          },
          "required": [
                "objectType",
                "objectId"
          ]
    }
  },
  {
    method: 'PATCH',
    endpointTemplate: '/crm/v4/objects/{objectType}/{objectId}',
    description: 'Update',
    inputSchema: {
          "type": "object",
          "properties": {
                "objectType": {
                      "type": "string",
                      "description": "Parámetro objectType del path"
                },
                "objectId": {
                      "type": "string",
                      "description": "Parámetro objectId del path"
                }
          },
          "required": [
                "objectType",
                "objectId"
          ]
    }
  },
  {
    method: 'POST',
    endpointTemplate: '/crm/objects/v4/{objectType}/merge',
    description: 'Merge two objects with same type',
    inputSchema: {
          "type": "object",
          "properties": {
                "objectType": {
                      "type": "string",
                      "description": "Parámetro objectType del path"
                }
          },
          "required": [
                "objectType"
          ]
    }
  },
  {
    method: 'POST',
    endpointTemplate: '/crm/v4/associations/{fromObjectType}/{toObjectType}/batch/create',
    description: 'Create',
    inputSchema: {
          "type": "object",
          "properties": {
                "fromObjectType": {
                      "type": "string",
                      "description": "Parámetro fromObjectType del path"
                },
                "toObjectType": {
                      "type": "string",
                      "description": "Parámetro toObjectType del path"
                }
          },
          "required": [
                "fromObjectType",
                "toObjectType"
          ]
    }
  },
  {
    method: 'POST',
    endpointTemplate: '/crm/v4/associations/{fromObjectType}/{toObjectType}/batch/archive',
    description: 'Delete',
    inputSchema: {
          "type": "object",
          "properties": {
                "fromObjectType": {
                      "type": "string",
                      "description": "Parámetro fromObjectType del path"
                },
                "toObjectType": {
                      "type": "string",
                      "description": "Parámetro toObjectType del path"
                }
          },
          "required": [
                "fromObjectType",
                "toObjectType"
          ]
    }
  },
  {
    method: 'POST',
    endpointTemplate: '/crm/v4/associations/usage/high-usage-report/{userId}',
    description: 'Report',
    inputSchema: {
          "type": "object",
          "properties": {
                "userId": {
                      "type": "string",
                      "description": "Parámetro userId del path"
                }
          },
          "required": [
                "userId"
          ]
    }
  },
  {
    method: 'POST',
    endpointTemplate: '/crm/v4/associations/{fromObjectType}/{toObjectType}/batch/labels/archive',
    description: 'Delete Specific Labels',
    inputSchema: {
          "type": "object",
          "properties": {
                "fromObjectType": {
                      "type": "string",
                      "description": "Parámetro fromObjectType del path"
                },
                "toObjectType": {
                      "type": "string",
                      "description": "Parámetro toObjectType del path"
                }
          },
          "required": [
                "fromObjectType",
                "toObjectType"
          ]
    }
  },
  {
    method: 'POST',
    endpointTemplate: '/crm/v4/associations/{fromObjectType}/{toObjectType}/batch/read',
    description: 'Read',
    inputSchema: {
          "type": "object",
          "properties": {
                "fromObjectType": {
                      "type": "string",
                      "description": "Parámetro fromObjectType del path"
                },
                "toObjectType": {
                      "type": "string",
                      "description": "Parámetro toObjectType del path"
                }
          },
          "required": [
                "fromObjectType",
                "toObjectType"
          ]
    }
  },
  {
    method: 'PUT',
    endpointTemplate: '/crm/v4/objects/{fromObjectType}/{fromObjectId}/associations/default/{toObjectType}/{toObjectId}',
    description: 'Create Default',
    inputSchema: {
          "type": "object",
          "properties": {
                "fromObjectType": {
                      "type": "string",
                      "description": "Parámetro fromObjectType del path"
                },
                "fromObjectId": {
                      "type": "string",
                      "description": "Parámetro fromObjectId del path"
                },
                "toObjectType": {
                      "type": "string",
                      "description": "Parámetro toObjectType del path"
                },
                "toObjectId": {
                      "type": "string",
                      "description": "Parámetro toObjectId del path"
                }
          },
          "required": [
                "fromObjectType",
                "fromObjectId",
                "toObjectType",
                "toObjectId"
          ]
    }
  },
  {
    method: 'GET',
    endpointTemplate: '/crm/v4/objects/{objectType}',
    description: 'List',
    inputSchema: {
          "type": "object",
          "properties": {
                "objectType": {
                      "type": "string",
                      "description": "Parámetro objectType del path"
                }
          },
          "required": [
                "objectType"
          ]
    }
  },
  {
    method: 'POST',
    endpointTemplate: '/crm/v4/objects/{objectType}',
    description: 'Create',
    inputSchema: {
          "type": "object",
          "properties": {
                "objectType": {
                      "type": "string",
                      "description": "Parámetro objectType del path"
                }
          },
          "required": [
                "objectType"
          ]
    }
  },
  {
    method: 'POST',
    endpointTemplate: '/crm/v4/objects/{objectType}/batch/update',
    description: 'Update a batch of objects by internal ID, or unique property values',
    inputSchema: {
          "type": "object",
          "properties": {
                "objectType": {
                      "type": "string",
                      "description": "Parámetro objectType del path"
                }
          },
          "required": [
                "objectType"
          ]
    }
  },
  {
    method: 'POST',
    endpointTemplate: '/crm/v4/associations/{fromObjectType}/{toObjectType}/batch/associate/default',
    description: ' Create Default Associations',
    inputSchema: {
          "type": "object",
          "properties": {
                "fromObjectType": {
                      "type": "string",
                      "description": "Parámetro fromObjectType del path"
                },
                "toObjectType": {
                      "type": "string",
                      "description": "Parámetro toObjectType del path"
                }
          },
          "required": [
                "fromObjectType",
                "toObjectType"
          ]
    }
  },
  {
    method: 'POST',
    endpointTemplate: '/crm/v4/objects/{objectType}/batch/create',
    description: 'Create a batch of objects',
    inputSchema: {
          "type": "object",
          "properties": {
                "objectType": {
                      "type": "string",
                      "description": "Parámetro objectType del path"
                }
          },
          "required": [
                "objectType"
          ]
    }
  },
  {
    method: 'POST',
    endpointTemplate: '/crm/v4/associations/definitions/configurations/{fromObjectType}/{toObjectType}/batch/create',
    description: 'Create',
    inputSchema: {
          "type": "object",
          "properties": {
                "fromObjectType": {
                      "type": "string",
                      "description": "Parámetro fromObjectType del path"
                },
                "toObjectType": {
                      "type": "string",
                      "description": "Parámetro toObjectType del path"
                }
          },
          "required": [
                "fromObjectType",
                "toObjectType"
          ]
    }
  },
  {
    method: 'POST',
    endpointTemplate: '/crm/v4/objects/{objectType}/batch/archive',
    description: 'Archive a batch of objects by ID',
    inputSchema: {
          "type": "object",
          "properties": {
                "objectType": {
                      "type": "string",
                      "description": "Parámetro objectType del path"
                }
          },
          "required": [
                "objectType"
          ]
    }
  },
  {
    method: 'DELETE',
    endpointTemplate: '/crm/v4/associations/{fromObjectType}/{toObjectType}/labels/{associationTypeId}',
    description: 'Delete',
    inputSchema: {
          "type": "object",
          "properties": {
                "fromObjectType": {
                      "type": "string",
                      "description": "Parámetro fromObjectType del path"
                },
                "toObjectType": {
                      "type": "string",
                      "description": "Parámetro toObjectType del path"
                },
                "associationTypeId": {
                      "type": "string",
                      "description": "Parámetro associationTypeId del path"
                }
          },
          "required": [
                "fromObjectType",
                "toObjectType",
                "associationTypeId"
          ]
    }
  },
  {
    method: 'GET',
    endpointTemplate: '/crm/v4/associations/definitions/configurations/all',
    description: 'Read All',
    inputSchema: {
          "type": "object",
          "properties": {},
          "required": []
    }
  },
  {
    method: 'PUT',
    endpointTemplate: '/crm/v4/objects/{objectType}/{objectId}/associations/{toObjectType}/{toObjectId}',
    description: 'Create',
    inputSchema: {
          "type": "object",
          "properties": {
                "objectType": {
                      "type": "string",
                      "description": "Parámetro objectType del path"
                },
                "objectId": {
                      "type": "string",
                      "description": "Parámetro objectId del path"
                },
                "toObjectType": {
                      "type": "string",
                      "description": "Parámetro toObjectType del path"
                },
                "toObjectId": {
                      "type": "string",
                      "description": "Parámetro toObjectId del path"
                }
          },
          "required": [
                "objectType",
                "objectId",
                "toObjectType",
                "toObjectId"
          ]
    }
  },
  {
    method: 'DELETE',
    endpointTemplate: '/crm/v4/objects/{objectType}/{objectId}/associations/{toObjectType}/{toObjectId}',
    description: 'Delete',
    inputSchema: {
          "type": "object",
          "properties": {
                "objectType": {
                      "type": "string",
                      "description": "Parámetro objectType del path"
                },
                "objectId": {
                      "type": "string",
                      "description": "Parámetro objectId del path"
                },
                "toObjectType": {
                      "type": "string",
                      "description": "Parámetro toObjectType del path"
                },
                "toObjectId": {
                      "type": "string",
                      "description": "Parámetro toObjectId del path"
                }
          },
          "required": [
                "objectType",
                "objectId",
                "toObjectType",
                "toObjectId"
          ]
    }
  },
  {
    method: 'GET',
    endpointTemplate: '/crm/v4/associations/definitions/configurations/{fromObjectType}/{toObjectType}',
    description: 'Read',
    inputSchema: {
          "type": "object",
          "properties": {
                "fromObjectType": {
                      "type": "string",
                      "description": "Parámetro fromObjectType del path"
                },
                "toObjectType": {
                      "type": "string",
                      "description": "Parámetro toObjectType del path"
                }
          },
          "required": [
                "fromObjectType",
                "toObjectType"
          ]
    }
  },
  {
    method: 'GET',
    endpointTemplate: '/crm/v4/objects/{objectType}/{objectId}/associations/{toObjectType}',
    description: 'List',
    inputSchema: {
          "type": "object",
          "properties": {
                "objectType": {
                      "type": "string",
                      "description": "Parámetro objectType del path"
                },
                "objectId": {
                      "type": "string",
                      "description": "Parámetro objectId del path"
                },
                "toObjectType": {
                      "type": "string",
                      "description": "Parámetro toObjectType del path"
                }
          },
          "required": [
                "objectType",
                "objectId",
                "toObjectType"
          ]
    }
  },
  {
    method: 'GET',
    endpointTemplate: '/crm/v4/associations/{fromObjectType}/{toObjectType}/labels',
    description: 'Read',
    inputSchema: {
          "type": "object",
          "properties": {
                "fromObjectType": {
                      "type": "string",
                      "description": "Parámetro fromObjectType del path"
                },
                "toObjectType": {
                      "type": "string",
                      "description": "Parámetro toObjectType del path"
                }
          },
          "required": [
                "fromObjectType",
                "toObjectType"
          ]
    }
  },
  {
    method: 'PUT',
    endpointTemplate: '/crm/v4/associations/{fromObjectType}/{toObjectType}/labels',
    description: 'Update',
    inputSchema: {
          "type": "object",
          "properties": {
                "fromObjectType": {
                      "type": "string",
                      "description": "Parámetro fromObjectType del path"
                },
                "toObjectType": {
                      "type": "string",
                      "description": "Parámetro toObjectType del path"
                }
          },
          "required": [
                "fromObjectType",
                "toObjectType"
          ]
    }
  },
  {
    method: 'POST',
    endpointTemplate: '/crm/v4/associations/{fromObjectType}/{toObjectType}/labels',
    description: 'Create',
    inputSchema: {
          "type": "object",
          "properties": {
                "fromObjectType": {
                      "type": "string",
                      "description": "Parámetro fromObjectType del path"
                },
                "toObjectType": {
                      "type": "string",
                      "description": "Parámetro toObjectType del path"
                }
          },
          "required": [
                "fromObjectType",
                "toObjectType"
          ]
    }
  },
  {
    method: 'POST',
    endpointTemplate: '/crm/v4/associations/definitions/configurations/{fromObjectType}/{toObjectType}/batch/update',
    description: 'Update',
    inputSchema: {
          "type": "object",
          "properties": {
                "fromObjectType": {
                      "type": "string",
                      "description": "Parámetro fromObjectType del path"
                },
                "toObjectType": {
                      "type": "string",
                      "description": "Parámetro toObjectType del path"
                }
          },
          "required": [
                "fromObjectType",
                "toObjectType"
          ]
    }
  },
  {
    method: 'GET',
    endpointTemplate: '/crm-object-schemas/v3/schemas',
    description: 'Get all schemas',
    inputSchema: {
          "type": "object",
          "properties": {
                "archived": {
                      "type": "boolean",
                      "description": "Whether to return only results that have been archived."
                }
          },
          "required": []
    }
  },
  {
    method: 'POST',
    endpointTemplate: '/crm-object-schemas/v3/schemas',
    description: 'Create a new schema',
    inputSchema: {
          "type": "object",
          "properties": {},
          "required": []
    }
  },
  {
    method: 'GET',
    endpointTemplate: '/crm-object-schemas/v3/schemas/{objectType}',
    description: 'Get an existing schema',
    inputSchema: {
          "type": "object",
          "properties": {
                "objectType": {
                      "type": "string",
                      "description": "Parámetro objectType del path"
                }
          },
          "required": [
                "objectType"
          ]
    }
  },
  {
    method: 'DELETE',
    endpointTemplate: '/crm-object-schemas/v3/schemas/{objectType}',
    description: 'Delete a schema',
    inputSchema: {
          "type": "object",
          "properties": {
                "objectType": {
                      "type": "string",
                      "description": "Parámetro objectType del path"
                },
                "archived": {
                      "type": "boolean",
                      "description": "Whether to return only results that have been archived."
                }
          },
          "required": [
                "objectType"
          ]
    }
  },
  {
    method: 'PATCH',
    endpointTemplate: '/crm-object-schemas/v3/schemas/{objectType}',
    description: 'Update a schema',
    inputSchema: {
          "type": "object",
          "properties": {
                "objectType": {
                      "type": "string",
                      "description": "Parámetro objectType del path"
                }
          },
          "required": [
                "objectType"
          ]
    }
  },
  {
    method: 'POST',
    endpointTemplate: '/crm-object-schemas/v3/schemas/{objectType}/associations',
    description: 'Create an association',
    inputSchema: {
          "type": "object",
          "properties": {
                "objectType": {
                      "type": "string",
                      "description": "Parámetro objectType del path"
                }
          },
          "required": [
                "objectType"
          ]
    }
  },
  {
    method: 'DELETE',
    endpointTemplate: '/crm-object-schemas/v3/schemas/{objectType}/associations/{associationIdentifier}',
    description: 'Remove an association',
    inputSchema: {
          "type": "object",
          "properties": {
                "objectType": {
                      "type": "string",
                      "description": "Parámetro objectType del path"
                },
                "associationIdentifier": {
                      "type": "string",
                      "description": "Parámetro associationIdentifier del path"
                }
          },
          "required": [
                "objectType",
                "associationIdentifier"
          ]
    }
  },
  {
    method: 'POST',
    endpointTemplate: '/crm/v3/objects/quotes/batch/read',
    description: 'Read a batch of quotes by internal ID, or unique property values',
    inputSchema: {
          "type": "object",
          "properties": {
                "archived": {
                      "type": "boolean",
                      "description": "Whether to return only results that have been archived."
                }
          },
          "required": []
    }
  },
  {
    method: 'GET',
    endpointTemplate: '/crm/v3/objects/quotes/{quoteId}',
    description: 'Read',
    inputSchema: {
          "type": "object",
          "properties": {
                "quoteId": {
                      "type": "string",
                      "description": "Parámetro quoteId del path"
                },
                "properties": {
                      "type": "array",
                      "description": "A comma separated list of the properties to be returned in the response. If any of the specified properties are not present on the requested object(s), they will be ignored."
                },
                "propertiesWithHistory": {
                      "type": "array",
                      "description": "A comma separated list of the properties to be returned along with their history of previous values. If any of the specified properties are not present on the requested object(s), they will be ignored."
                },
                "associations": {
                      "type": "array",
                      "description": "A comma separated list of object types to retrieve associated IDs for. If any of the specified associations do not exist, they will be ignored."
                },
                "archived": {
                      "type": "boolean",
                      "description": "Whether to return only results that have been archived."
                },
                "idProperty": {
                      "type": "string",
                      "description": "The name of a property whose values are unique for this object"
                }
          },
          "required": [
                "quoteId"
          ]
    }
  },
  {
    method: 'DELETE',
    endpointTemplate: '/crm/v3/objects/quotes/{quoteId}',
    description: 'Archive',
    inputSchema: {
          "type": "object",
          "properties": {
                "quoteId": {
                      "type": "string",
                      "description": "Parámetro quoteId del path"
                }
          },
          "required": [
                "quoteId"
          ]
    }
  },
  {
    method: 'PATCH',
    endpointTemplate: '/crm/v3/objects/quotes/{quoteId}',
    description: 'Update',
    inputSchema: {
          "type": "object",
          "properties": {
                "quoteId": {
                      "type": "string",
                      "description": "Parámetro quoteId del path"
                },
                "idProperty": {
                      "type": "string",
                      "description": "The name of a property whose values are unique for this object"
                }
          },
          "required": [
                "quoteId"
          ]
    }
  },
  {
    method: 'POST',
    endpointTemplate: '/crm/v3/objects/quotes/batch/archive',
    description: 'Archive a batch of quotes by ID',
    inputSchema: {
          "type": "object",
          "properties": {},
          "required": []
    }
  },
  {
    method: 'POST',
    endpointTemplate: '/crm/v3/objects/quotes/batch/create',
    description: 'Create a batch of quotes',
    inputSchema: {
          "type": "object",
          "properties": {},
          "required": []
    }
  },
  {
    method: 'POST',
    endpointTemplate: '/crm/v3/objects/quotes/batch/update',
    description: 'Update a batch of quotes by internal ID, or unique property values',
    inputSchema: {
          "type": "object",
          "properties": {},
          "required": []
    }
  },
  {
    method: 'GET',
    endpointTemplate: '/crm/v3/objects/quotes',
    description: 'List',
    inputSchema: {
          "type": "object",
          "properties": {
                "limit": {
                      "type": "integer",
                      "description": "The maximum number of results to display per page."
                },
                "after": {
                      "type": "string",
                      "description": "The paging cursor token of the last successfully read resource will be returned as the `paging.next.after` JSON property of a paged response containing more results."
                },
                "properties": {
                      "type": "array",
                      "description": "A comma separated list of the properties to be returned in the response. If any of the specified properties are not present on the requested object(s), they will be ignored."
                },
                "propertiesWithHistory": {
                      "type": "array",
                      "description": "A comma separated list of the properties to be returned along with their history of previous values. If any of the specified properties are not present on the requested object(s), they will be ignored. Usage of this parameter will reduce the maximum number of objects that can be read by a single request."
                },
                "associations": {
                      "type": "array",
                      "description": "A comma separated list of object types to retrieve associated IDs for. If any of the specified associations do not exist, they will be ignored."
                },
                "archived": {
                      "type": "boolean",
                      "description": "Whether to return only results that have been archived."
                }
          },
          "required": []
    }
  },
  {
    method: 'POST',
    endpointTemplate: '/crm/v3/objects/quotes',
    description: 'Create',
    inputSchema: {
          "type": "object",
          "properties": {},
          "required": []
    }
  },
  {
    method: 'POST',
    endpointTemplate: '/crm/v3/objects/quotes/batch/upsert',
    description: 'Create or update a batch of quotes by unique property values',
    inputSchema: {
          "type": "object",
          "properties": {},
          "required": []
    }
  },
  {
    method: 'POST',
    endpointTemplate: '/crm/v3/objects/quotes/search',
    description: '(API v3) POST /crm/v3/objects/quotes/search',
    inputSchema: {
          "type": "object",
          "properties": {},
          "required": []
    }
  },
  {
    method: 'GET',
    endpointTemplate: '/crm/v3/associations/{fromObjectType}/{toObjectType}/types',
    description: 'List association types',
    inputSchema: {
          "type": "object",
          "properties": {
                "fromObjectType": {
                      "type": "string",
                      "description": "Parámetro fromObjectType del path"
                },
                "toObjectType": {
                      "type": "string",
                      "description": "Parámetro toObjectType del path"
                }
          },
          "required": [
                "fromObjectType",
                "toObjectType"
          ]
    }
  },
  {
    method: 'POST',
    endpointTemplate: '/crm/v3/properties/{objectType}/batch/archive',
    description: 'Archive a batch of properties',
    inputSchema: {
          "type": "object",
          "properties": {
                "objectType": {
                      "type": "string",
                      "description": "Parámetro objectType del path"
                }
          },
          "required": [
                "objectType"
          ]
    }
  },
  {
    method: 'GET',
    endpointTemplate: '/crm/v3/properties/{objectType}/groups/{groupName}',
    description: 'Read a property group',
    inputSchema: {
          "type": "object",
          "properties": {
                "objectType": {
                      "type": "string",
                      "description": "Parámetro objectType del path"
                },
                "groupName": {
                      "type": "string",
                      "description": "Parámetro groupName del path"
                }
          },
          "required": [
                "objectType",
                "groupName"
          ]
    }
  },
  {
    method: 'DELETE',
    endpointTemplate: '/crm/v3/properties/{objectType}/groups/{groupName}',
    description: 'Archive a property group',
    inputSchema: {
          "type": "object",
          "properties": {
                "objectType": {
                      "type": "string",
                      "description": "Parámetro objectType del path"
                },
                "groupName": {
                      "type": "string",
                      "description": "Parámetro groupName del path"
                }
          },
          "required": [
                "objectType",
                "groupName"
          ]
    }
  },
  {
    method: 'PATCH',
    endpointTemplate: '/crm/v3/properties/{objectType}/groups/{groupName}',
    description: 'Update a property group',
    inputSchema: {
          "type": "object",
          "properties": {
                "objectType": {
                      "type": "string",
                      "description": "Parámetro objectType del path"
                },
                "groupName": {
                      "type": "string",
                      "description": "Parámetro groupName del path"
                }
          },
          "required": [
                "objectType",
                "groupName"
          ]
    }
  },
  {
    method: 'GET',
    endpointTemplate: '/crm/v3/properties/{objectType}/{propertyName}',
    description: 'Read a property',
    inputSchema: {
          "type": "object",
          "properties": {
                "objectType": {
                      "type": "string",
                      "description": "Parámetro objectType del path"
                },
                "propertyName": {
                      "type": "string",
                      "description": "Parámetro propertyName del path"
                },
                "archived": {
                      "type": "boolean",
                      "description": "Whether to return only results that have been archived."
                },
                "properties": {
                      "type": "string",
                      "description": "Parámetro properties"
                }
          },
          "required": [
                "objectType",
                "propertyName"
          ]
    }
  },
  {
    method: 'DELETE',
    endpointTemplate: '/crm/v3/properties/{objectType}/{propertyName}',
    description: 'Archive a property',
    inputSchema: {
          "type": "object",
          "properties": {
                "objectType": {
                      "type": "string",
                      "description": "Parámetro objectType del path"
                },
                "propertyName": {
                      "type": "string",
                      "description": "Parámetro propertyName del path"
                }
          },
          "required": [
                "objectType",
                "propertyName"
          ]
    }
  },
  {
    method: 'PATCH',
    endpointTemplate: '/crm/v3/properties/{objectType}/{propertyName}',
    description: 'Update a property',
    inputSchema: {
          "type": "object",
          "properties": {
                "objectType": {
                      "type": "string",
                      "description": "Parámetro objectType del path"
                },
                "propertyName": {
                      "type": "string",
                      "description": "Parámetro propertyName del path"
                }
          },
          "required": [
                "objectType",
                "propertyName"
          ]
    }
  },
  {
    method: 'POST',
    endpointTemplate: '/crm/v3/properties/{objectType}/batch/read',
    description: 'Read a batch of properties',
    inputSchema: {
          "type": "object",
          "properties": {
                "objectType": {
                      "type": "string",
                      "description": "Parámetro objectType del path"
                }
          },
          "required": [
                "objectType"
          ]
    }
  },
  {
    method: 'POST',
    endpointTemplate: '/crm/v3/properties/{objectType}/batch/create',
    description: 'Create a batch of properties',
    inputSchema: {
          "type": "object",
          "properties": {
                "objectType": {
                      "type": "string",
                      "description": "Parámetro objectType del path"
                }
          },
          "required": [
                "objectType"
          ]
    }
  },
  {
    method: 'GET',
    endpointTemplate: '/crm/v3/properties/{objectType}',
    description: 'Read all properties',
    inputSchema: {
          "type": "object",
          "properties": {
                "objectType": {
                      "type": "string",
                      "description": "Parámetro objectType del path"
                },
                "archived": {
                      "type": "boolean",
                      "description": "Whether to return only results that have been archived."
                },
                "properties": {
                      "type": "string",
                      "description": "Parámetro properties"
                }
          },
          "required": [
                "objectType"
          ]
    }
  },
  {
    method: 'POST',
    endpointTemplate: '/crm/v3/properties/{objectType}',
    description: 'Create a property',
    inputSchema: {
          "type": "object",
          "properties": {
                "objectType": {
                      "type": "string",
                      "description": "Parámetro objectType del path"
                }
          },
          "required": [
                "objectType"
          ]
    }
  },
  {
    method: 'GET',
    endpointTemplate: '/crm/v3/properties/{objectType}/groups',
    description: 'Read all property groups',
    inputSchema: {
          "type": "object",
          "properties": {
                "objectType": {
                      "type": "string",
                      "description": "Parámetro objectType del path"
                }
          },
          "required": [
                "objectType"
          ]
    }
  },
  {
    method: 'POST',
    endpointTemplate: '/crm/v3/properties/{objectType}/groups',
    description: 'Create a property group',
    inputSchema: {
          "type": "object",
          "properties": {
                "objectType": {
                      "type": "string",
                      "description": "Parámetro objectType del path"
                }
          },
          "required": [
                "objectType"
          ]
    }
  },
  {
    method: 'POST',
    endpointTemplate: '/crm/v3/objects/invoices/batch/read',
    description: 'Read a batch of invoices by internal ID, or unique property values',
    inputSchema: {
          "type": "object",
          "properties": {
                "archived": {
                      "type": "boolean",
                      "description": "Whether to return only results that have been archived."
                }
          },
          "required": []
    }
  },
  {
    method: 'GET',
    endpointTemplate: '/crm/v3/objects/invoices/{invoiceId}',
    description: 'Read',
    inputSchema: {
          "type": "object",
          "properties": {
                "invoiceId": {
                      "type": "string",
                      "description": "Parámetro invoiceId del path"
                },
                "properties": {
                      "type": "array",
                      "description": "A comma separated list of the properties to be returned in the response. If any of the specified properties are not present on the requested object(s), they will be ignored."
                },
                "propertiesWithHistory": {
                      "type": "array",
                      "description": "A comma separated list of the properties to be returned along with their history of previous values. If any of the specified properties are not present on the requested object(s), they will be ignored."
                },
                "associations": {
                      "type": "array",
                      "description": "A comma separated list of object types to retrieve associated IDs for. If any of the specified associations do not exist, they will be ignored."
                },
                "archived": {
                      "type": "boolean",
                      "description": "Whether to return only results that have been archived."
                },
                "idProperty": {
                      "type": "string",
                      "description": "The name of a property whose values are unique for this object"
                }
          },
          "required": [
                "invoiceId"
          ]
    }
  },
  {
    method: 'DELETE',
    endpointTemplate: '/crm/v3/objects/invoices/{invoiceId}',
    description: 'Archive',
    inputSchema: {
          "type": "object",
          "properties": {
                "invoiceId": {
                      "type": "string",
                      "description": "Parámetro invoiceId del path"
                }
          },
          "required": [
                "invoiceId"
          ]
    }
  },
  {
    method: 'PATCH',
    endpointTemplate: '/crm/v3/objects/invoices/{invoiceId}',
    description: 'Update',
    inputSchema: {
          "type": "object",
          "properties": {
                "invoiceId": {
                      "type": "string",
                      "description": "Parámetro invoiceId del path"
                },
                "idProperty": {
                      "type": "string",
                      "description": "The name of a property whose values are unique for this object"
                }
          },
          "required": [
                "invoiceId"
          ]
    }
  },
  {
    method: 'POST',
    endpointTemplate: '/crm/v3/objects/invoices/batch/archive',
    description: 'Archive a batch of invoices by ID',
    inputSchema: {
          "type": "object",
          "properties": {},
          "required": []
    }
  },
  {
    method: 'POST',
    endpointTemplate: '/crm/v3/objects/invoices/batch/create',
    description: 'Create a batch of invoices',
    inputSchema: {
          "type": "object",
          "properties": {},
          "required": []
    }
  },
  {
    method: 'POST',
    endpointTemplate: '/crm/v3/objects/invoices/batch/update',
    description: 'Update a batch of invoices by internal ID, or unique property values',
    inputSchema: {
          "type": "object",
          "properties": {},
          "required": []
    }
  },
  {
    method: 'GET',
    endpointTemplate: '/crm/v3/objects/invoices',
    description: 'List',
    inputSchema: {
          "type": "object",
          "properties": {
                "limit": {
                      "type": "integer",
                      "description": "The maximum number of results to display per page."
                },
                "after": {
                      "type": "string",
                      "description": "The paging cursor token of the last successfully read resource will be returned as the `paging.next.after` JSON property of a paged response containing more results."
                },
                "properties": {
                      "type": "array",
                      "description": "A comma separated list of the properties to be returned in the response. If any of the specified properties are not present on the requested object(s), they will be ignored."
                },
                "propertiesWithHistory": {
                      "type": "array",
                      "description": "A comma separated list of the properties to be returned along with their history of previous values. If any of the specified properties are not present on the requested object(s), they will be ignored. Usage of this parameter will reduce the maximum number of objects that can be read by a single request."
                },
                "associations": {
                      "type": "array",
                      "description": "A comma separated list of object types to retrieve associated IDs for. If any of the specified associations do not exist, they will be ignored."
                },
                "archived": {
                      "type": "boolean",
                      "description": "Whether to return only results that have been archived."
                }
          },
          "required": []
    }
  },
  {
    method: 'POST',
    endpointTemplate: '/crm/v3/objects/invoices',
    description: 'Create',
    inputSchema: {
          "type": "object",
          "properties": {},
          "required": []
    }
  },
  {
    method: 'POST',
    endpointTemplate: '/crm/v3/objects/invoices/batch/upsert',
    description: 'Create or update a batch of invoices by unique property values',
    inputSchema: {
          "type": "object",
          "properties": {},
          "required": []
    }
  },
  {
    method: 'POST',
    endpointTemplate: '/crm/v3/objects/invoices/search',
    description: '(API v3) POST /crm/v3/objects/invoices/search',
    inputSchema: {
          "type": "object",
          "properties": {},
          "required": []
    }
  },
  {
    method: 'GET',
    endpointTemplate: '/crm/v3/object-library/enablement',
    description: 'Read All',
    inputSchema: {
          "type": "object",
          "properties": {},
          "required": []
    }
  },
  {
    method: 'GET',
    endpointTemplate: '/crm/v3/object-library/enablement/{objectTypeId}',
    description: 'Read',
    inputSchema: {
          "type": "object",
          "properties": {
                "objectTypeId": {
                      "type": "string",
                      "description": "Parámetro objectTypeId del path"
                }
          },
          "required": [
                "objectTypeId"
          ]
    }
  }
];

// Build final tools array with metadata
interface HubSpotTool {
  name: string;
  description: string;
  inputSchema: any;
  meta: {
    method: string;
    endpointTemplate: string;
  };
}

const hubspotTools: HubSpotTool[] = toolsRaw.map((tool) => ({
  name: deterministicName(tool.method, tool.endpointTemplate),
  description: tool.description,
  inputSchema: tool.inputSchema,
  meta: {
    method: tool.method,
    endpointTemplate: tool.endpointTemplate,
  },
}));

// Function to substitute path parameters in endpoint template
function substituteEndpoint(template: string, params: Record<string, any>): string {
  let endpoint = template;

  // Replace path parameters like {objectType}, {objectId}, etc.
  Object.keys(params).forEach((key) => {
    const placeholder = `{${key}}`;
    if (endpoint.includes(placeholder)) {
      endpoint = endpoint.replace(new RegExp(placeholder, 'g'), params[key]);
    }
  });

  return endpoint;
}

// Create MCP server
const server = new Server(
  {
    name: 'hubspot-mcp-extended',
    version: '1.0.0',
  },
  {
    capabilities: {
      tools: {},
    },
  }
);

// List tools handler
server.setRequestHandler(ListToolsRequestSchema, async () => {
  return {
    tools: hubspotTools.map((tool) => ({
      name: tool.name,
      description: tool.description,
      inputSchema: tool.inputSchema,
    })),
  };
});

// Call tool handler
server.setRequestHandler(CallToolRequestSchema, async (request) => {
  const { name, arguments: args } = request.params;

  // Find tool by name
  const tool = hubspotTools.find((t) => t.name === name);
  if (!tool) {
    throw new Error(`Unknown tool: ${name}`);
  }

  if (!ACCESS_TOKEN) {
    throw new Error('HUBSPOT_ACCESS_TOKEN is required for API calls');
  }

  try {
    // Use metadata to build the request
    const { method, endpointTemplate } = tool.meta;
    const endpoint = substituteEndpoint(endpointTemplate, args as Record<string, any>);
    const fullUrl = `${HUBSPOT_API_BASE_URL}${endpoint}`;

    // Prepare request config
    const config: any = {
      method: method.toLowerCase(),
      url: fullUrl,
      headers: {
        Authorization: `Bearer ${ACCESS_TOKEN}`,
        'Content-Type': 'application/json',
      },
    };

    // Add body for POST/PATCH/PUT requests
    if (['POST', 'PATCH', 'PUT'].includes(method) && (args as any).body) {
      config.data = (args as any).body;
    }

    // Add query parameters (except path params and body)
    const queryParams: Record<string, any> = {};
    Object.keys(args as Record<string, any>).forEach((key) => {
      // Skip path parameters that were already substituted and body
      if (!endpointTemplate.includes(`{${key}}`) && key !== 'body') {
        queryParams[key] = (args as Record<string, any>)[key];
      }
    });

    if (Object.keys(queryParams).length > 0) {
      config.params = queryParams;
    }

    // Make the API request
    const response = await axios(config);

    return {
      content: [
        {
          type: 'text',
          text: JSON.stringify(response.data, null, 2),
        },
      ],
    };
  } catch (error: any) {
    const errorMessage = error.response?.data?.message || error.message || 'Unknown error';
    const errorDetails = error.response?.data || {};

    return {
      content: [
        {
          type: 'text',
          text: JSON.stringify(
            {
              error: errorMessage,
              details: errorDetails,
              status: error.response?.status,
            },
            null,
            2
          ),
        },
      ],
      isError: true,
    };
  }
});

// Start the server
async function main() {
  const transport = new StdioServerTransport();
  await server.connect(transport);
  console.error('HubSpot MCP Server running on stdio');
}

if (require.main === module) {
  main().catch((error) => {
    console.error('Failed to start server:', error);
    process.exit(1);
  });
}

// Export for validation script
export { toolsRaw, deterministicName, hubspotTools };
