#!/usr/bin/env node
/**
 * MCP Server generated from OpenAPI spec for hubspot-crm-extended-api v1.0.0
 * Generated on: 2025-09-21T14:46:13.522Z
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

// Define all HubSpot tools with raw metadata
const toolsRaw: ToolRaw[] = [
  {
    method: 'POST',
    endpointTemplate: '/crm/v3/objects/{objectType}/batch/read',
    description: 'Read a batch of objects by internal ID, or unique property values',
    inputSchema: {
      type: 'object',
      properties: {
        objectType: {
          type: 'string',
          description: 'Path parameter objectType',
        },
        inputs: {
          type: 'array',
          description: 'Array of objects to read',
          items: {
            type: 'object',
            properties: {
              id: {
                type: 'string',
                description: 'The internal ID of the object to read',
              },
            },
            required: ['id'],
          },
        },
        properties: {
          type: 'array',
          items: { type: 'string' },
          description: 'A list of property names to include in the response',
        },
      },
      required: ['objectType', 'inputs'],
    },
  },
  {
    method: 'GET',
    endpointTemplate: '/crm/v3/objects/{objectType}/{objectId}',
    description: 'Read',
    inputSchema: {
      type: 'object',
      properties: {
        objectType: {
          type: 'string',
          description: 'Path parameter objectType',
        },
        objectId: {
          type: 'string',
          description: 'Path parameter objectId',
        },
      },
      required: ['objectType', 'objectId'],
    },
  },
  {
    method: 'DELETE',
    endpointTemplate: '/crm/v3/objects/{objectType}/{objectId}',
    description: 'Archive',
    inputSchema: {
      type: 'object',
      properties: {
        objectType: {
          type: 'string',
          description: 'Path parameter objectType',
        },
        objectId: {
          type: 'string',
          description: 'Path parameter objectId',
        },
      },
      required: ['objectType', 'objectId'],
    },
  },
  {
    method: 'PATCH',
    endpointTemplate: '/crm/v3/objects/{objectType}/{objectId}',
    description: 'Update',
    inputSchema: {
      type: 'object',
      properties: {
        objectType: {
          type: 'string',
          description: 'Path parameter objectType',
        },
        objectId: {
          type: 'string',
          description: 'Path parameter objectId',
        },
      },
      required: ['objectType', 'objectId'],
    },
  },
  {
    method: 'POST',
    endpointTemplate: '/crm/v3/objects/{objectType}/merge',
    description: 'Merge two objects with same type',
    inputSchema: {
      type: 'object',
      properties: {
        objectType: {
          type: 'string',
          description: 'Path parameter objectType',
        },
      },
      required: ['objectType'],
    },
  },
  {
    method: 'POST',
    endpointTemplate: '/crm/v3/objects/{objectType}/batch/archive',
    description: 'Archive a batch of objects by ID',
    inputSchema: {
      type: 'object',
      properties: {
        objectType: {
          type: 'string',
          description: 'Path parameter objectType',
        },
        inputs: {
          type: 'array',
          description: 'Array of objects to archive',
          items: {
            type: 'object',
            properties: {
              id: {
                type: 'string',
                description: 'The internal ID of the object to archive',
              },
            },
            required: ['id'],
          },
        },
      },
      required: ['objectType', 'inputs'],
    },
  },
  {
    method: 'PUT',
    endpointTemplate:
      '/crm/v3/objects/{objectType}/{objectId}/associations/{toObjectType}/{toObjectId}/{associationType}',
    description: 'Associate an object with another object',
    inputSchema: {
      type: 'object',
      properties: {
        objectType: {
          type: 'string',
          description: 'Path parameter objectType',
        },
        objectId: {
          type: 'string',
          description: 'Path parameter objectId',
        },
        toObjectType: {
          type: 'string',
          description: 'Path parameter toObjectType',
        },
        toObjectId: {
          type: 'string',
          description: 'Path parameter toObjectId',
        },
        associationType: {
          type: 'string',
          description: 'Path parameter associationType',
        },
      },
      required: ['objectType', 'objectId', 'toObjectType', 'toObjectId', 'associationType'],
    },
  },
  {
    method: 'DELETE',
    endpointTemplate:
      '/crm/v3/objects/{objectType}/{objectId}/associations/{toObjectType}/{toObjectId}/{associationType}',
    description: 'Remove an association between two objects',
    inputSchema: {
      type: 'object',
      properties: {
        objectType: {
          type: 'string',
          description: 'Path parameter objectType',
        },
        objectId: {
          type: 'string',
          description: 'Path parameter objectId',
        },
        toObjectType: {
          type: 'string',
          description: 'Path parameter toObjectType',
        },
        toObjectId: {
          type: 'string',
          description: 'Path parameter toObjectId',
        },
        associationType: {
          type: 'string',
          description: 'Path parameter associationType',
        },
      },
      required: ['objectType', 'objectId', 'toObjectType', 'toObjectId', 'associationType'],
    },
  },
  {
    method: 'GET',
    endpointTemplate: '/crm/v3/objects/{objectType}/{objectId}/associations/{toObjectType}',
    description: 'List associations of an object by type',
    inputSchema: {
      type: 'object',
      properties: {
        objectType: {
          type: 'string',
          description: 'Path parameter objectType',
        },
        objectId: {
          type: 'string',
          description: 'Path parameter objectId',
        },
        toObjectType: {
          type: 'string',
          description: 'Path parameter toObjectType',
        },
      },
      required: ['objectType', 'objectId', 'toObjectType'],
    },
  },
  {
    method: 'POST',
    endpointTemplate: '/crm/v3/objects/{objectType}/batch/create',
    description: 'Create a batch of objects',
    inputSchema: {
      type: 'object',
      properties: {
        objectType: {
          type: 'string',
          description: 'Path parameter objectType',
        },
        inputs: {
          type: 'array',
          description: 'Array of objects to create',
          items: {
            type: 'object',
            properties: {
              properties: {
                type: 'object',
                description: 'Object properties to set',
                additionalProperties: true,
              },
            },
            required: ['properties'],
          },
        },
      },
      required: ['objectType', 'inputs'],
    },
  },
  {
    method: 'POST',
    endpointTemplate: '/crm/v3/objects/{objectType}/batch/update',
    description: 'Update a batch of objects by internal ID, or unique property values',
    inputSchema: {
      type: 'object',
      properties: {
        objectType: {
          type: 'string',
          description: 'Path parameter objectType',
        },
        inputs: {
          type: 'array',
          description: 'Array of objects to update',
          items: {
            type: 'object',
            properties: {
              id: {
                type: 'string',
                description: 'The internal ID of the object to update',
              },
              properties: {
                type: 'object',
                description: 'Object properties to update',
                additionalProperties: true,
              },
            },
            required: ['id', 'properties'],
          },
        },
      },
      required: ['objectType', 'inputs'],
    },
  },
  {
    method: 'POST',
    endpointTemplate: '/crm/v3/objects/{objectType}/gdpr-delete',
    description: 'GDPR DELETE',
    inputSchema: {
      type: 'object',
      properties: {
        objectType: {
          type: 'string',
          description: 'Path parameter objectType',
        },
      },
      required: ['objectType'],
    },
  },
  {
    method: 'POST',
    endpointTemplate: '/crm/v3/objects/{objectType}/batch/upsert',
    description: 'Create or update a batch of objects by unique property values',
    inputSchema: {
      type: 'object',
      properties: {
        objectType: {
          type: 'string',
          description: 'Path parameter objectType',
        },
        inputs: {
          type: 'array',
          description: 'Array of objects to create or update',
          items: {
            type: 'object',
            properties: {
              properties: {
                type: 'object',
                description: 'Object properties to set',
                additionalProperties: true,
              },
              idProperty: {
                type: 'string',
                description: 'Property name to use as unique identifier',
              },
            },
            required: ['properties'],
          },
        },
      },
      required: ['objectType', 'inputs'],
    },
  },
  {
    method: 'GET',
    endpointTemplate: '/crm/v3/objects/{objectType}',
    description: 'List',
    inputSchema: {
      type: 'object',
      properties: {
        objectType: {
          type: 'string',
          description: 'Path parameter objectType',
        },
      },
      required: ['objectType'],
    },
  },
  {
    method: 'POST',
    endpointTemplate: '/crm/v3/objects/{objectType}',
    description: 'Create',
    inputSchema: {
      type: 'object',
      properties: {
        objectType: {
          type: 'string',
          description: 'Path parameter objectType',
        },
      },
      required: ['objectType'],
    },
  },
  {
    method: 'POST',
    endpointTemplate: '/crm/v3/objects/{objectType}/search',
    description: '(API v3) POST /crm/v3/objects/{objectType}/search - Advanced search with filters',
    inputSchema: {
      type: 'object',
      properties: {
        objectType: {
          type: 'string',
          description: 'Path parameter objectType',
        },
        query: {
          type: 'string',
          description: 'The search query string, up to 3000 characters.',
        },
        limit: {
          type: 'integer',
          description: 'The maximum results to return, up to 200 objects.',
        },
        after: {
          type: 'string',
          description: 'A paging cursor token for retrieving subsequent pages.',
        },
        sorts: {
          type: 'array',
          items: { type: 'string' },
          description: 'Specifies sorting order based on object properties.',
        },
        properties: {
          type: 'array',
          items: { type: 'string' },
          description: 'A list of property names to include in the response.',
        },
        filterGroups: {
          type: 'array',
          description: 'Up to 6 groups of filters defining additional query criteria.',
          items: {
            type: 'object',
            properties: {
              filters: {
                type: 'array',
                items: {
                  type: 'object',
                  properties: {
                    propertyName: {
                      type: 'string',
                      description: 'The name of the property to apply the filter to.',
                    },
                    operator: {
                      type: 'string',
                      enum: [
                        'EQ',
                        'NEQ',
                        'LT',
                        'LTE',
                        'GT',
                        'GTE',
                        'BETWEEN',
                        'IN',
                        'NOT_IN',
                        'HAS_PROPERTY',
                        'NOT_HAS_PROPERTY',
                        'CONTAINS_TOKEN',
                        'NOT_CONTAINS_TOKEN',
                      ],
                      description: 'The filter operator.',
                    },
                    value: {
                      type: 'string',
                      description: 'The value to match against the property.',
                    },
                    values: {
                      type: 'array',
                      items: { type: 'string' },
                      description:
                        'The values to match against the property (for IN/NOT_IN operators).',
                    },
                    highValue: {
                      type: 'string',
                      description: 'The upper boundary value when using ranged-based filters.',
                    },
                  },
                  required: ['propertyName', 'operator'],
                },
              },
            },
            required: ['filters'],
          },
        },
      },
      required: ['objectType'],
    },
  },
  {
    method: 'POST',
    endpointTemplate: '/crm/v3/associations/{fromObjectType}/{toObjectType}/batch/create',
    description: 'Create a batch of associations',
    inputSchema: {
      type: 'object',
      properties: {
        fromObjectType: {
          type: 'string',
          description: 'Path parameter fromObjectType',
        },
        toObjectType: {
          type: 'string',
          description: 'Path parameter toObjectType',
        },
        inputs: {
          type: 'array',
          description: 'Array of associations to create',
          items: {
            type: 'object',
            properties: {
              from: {
                type: 'object',
                properties: {
                  id: {
                    type: 'string',
                    description: 'The ID of the source object',
                  },
                },
                required: ['id'],
              },
              to: {
                type: 'object',
                properties: {
                  id: {
                    type: 'string',
                    description: 'The ID of the target object',
                  },
                },
                required: ['id'],
              },
              type: {
                type: 'string',
                description: 'The association type',
              },
            },
            required: ['from', 'to', 'type'],
          },
        },
      },
      required: ['fromObjectType', 'toObjectType', 'inputs'],
    },
  },
  {
    method: 'POST',
    endpointTemplate: '/crm/v3/associations/{fromObjectType}/{toObjectType}/batch/read',
    description: 'Read a batch of associations',
    inputSchema: {
      type: 'object',
      properties: {
        fromObjectType: {
          type: 'string',
          description: 'Path parameter fromObjectType',
        },
        toObjectType: {
          type: 'string',
          description: 'Path parameter toObjectType',
        },
      },
      required: ['fromObjectType', 'toObjectType'],
    },
  },
  {
    method: 'POST',
    endpointTemplate: '/crm/v3/associations/{fromObjectType}/{toObjectType}/batch/archive',
    description: 'Archive a batch of associations',
    inputSchema: {
      type: 'object',
      properties: {
        fromObjectType: {
          type: 'string',
          description: 'Path parameter fromObjectType',
        },
        toObjectType: {
          type: 'string',
          description: 'Path parameter toObjectType',
        },
        inputs: {
          type: 'array',
          description: 'Array of associations to archive',
          items: {
            type: 'object',
            properties: {
              from: {
                type: 'object',
                properties: {
                  id: {
                    type: 'string',
                    description: 'The ID of the source object',
                  },
                },
                required: ['id'],
              },
              to: {
                type: 'object',
                properties: {
                  id: {
                    type: 'string',
                    description: 'The ID of the target object',
                  },
                },
                required: ['id'],
              },
              type: {
                type: 'string',
                description: 'The association type',
              },
            },
            required: ['from', 'to', 'type'],
          },
        },
      },
      required: ['fromObjectType', 'toObjectType', 'inputs'],
    },
  },
  {
    method: 'POST',
    endpointTemplate: '/crm/objects/v4/{objectType}/batch/upsert',
    description: 'Create or update a batch of objects by unique property values',
    inputSchema: {
      type: 'object',
      properties: {
        objectType: {
          type: 'string',
          description: 'Path parameter objectType',
        },
        inputs: {
          type: 'array',
          description: 'Array of objects to create or update',
          items: {
            type: 'object',
            properties: {
              properties: {
                type: 'object',
                description: 'Object properties to set',
                additionalProperties: true,
              },
              idProperty: {
                type: 'string',
                description: 'Property name to use as unique identifier',
              },
            },
            required: ['properties'],
          },
        },
      },
      required: ['objectType', 'inputs'],
    },
  },
  {
    method: 'POST',
    endpointTemplate: '/crm/v4/objects/{objectType}/gdpr-delete',
    description: 'GDPR DELETE',
    inputSchema: {
      type: 'object',
      properties: {
        objectType: {
          type: 'string',
          description: 'Path parameter objectType',
        },
      },
      required: ['objectType'],
    },
  },
  {
    method: 'POST',
    endpointTemplate:
      '/crm/v4/associations/definitions/configurations/{fromObjectType}/{toObjectType}/batch/purge',
    description: 'Delete',
    inputSchema: {
      type: 'object',
      properties: {
        fromObjectType: {
          type: 'string',
          description: 'Path parameter fromObjectType',
        },
        toObjectType: {
          type: 'string',
          description: 'Path parameter toObjectType',
        },
      },
      required: ['fromObjectType', 'toObjectType'],
    },
  },
  {
    method: 'POST',
    endpointTemplate: '/crm/v4/objects/{objectType}/batch/read',
    description: 'Read a batch of objects by internal ID, or unique property values',
    inputSchema: {
      type: 'object',
      properties: {
        objectType: {
          type: 'string',
          description: 'Path parameter objectType',
        },
        inputs: {
          type: 'array',
          description: 'Array of objects to read',
          items: {
            type: 'object',
            properties: {
              id: {
                type: 'string',
                description: 'The internal ID of the object to read',
              },
            },
            required: ['id'],
          },
        },
        properties: {
          type: 'array',
          items: { type: 'string' },
          description: 'A list of property names to include in the response',
        },
      },
      required: ['objectType', 'inputs'],
    },
  },
  {
    method: 'GET',
    endpointTemplate: '/crm/v4/objects/{objectType}/{objectId}',
    description: 'Read',
    inputSchema: {
      type: 'object',
      properties: {
        objectType: {
          type: 'string',
          description: 'Path parameter objectType',
        },
        objectId: {
          type: 'string',
          description: 'Path parameter objectId',
        },
      },
      required: ['objectType', 'objectId'],
    },
  },
  {
    method: 'DELETE',
    endpointTemplate: '/crm/v4/objects/{objectType}/{objectId}',
    description: 'Archive',
    inputSchema: {
      type: 'object',
      properties: {
        objectType: {
          type: 'string',
          description: 'Path parameter objectType',
        },
        objectId: {
          type: 'string',
          description: 'Path parameter objectId',
        },
      },
      required: ['objectType', 'objectId'],
    },
  },
  {
    method: 'PATCH',
    endpointTemplate: '/crm/v4/objects/{objectType}/{objectId}',
    description: 'Update',
    inputSchema: {
      type: 'object',
      properties: {
        objectType: {
          type: 'string',
          description: 'Path parameter objectType',
        },
        objectId: {
          type: 'string',
          description: 'Path parameter objectId',
        },
      },
      required: ['objectType', 'objectId'],
    },
  },
  {
    method: 'POST',
    endpointTemplate: '/crm/objects/v4/{objectType}/merge',
    description: 'Merge two objects with same type',
    inputSchema: {
      type: 'object',
      properties: {
        objectType: {
          type: 'string',
          description: 'Path parameter objectType',
        },
      },
      required: ['objectType'],
    },
  },
  {
    method: 'POST',
    endpointTemplate: '/crm/v4/associations/{fromObjectType}/{toObjectType}/batch/create',
    description: 'Create',
    inputSchema: {
      type: 'object',
      properties: {
        fromObjectType: {
          type: 'string',
          description: 'Path parameter fromObjectType',
        },
        toObjectType: {
          type: 'string',
          description: 'Path parameter toObjectType',
        },
      },
      required: ['fromObjectType', 'toObjectType'],
    },
  },
  {
    method: 'POST',
    endpointTemplate: '/crm/v4/associations/{fromObjectType}/{toObjectType}/batch/archive',
    description: 'Delete',
    inputSchema: {
      type: 'object',
      properties: {
        fromObjectType: {
          type: 'string',
          description: 'Path parameter fromObjectType',
        },
        toObjectType: {
          type: 'string',
          description: 'Path parameter toObjectType',
        },
      },
      required: ['fromObjectType', 'toObjectType'],
    },
  },
  {
    method: 'POST',
    endpointTemplate: '/crm/v4/associations/usage/high-usage-report/{userId}',
    description: 'Report',
    inputSchema: {
      type: 'object',
      properties: {
        userId: {
          type: 'string',
          description: 'Path parameter userId',
        },
      },
      required: ['userId'],
    },
  },
  {
    method: 'POST',
    endpointTemplate: '/crm/v4/associations/{fromObjectType}/{toObjectType}/batch/labels/archive',
    description: 'Delete Specific Labels',
    inputSchema: {
      type: 'object',
      properties: {
        fromObjectType: {
          type: 'string',
          description: 'Path parameter fromObjectType',
        },
        toObjectType: {
          type: 'string',
          description: 'Path parameter toObjectType',
        },
      },
      required: ['fromObjectType', 'toObjectType'],
    },
  },
  {
    method: 'POST',
    endpointTemplate: '/crm/v4/associations/{fromObjectType}/{toObjectType}/batch/read',
    description: 'Read',
    inputSchema: {
      type: 'object',
      properties: {
        fromObjectType: {
          type: 'string',
          description: 'Path parameter fromObjectType',
        },
        toObjectType: {
          type: 'string',
          description: 'Path parameter toObjectType',
        },
      },
      required: ['fromObjectType', 'toObjectType'],
    },
  },
  {
    method: 'PUT',
    endpointTemplate:
      '/crm/v4/objects/{fromObjectType}/{fromObjectId}/associations/default/{toObjectType}/{toObjectId}',
    description: 'Create Default',
    inputSchema: {
      type: 'object',
      properties: {
        fromObjectType: {
          type: 'string',
          description: 'Path parameter fromObjectType',
        },
        fromObjectId: {
          type: 'string',
          description: 'Path parameter fromObjectId',
        },
        toObjectType: {
          type: 'string',
          description: 'Path parameter toObjectType',
        },
        toObjectId: {
          type: 'string',
          description: 'Path parameter toObjectId',
        },
      },
      required: ['fromObjectType', 'fromObjectId', 'toObjectType', 'toObjectId'],
    },
  },
  {
    method: 'GET',
    endpointTemplate: '/crm/v4/objects/{objectType}',
    description: 'List',
    inputSchema: {
      type: 'object',
      properties: {
        objectType: {
          type: 'string',
          description: 'Path parameter objectType',
        },
      },
      required: ['objectType'],
    },
  },
  {
    method: 'POST',
    endpointTemplate: '/crm/v4/objects/{objectType}',
    description: 'Create',
    inputSchema: {
      type: 'object',
      properties: {
        objectType: {
          type: 'string',
          description: 'Path parameter objectType',
        },
      },
      required: ['objectType'],
    },
  },
  {
    method: 'POST',
    endpointTemplate: '/crm/v4/objects/{objectType}/batch/update',
    description: 'Update a batch of objects by internal ID, or unique property values',
    inputSchema: {
      type: 'object',
      properties: {
        objectType: {
          type: 'string',
          description: 'Path parameter objectType',
        },
        inputs: {
          type: 'array',
          description: 'Array of objects to update',
          items: {
            type: 'object',
            properties: {
              id: {
                type: 'string',
                description: 'The internal ID of the object to update',
              },
              properties: {
                type: 'object',
                description: 'Object properties to update',
                additionalProperties: true,
              },
            },
            required: ['id', 'properties'],
          },
        },
      },
      required: ['objectType', 'inputs'],
    },
  },
  {
    method: 'POST',
    endpointTemplate:
      '/crm/v4/associations/{fromObjectType}/{toObjectType}/batch/associate/default',
    description: ' Create Default Associations',
    inputSchema: {
      type: 'object',
      properties: {
        fromObjectType: {
          type: 'string',
          description: 'Path parameter fromObjectType',
        },
        toObjectType: {
          type: 'string',
          description: 'Path parameter toObjectType',
        },
      },
      required: ['fromObjectType', 'toObjectType'],
    },
  },
  {
    method: 'POST',
    endpointTemplate: '/crm/v4/objects/{objectType}/batch/create',
    description: 'Create a batch of objects',
    inputSchema: {
      type: 'object',
      properties: {
        objectType: {
          type: 'string',
          description: 'Path parameter objectType',
        },
        inputs: {
          type: 'array',
          description: 'Array of objects to create',
          items: {
            type: 'object',
            properties: {
              properties: {
                type: 'object',
                description: 'Object properties to set',
                additionalProperties: true,
              },
            },
            required: ['properties'],
          },
        },
      },
      required: ['objectType', 'inputs'],
    },
  },
  {
    method: 'POST',
    endpointTemplate:
      '/crm/v4/associations/definitions/configurations/{fromObjectType}/{toObjectType}/batch/create',
    description: 'Create',
    inputSchema: {
      type: 'object',
      properties: {
        fromObjectType: {
          type: 'string',
          description: 'Path parameter fromObjectType',
        },
        toObjectType: {
          type: 'string',
          description: 'Path parameter toObjectType',
        },
      },
      required: ['fromObjectType', 'toObjectType'],
    },
  },
  {
    method: 'POST',
    endpointTemplate: '/crm/v4/objects/{objectType}/batch/archive',
    description: 'Archive a batch of objects by ID',
    inputSchema: {
      type: 'object',
      properties: {
        objectType: {
          type: 'string',
          description: 'Path parameter objectType',
        },
      },
      required: ['objectType'],
    },
  },
  {
    method: 'DELETE',
    endpointTemplate:
      '/crm/v4/associations/{fromObjectType}/{toObjectType}/labels/{associationTypeId}',
    description: 'Delete',
    inputSchema: {
      type: 'object',
      properties: {
        fromObjectType: {
          type: 'string',
          description: 'Path parameter fromObjectType',
        },
        toObjectType: {
          type: 'string',
          description: 'Path parameter toObjectType',
        },
        associationTypeId: {
          type: 'string',
          description: 'Path parameter associationTypeId',
        },
      },
      required: ['fromObjectType', 'toObjectType', 'associationTypeId'],
    },
  },
  {
    method: 'GET',
    endpointTemplate: '/crm/v4/associations/definitions/configurations/all',
    description: 'Read All',
    inputSchema: {
      type: 'object',
      properties: {},
      required: [],
    },
  },
  {
    method: 'PUT',
    endpointTemplate:
      '/crm/v4/objects/{objectType}/{objectId}/associations/{toObjectType}/{toObjectId}',
    description: 'Create',
    inputSchema: {
      type: 'object',
      properties: {
        objectType: {
          type: 'string',
          description: 'Path parameter objectType',
        },
        objectId: {
          type: 'string',
          description: 'Path parameter objectId',
        },
        toObjectType: {
          type: 'string',
          description: 'Path parameter toObjectType',
        },
        toObjectId: {
          type: 'string',
          description: 'Path parameter toObjectId',
        },
      },
      required: ['objectType', 'objectId', 'toObjectType', 'toObjectId'],
    },
  },
  {
    method: 'DELETE',
    endpointTemplate:
      '/crm/v4/objects/{objectType}/{objectId}/associations/{toObjectType}/{toObjectId}',
    description: 'Delete',
    inputSchema: {
      type: 'object',
      properties: {
        objectType: {
          type: 'string',
          description: 'Path parameter objectType',
        },
        objectId: {
          type: 'string',
          description: 'Path parameter objectId',
        },
        toObjectType: {
          type: 'string',
          description: 'Path parameter toObjectType',
        },
        toObjectId: {
          type: 'string',
          description: 'Path parameter toObjectId',
        },
      },
      required: ['objectType', 'objectId', 'toObjectType', 'toObjectId'],
    },
  },
  {
    method: 'GET',
    endpointTemplate:
      '/crm/v4/associations/definitions/configurations/{fromObjectType}/{toObjectType}',
    description: 'Read',
    inputSchema: {
      type: 'object',
      properties: {
        fromObjectType: {
          type: 'string',
          description: 'Path parameter fromObjectType',
        },
        toObjectType: {
          type: 'string',
          description: 'Path parameter toObjectType',
        },
      },
      required: ['fromObjectType', 'toObjectType'],
    },
  },
  {
    method: 'GET',
    endpointTemplate: '/crm/v4/objects/{objectType}/{objectId}/associations/{toObjectType}',
    description: 'List',
    inputSchema: {
      type: 'object',
      properties: {
        objectType: {
          type: 'string',
          description: 'Path parameter objectType',
        },
        objectId: {
          type: 'string',
          description: 'Path parameter objectId',
        },
        toObjectType: {
          type: 'string',
          description: 'Path parameter toObjectType',
        },
      },
      required: ['objectType', 'objectId', 'toObjectType'],
    },
  },
  {
    method: 'GET',
    endpointTemplate: '/crm/v4/associations/{fromObjectType}/{toObjectType}/labels',
    description: 'Read',
    inputSchema: {
      type: 'object',
      properties: {
        fromObjectType: {
          type: 'string',
          description: 'Path parameter fromObjectType',
        },
        toObjectType: {
          type: 'string',
          description: 'Path parameter toObjectType',
        },
      },
      required: ['fromObjectType', 'toObjectType'],
    },
  },
  {
    method: 'PUT',
    endpointTemplate: '/crm/v4/associations/{fromObjectType}/{toObjectType}/labels',
    description: 'Update',
    inputSchema: {
      type: 'object',
      properties: {
        fromObjectType: {
          type: 'string',
          description: 'Path parameter fromObjectType',
        },
        toObjectType: {
          type: 'string',
          description: 'Path parameter toObjectType',
        },
      },
      required: ['fromObjectType', 'toObjectType'],
    },
  },
  {
    method: 'POST',
    endpointTemplate: '/crm/v4/associations/{fromObjectType}/{toObjectType}/labels',
    description: 'Create',
    inputSchema: {
      type: 'object',
      properties: {
        fromObjectType: {
          type: 'string',
          description: 'Path parameter fromObjectType',
        },
        toObjectType: {
          type: 'string',
          description: 'Path parameter toObjectType',
        },
      },
      required: ['fromObjectType', 'toObjectType'],
    },
  },
  {
    method: 'POST',
    endpointTemplate:
      '/crm/v4/associations/definitions/configurations/{fromObjectType}/{toObjectType}/batch/update',
    description: 'Update',
    inputSchema: {
      type: 'object',
      properties: {
        fromObjectType: {
          type: 'string',
          description: 'Path parameter fromObjectType',
        },
        toObjectType: {
          type: 'string',
          description: 'Path parameter toObjectType',
        },
      },
      required: ['fromObjectType', 'toObjectType'],
    },
  },
  {
    method: 'GET',
    endpointTemplate: '/crm-object-schemas/v3/schemas',
    description: 'Get all schemas',
    inputSchema: {
      type: 'object',
      properties: {
        archived: {
          type: 'boolean',
          description: 'Whether to return only results that have been archived.',
        },
      },
      required: [],
    },
  },
  {
    method: 'POST',
    endpointTemplate: '/crm-object-schemas/v3/schemas',
    description: 'Create a new schema',
    inputSchema: {
      type: 'object',
      properties: {},
      required: [],
    },
  },
  {
    method: 'GET',
    endpointTemplate: '/crm-object-schemas/v3/schemas/{objectType}',
    description: 'Get an existing schema',
    inputSchema: {
      type: 'object',
      properties: {
        objectType: {
          type: 'string',
          description: 'Path parameter objectType',
        },
      },
      required: ['objectType'],
    },
  },
  {
    method: 'DELETE',
    endpointTemplate: '/crm-object-schemas/v3/schemas/{objectType}',
    description: 'Delete a schema',
    inputSchema: {
      type: 'object',
      properties: {
        objectType: {
          type: 'string',
          description: 'Path parameter objectType',
        },
        archived: {
          type: 'boolean',
          description: 'Whether to return only results that have been archived.',
        },
      },
      required: ['objectType'],
    },
  },
  {
    method: 'PATCH',
    endpointTemplate: '/crm-object-schemas/v3/schemas/{objectType}',
    description: 'Update a schema',
    inputSchema: {
      type: 'object',
      properties: {
        objectType: {
          type: 'string',
          description: 'Path parameter objectType',
        },
      },
      required: ['objectType'],
    },
  },
  {
    method: 'POST',
    endpointTemplate: '/crm-object-schemas/v3/schemas/{objectType}/associations',
    description: 'Create an association',
    inputSchema: {
      type: 'object',
      properties: {
        objectType: {
          type: 'string',
          description: 'Path parameter objectType',
        },
      },
      required: ['objectType'],
    },
  },
  {
    method: 'DELETE',
    endpointTemplate:
      '/crm-object-schemas/v3/schemas/{objectType}/associations/{associationIdentifier}',
    description: 'Remove an association',
    inputSchema: {
      type: 'object',
      properties: {
        objectType: {
          type: 'string',
          description: 'Path parameter objectType',
        },
        associationIdentifier: {
          type: 'string',
          description: 'Path parameter associationIdentifier',
        },
      },
      required: ['objectType', 'associationIdentifier'],
    },
  },
  {
    method: 'POST',
    endpointTemplate: '/crm/v3/objects/quotes/batch/read',
    description: 'Read a batch of quotes by internal ID, or unique property values',
    inputSchema: {
      type: 'object',
      properties: {
        archived: {
          type: 'boolean',
          description: 'Whether to return only results that have been archived.',
        },
      },
      required: [],
    },
  },
  {
    method: 'GET',
    endpointTemplate: '/crm/v3/objects/quotes/{quoteId}',
    description: 'Read',
    inputSchema: {
      type: 'object',
      properties: {
        quoteId: {
          type: 'string',
          description: 'Path parameter quoteId',
        },
        properties: {
          type: 'array',
          description:
            'A comma separated list of the properties to be returned in the response. If any of the specified properties are not present on the requested object(s), they will be ignored.',
        },
        propertiesWithHistory: {
          type: 'array',
          description:
            'A comma separated list of the properties to be returned along with their history of previous values. If any of the specified properties are not present on the requested object(s), they will be ignored.',
        },
        associations: {
          type: 'array',
          description:
            'A comma separated list of object types to retrieve associated IDs for. If any of the specified associations do not exist, they will be ignored.',
        },
        archived: {
          type: 'boolean',
          description: 'Whether to return only results that have been archived.',
        },
        idProperty: {
          type: 'string',
          description: 'The name of a property whose values are unique for this object',
        },
      },
      required: ['quoteId'],
    },
  },
  {
    method: 'DELETE',
    endpointTemplate: '/crm/v3/objects/quotes/{quoteId}',
    description: 'Archive',
    inputSchema: {
      type: 'object',
      properties: {
        quoteId: {
          type: 'string',
          description: 'Path parameter quoteId',
        },
      },
      required: ['quoteId'],
    },
  },
  {
    method: 'PATCH',
    endpointTemplate: '/crm/v3/objects/quotes/{quoteId}',
    description: 'Update',
    inputSchema: {
      type: 'object',
      properties: {
        quoteId: {
          type: 'string',
          description: 'Path parameter quoteId',
        },
        idProperty: {
          type: 'string',
          description: 'The name of a property whose values are unique for this object',
        },
      },
      required: ['quoteId'],
    },
  },
  {
    method: 'POST',
    endpointTemplate: '/crm/v3/objects/quotes/batch/archive',
    description: 'Archive a batch of quotes by ID',
    inputSchema: {
      type: 'object',
      properties: {},
      required: [],
    },
  },
  {
    method: 'POST',
    endpointTemplate: '/crm/v3/objects/quotes/batch/create',
    description: 'Create a batch of quotes',
    inputSchema: {
      type: 'object',
      properties: {
        inputs: {
          type: 'array',
          description: 'Array of quotes to create',
          items: {
            type: 'object',
            properties: {
              properties: {
                type: 'object',
                description: 'Quote properties to set',
                additionalProperties: true,
              },
            },
            required: ['properties'],
          },
        },
      },
      required: ['inputs'],
    },
  },
  {
    method: 'POST',
    endpointTemplate: '/crm/v3/objects/quotes/batch/update',
    description: 'Update a batch of quotes by internal ID, or unique property values',
    inputSchema: {
      type: 'object',
      properties: {
        inputs: {
          type: 'array',
          description: 'Array of quotes to update',
          items: {
            type: 'object',
            properties: {
              id: {
                type: 'string',
                description: 'The internal ID of the quote to update',
              },
              properties: {
                type: 'object',
                description: 'Quote properties to update',
                additionalProperties: true,
              },
            },
            required: ['id', 'properties'],
          },
        },
      },
      required: ['inputs'],
    },
  },
  {
    method: 'GET',
    endpointTemplate: '/crm/v3/objects/quotes',
    description: 'List',
    inputSchema: {
      type: 'object',
      properties: {
        limit: {
          type: 'integer',
          description: 'The maximum number of results to display per page.',
        },
        after: {
          type: 'string',
          description:
            'The paging cursor token of the last successfully read resource will be returned as the `paging.next.after` JSON property of a paged response containing more results.',
        },
        properties: {
          type: 'array',
          description:
            'A comma separated list of the properties to be returned in the response. If any of the specified properties are not present on the requested object(s), they will be ignored.',
        },
        propertiesWithHistory: {
          type: 'array',
          description:
            'A comma separated list of the properties to be returned along with their history of previous values. If any of the specified properties are not present on the requested object(s), they will be ignored. Usage of this parameter will reduce the maximum number of objects that can be read by a single request.',
        },
        associations: {
          type: 'array',
          description:
            'A comma separated list of object types to retrieve associated IDs for. If any of the specified associations do not exist, they will be ignored.',
        },
        archived: {
          type: 'boolean',
          description: 'Whether to return only results that have been archived.',
        },
      },
      required: [],
    },
  },
  {
    method: 'POST',
    endpointTemplate: '/crm/v3/objects/quotes',
    description: 'Create',
    inputSchema: {
      type: 'object',
      properties: {},
      required: [],
    },
  },
  {
    method: 'POST',
    endpointTemplate: '/crm/v3/objects/quotes/batch/upsert',
    description: 'Create or update a batch of quotes by unique property values',
    inputSchema: {
      type: 'object',
      properties: {},
      required: [],
    },
  },
  {
    method: 'POST',
    endpointTemplate: '/crm/v3/objects/quotes/search',
    description: '(API v3) POST /crm/v3/objects/quotes/search',
    inputSchema: {
      type: 'object',
      properties: {
        query: {
          type: 'string',
          description: 'The search query string, up to 3000 characters.',
        },
        limit: {
          type: 'integer',
          description: 'The maximum results to return, up to 200 objects.',
        },
        after: {
          type: 'string',
          description: 'A paging cursor token for retrieving subsequent pages.',
        },
        sorts: {
          type: 'array',
          items: { type: 'string' },
          description: 'Specifies sorting order based on object properties.',
        },
        properties: {
          type: 'array',
          items: { type: 'string' },
          description: 'A list of property names to include in the response.',
        },
        filterGroups: {
          type: 'array',
          description: 'Up to 6 groups of filters defining additional query criteria.',
          items: {
            type: 'object',
            properties: {
              filters: {
                type: 'array',
                items: {
                  type: 'object',
                  properties: {
                    propertyName: {
                      type: 'string',
                      description: 'The name of the property to apply the filter to.',
                    },
                    operator: {
                      type: 'string',
                      enum: [
                        'EQ',
                        'NEQ',
                        'LT',
                        'LTE',
                        'GT',
                        'GTE',
                        'BETWEEN',
                        'IN',
                        'NOT_IN',
                        'HAS_PROPERTY',
                        'NOT_HAS_PROPERTY',
                        'CONTAINS_TOKEN',
                        'NOT_CONTAINS_TOKEN',
                      ],
                      description: 'The filter operator.',
                    },
                    value: {
                      type: 'string',
                      description: 'The value to match against the property.',
                    },
                    values: {
                      type: 'array',
                      items: { type: 'string' },
                      description:
                        'The values to match against the property (for IN/NOT_IN operators).',
                    },
                    highValue: {
                      type: 'string',
                      description: 'The upper boundary value when using ranged-based filters.',
                    },
                  },
                  required: ['propertyName', 'operator'],
                },
              },
            },
            required: ['filters'],
          },
        },
      },
      required: [],
    },
  },
  {
    method: 'GET',
    endpointTemplate: '/crm/v3/associations/{fromObjectType}/{toObjectType}/types',
    description: 'List association types',
    inputSchema: {
      type: 'object',
      properties: {
        fromObjectType: {
          type: 'string',
          description: 'Path parameter fromObjectType',
        },
        toObjectType: {
          type: 'string',
          description: 'Path parameter toObjectType',
        },
      },
      required: ['fromObjectType', 'toObjectType'],
    },
  },
  {
    method: 'POST',
    endpointTemplate: '/crm/v3/properties/{objectType}/batch/archive',
    description: 'Archive a batch of properties',
    inputSchema: {
      type: 'object',
      properties: {
        objectType: {
          type: 'string',
          description: 'Path parameter objectType',
        },
      },
      required: ['objectType'],
    },
  },
  {
    method: 'GET',
    endpointTemplate: '/crm/v3/properties/{objectType}/groups/{groupName}',
    description: 'Read a property group',
    inputSchema: {
      type: 'object',
      properties: {
        objectType: {
          type: 'string',
          description: 'Path parameter objectType',
        },
        groupName: {
          type: 'string',
          description: 'Path parameter groupName',
        },
      },
      required: ['objectType', 'groupName'],
    },
  },
  {
    method: 'DELETE',
    endpointTemplate: '/crm/v3/properties/{objectType}/groups/{groupName}',
    description: 'Archive a property group',
    inputSchema: {
      type: 'object',
      properties: {
        objectType: {
          type: 'string',
          description: 'Path parameter objectType',
        },
        groupName: {
          type: 'string',
          description: 'Path parameter groupName',
        },
      },
      required: ['objectType', 'groupName'],
    },
  },
  {
    method: 'PATCH',
    endpointTemplate: '/crm/v3/properties/{objectType}/groups/{groupName}',
    description: 'Update a property group',
    inputSchema: {
      type: 'object',
      properties: {
        objectType: {
          type: 'string',
          description: 'Path parameter objectType',
        },
        groupName: {
          type: 'string',
          description: 'Path parameter groupName',
        },
      },
      required: ['objectType', 'groupName'],
    },
  },
  {
    method: 'GET',
    endpointTemplate: '/crm/v3/properties/{objectType}/{propertyName}',
    description: 'Read a property',
    inputSchema: {
      type: 'object',
      properties: {
        objectType: {
          type: 'string',
          description: 'Path parameter objectType',
        },
        propertyName: {
          type: 'string',
          description: 'Path parameter propertyName',
        },
        archived: {
          type: 'boolean',
          description: 'Whether to return only results that have been archived.',
        },
        properties: {
          type: 'string',
          description: 'Parameter properties',
        },
      },
      required: ['objectType', 'propertyName'],
    },
  },
  {
    method: 'DELETE',
    endpointTemplate: '/crm/v3/properties/{objectType}/{propertyName}',
    description: 'Archive a property',
    inputSchema: {
      type: 'object',
      properties: {
        objectType: {
          type: 'string',
          description: 'Path parameter objectType',
        },
        propertyName: {
          type: 'string',
          description: 'Path parameter propertyName',
        },
      },
      required: ['objectType', 'propertyName'],
    },
  },
  {
    method: 'PATCH',
    endpointTemplate: '/crm/v3/properties/{objectType}/{propertyName}',
    description: 'Update a property',
    inputSchema: {
      type: 'object',
      properties: {
        objectType: {
          type: 'string',
          description: 'Path parameter objectType',
        },
        propertyName: {
          type: 'string',
          description: 'Path parameter propertyName',
        },
      },
      required: ['objectType', 'propertyName'],
    },
  },
  {
    method: 'POST',
    endpointTemplate: '/crm/v3/properties/{objectType}/batch/read',
    description: 'Read a batch of properties',
    inputSchema: {
      type: 'object',
      properties: {
        objectType: {
          type: 'string',
          description: 'Path parameter objectType',
        },
      },
      required: ['objectType'],
    },
  },
  {
    method: 'POST',
    endpointTemplate: '/crm/v3/properties/{objectType}/batch/create',
    description: 'Create a batch of properties',
    inputSchema: {
      type: 'object',
      properties: {
        objectType: {
          type: 'string',
          description: 'Path parameter objectType',
        },
      },
      required: ['objectType'],
    },
  },
  {
    method: 'GET',
    endpointTemplate: '/crm/v3/properties/{objectType}',
    description: 'Read all properties',
    inputSchema: {
      type: 'object',
      properties: {
        objectType: {
          type: 'string',
          description: 'Path parameter objectType',
        },
        archived: {
          type: 'boolean',
          description: 'Whether to return only results that have been archived.',
        },
        properties: {
          type: 'string',
          description: 'Parameter properties',
        },
      },
      required: ['objectType'],
    },
  },
  {
    method: 'POST',
    endpointTemplate: '/crm/v3/properties/{objectType}',
    description: 'Create a property',
    inputSchema: {
      type: 'object',
      properties: {
        objectType: {
          type: 'string',
          description: 'Path parameter objectType',
        },
      },
      required: ['objectType'],
    },
  },
  {
    method: 'GET',
    endpointTemplate: '/crm/v3/properties/{objectType}/groups',
    description: 'Read all property groups',
    inputSchema: {
      type: 'object',
      properties: {
        objectType: {
          type: 'string',
          description: 'Path parameter objectType',
        },
      },
      required: ['objectType'],
    },
  },
  {
    method: 'POST',
    endpointTemplate: '/crm/v3/properties/{objectType}/groups',
    description: 'Create a property group',
    inputSchema: {
      type: 'object',
      properties: {
        objectType: {
          type: 'string',
          description: 'Path parameter objectType',
        },
      },
      required: ['objectType'],
    },
  },
  {
    method: 'POST',
    endpointTemplate: '/crm/v3/objects/invoices/batch/read',
    description: 'Read a batch of invoices by internal ID, or unique property values',
    inputSchema: {
      type: 'object',
      properties: {
        archived: {
          type: 'boolean',
          description: 'Whether to return only results that have been archived.',
        },
      },
      required: [],
    },
  },
  {
    method: 'GET',
    endpointTemplate: '/crm/v3/objects/invoices/{invoiceId}',
    description: 'Read',
    inputSchema: {
      type: 'object',
      properties: {
        invoiceId: {
          type: 'string',
          description: 'Path parameter invoiceId',
        },
        properties: {
          type: 'array',
          description:
            'A comma separated list of the properties to be returned in the response. If any of the specified properties are not present on the requested object(s), they will be ignored.',
        },
        propertiesWithHistory: {
          type: 'array',
          description:
            'A comma separated list of the properties to be returned along with their history of previous values. If any of the specified properties are not present on the requested object(s), they will be ignored.',
        },
        associations: {
          type: 'array',
          description:
            'A comma separated list of object types to retrieve associated IDs for. If any of the specified associations do not exist, they will be ignored.',
        },
        archived: {
          type: 'boolean',
          description: 'Whether to return only results that have been archived.',
        },
        idProperty: {
          type: 'string',
          description: 'The name of a property whose values are unique for this object',
        },
      },
      required: ['invoiceId'],
    },
  },
  {
    method: 'DELETE',
    endpointTemplate: '/crm/v3/objects/invoices/{invoiceId}',
    description: 'Archive',
    inputSchema: {
      type: 'object',
      properties: {
        invoiceId: {
          type: 'string',
          description: 'Path parameter invoiceId',
        },
      },
      required: ['invoiceId'],
    },
  },
  {
    method: 'PATCH',
    endpointTemplate: '/crm/v3/objects/invoices/{invoiceId}',
    description: 'Update',
    inputSchema: {
      type: 'object',
      properties: {
        invoiceId: {
          type: 'string',
          description: 'Path parameter invoiceId',
        },
        idProperty: {
          type: 'string',
          description: 'The name of a property whose values are unique for this object',
        },
      },
      required: ['invoiceId'],
    },
  },
  {
    method: 'POST',
    endpointTemplate: '/crm/v3/objects/invoices/batch/archive',
    description: 'Archive a batch of invoices by ID',
    inputSchema: {
      type: 'object',
      properties: {},
      required: [],
    },
  },
  {
    method: 'POST',
    endpointTemplate: '/crm/v3/objects/invoices/batch/create',
    description: 'Create a batch of invoices',
    inputSchema: {
      type: 'object',
      properties: {
        inputs: {
          type: 'array',
          description: 'Array of invoices to create',
          items: {
            type: 'object',
            properties: {
              properties: {
                type: 'object',
                description: 'Invoice properties to set',
                additionalProperties: true,
              },
            },
            required: ['properties'],
          },
        },
      },
      required: ['inputs'],
    },
  },
  {
    method: 'POST',
    endpointTemplate: '/crm/v3/objects/invoices/batch/update',
    description: 'Update a batch of invoices by internal ID, or unique property values',
    inputSchema: {
      type: 'object',
      properties: {
        inputs: {
          type: 'array',
          description: 'Array of invoices to update',
          items: {
            type: 'object',
            properties: {
              id: {
                type: 'string',
                description: 'The internal ID of the invoice to update',
              },
              properties: {
                type: 'object',
                description: 'Invoice properties to update',
                additionalProperties: true,
              },
            },
            required: ['id', 'properties'],
          },
        },
      },
      required: ['inputs'],
    },
  },
  {
    method: 'GET',
    endpointTemplate: '/crm/v3/objects/invoices',
    description: 'List',
    inputSchema: {
      type: 'object',
      properties: {
        limit: {
          type: 'integer',
          description: 'The maximum number of results to display per page.',
        },
        after: {
          type: 'string',
          description:
            'The paging cursor token of the last successfully read resource will be returned as the `paging.next.after` JSON property of a paged response containing more results.',
        },
        properties: {
          type: 'array',
          description:
            'A comma separated list of the properties to be returned in the response. If any of the specified properties are not present on the requested object(s), they will be ignored.',
        },
        propertiesWithHistory: {
          type: 'array',
          description:
            'A comma separated list of the properties to be returned along with their history of previous values. If any of the specified properties are not present on the requested object(s), they will be ignored. Usage of this parameter will reduce the maximum number of objects that can be read by a single request.',
        },
        associations: {
          type: 'array',
          description:
            'A comma separated list of object types to retrieve associated IDs for. If any of the specified associations do not exist, they will be ignored.',
        },
        archived: {
          type: 'boolean',
          description: 'Whether to return only results that have been archived.',
        },
      },
      required: [],
    },
  },
  {
    method: 'POST',
    endpointTemplate: '/crm/v3/objects/invoices',
    description: 'Create',
    inputSchema: {
      type: 'object',
      properties: {},
      required: [],
    },
  },
  {
    method: 'POST',
    endpointTemplate: '/crm/v3/objects/invoices/batch/upsert',
    description: 'Create or update a batch of invoices by unique property values',
    inputSchema: {
      type: 'object',
      properties: {},
      required: [],
    },
  },
  {
    method: 'POST',
    endpointTemplate: '/crm/v3/objects/invoices/search',
    description: '(API v3) POST /crm/v3/objects/invoices/search',
    inputSchema: {
      type: 'object',
      properties: {
        query: {
          type: 'string',
          description: 'The search query string, up to 3000 characters.',
        },
        limit: {
          type: 'integer',
          description: 'The maximum results to return, up to 200 objects.',
        },
        after: {
          type: 'string',
          description: 'A paging cursor token for retrieving subsequent pages.',
        },
        sorts: {
          type: 'array',
          items: { type: 'string' },
          description: 'Specifies sorting order based on object properties.',
        },
        properties: {
          type: 'array',
          items: { type: 'string' },
          description: 'A list of property names to include in the response.',
        },
        filterGroups: {
          type: 'array',
          description: 'Up to 6 groups of filters defining additional query criteria.',
          items: {
            type: 'object',
            properties: {
              filters: {
                type: 'array',
                items: {
                  type: 'object',
                  properties: {
                    propertyName: {
                      type: 'string',
                      description: 'The name of the property to apply the filter to.',
                    },
                    operator: {
                      type: 'string',
                      enum: [
                        'EQ',
                        'NEQ',
                        'LT',
                        'LTE',
                        'GT',
                        'GTE',
                        'BETWEEN',
                        'IN',
                        'NOT_IN',
                        'HAS_PROPERTY',
                        'NOT_HAS_PROPERTY',
                        'CONTAINS_TOKEN',
                        'NOT_CONTAINS_TOKEN',
                      ],
                      description: 'The filter operator.',
                    },
                    value: {
                      type: 'string',
                      description: 'The value to match against the property.',
                    },
                    values: {
                      type: 'array',
                      items: { type: 'string' },
                      description:
                        'The values to match against the property (for IN/NOT_IN operators).',
                    },
                    highValue: {
                      type: 'string',
                      description: 'The upper boundary value when using ranged-based filters.',
                    },
                  },
                  required: ['propertyName', 'operator'],
                },
              },
            },
            required: ['filters'],
          },
        },
      },
      required: [],
    },
  },
  {
    method: 'GET',
    endpointTemplate: '/crm/v3/object-library/enablement',
    description: 'Read All',
    inputSchema: {
      type: 'object',
      properties: {},
      required: [],
    },
  },
  {
    method: 'GET',
    endpointTemplate: '/crm/v3/object-library/enablement/{objectTypeId}',
    description: 'Read',
    inputSchema: {
      type: 'object',
      properties: {
        objectTypeId: {
          type: 'string',
          description: 'Path parameter objectTypeId',
        },
      },
      required: ['objectTypeId'],
    },
  },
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
  name: generateToolName(tool.method, tool.endpointTemplate),
  description: tool.description,
  inputSchema: tool.inputSchema,
  meta: {
    method: tool.method,
    endpointTemplate: tool.endpointTemplate,
  },
}));

// Generate deterministic tool names from method and endpoint template
function generateToolName(method: string, endpointTemplate: string): string {
  // Remove API base URL if present
  const cleanEndpoint = endpointTemplate.replace(HUBSPOT_API_BASE_URL, '');

  // Smart abbreviations mapping for Claude Desktop compatibility
  const shortMappings: Record<string, string> = {
    associations: 'assoc',
    batch: 'b',
    objects: 'obj',
    properties: 'props',
    configurations: 'config',
    definitions: 'def',
    schemas: 'schema',
    enablement: 'enable',
    library: 'lib',
    default: 'def',
  };

  // Split into meaningful segments
  const segments = cleanEndpoint.split('/').filter((s) => s && !s.startsWith('{'));

  // Extract version
  const version = segments.find((s) => s.match(/^v\d+$/)) || 'v3';
  const nonVersionSegments = segments.filter((s) => !s.match(/^v\d+$/));

  // Apply intelligent abbreviations but preserve more uniqueness
  const shortSegments = nonVersionSegments.map((segment, index) => {
    if (shortMappings[segment]) {
      return shortMappings[segment];
    }
    // For uniqueness, keep more characters for distinctive segments
    if (segment.length > 8) {
      // For long segments, keep first 4 + last 2 chars for uniqueness
      return segment.substring(0, 4) + segment.slice(-2);
    }
    return segment;
  });

  // Build base name with more segments for uniqueness: method_version_segments
  const baseParts = [method.toLowerCase(), version, ...shortSegments];
  let baseName = baseParts.join('_');

  // Create a simple hash for uniqueness from full endpoint
  const hash = cleanEndpoint.split('').reduce((a, b) => {
    a = (a << 5) - a + b.charCodeAt(0);
    return a & a; // Convert to 32-bit integer
  }, 0);
  const hashStr = Math.abs(hash).toString(36).slice(0, 3); // 3 char hash

  // If too long, progressively truncate while maintaining uniqueness
  if (baseName.length > 55) {
    // Leave room for hash
    // Try with fewer segments first
    const limitedSegments = shortSegments.slice(0, 3); // max 3 segments
    baseName = [method.toLowerCase(), version, ...limitedSegments].join('_');

    // If still too long, truncate each segment more aggressively
    if (baseName.length > 55) {
      const veryShortSegments = limitedSegments.map((seg, idx) =>
        seg.length > 3 ? seg.substring(0, 3) : seg
      );
      baseName = [method.toLowerCase(), version, ...veryShortSegments].join('_');
    }

    // Final fallback: hard truncate
    if (baseName.length > 55) {
      baseName = baseName.substring(0, 55);
    }
  }

  // Add hash for uniqueness guarantee
  const finalName = `${baseName}_${hashStr}`;

  return finalName.replace(/_+$/, '');
}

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
    if (['POST', 'PATCH', 'PUT'].includes(method)) {
      if ((args as any).body) {
        config.data = (args as any).body; // Traditional approach
      } else {
        // Enhanced: Collect non-path parameters as body
        const bodyData: Record<string, any> = {};
        Object.keys(args as Record<string, any>).forEach((key) => {
          if (!endpointTemplate.includes(`{${key}}`)) {
            bodyData[key] = (args as Record<string, any>)[key];
          }
        });
        if (Object.keys(bodyData).length > 0) {
          config.data = bodyData;
        }
      }
    } else {
      // Add query parameters for GET requests (except path params)
      const queryParams: Record<string, any> = {};
      Object.keys(args as Record<string, any>).forEach((key) => {
        // Skip path parameters that were already substituted
        if (!endpointTemplate.includes(`{${key}}`)) {
          queryParams[key] = (args as Record<string, any>)[key];
        }
      });
      if (Object.keys(queryParams).length > 0) {
        config.params = queryParams;
      }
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
export { toolsRaw, hubspotTools };
