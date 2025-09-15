#!/usr/bin/env node
/**
 * MCP Server generated from OpenAPI spec for hubspot-crm-complete-api vv3-v4-crm-complete
 * Generated on: 2025-08-21T15:06:26.291Z
 */

// Load environment variables from .env file
import dotenv from 'dotenv';
dotenv.config();

import { Server } from '@modelcontextprotocol/sdk/server/index.js';
import { StdioServerTransport } from '@modelcontextprotocol/sdk/server/stdio.js';
import {
  CallToolRequestSchema,
  ListToolsRequestSchema,
} from '@modelcontextprotocol/sdk/types.js';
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

// Generates deterministic tool names from method and endpoint template
function deterministicName(method: string, endpointTemplate: string): string {
  // Remove API base URL if present
  const cleanEndpoint = endpointTemplate.replace(HUBSPOT_API_BASE_URL, '');

  // Extract meaningful operation name from endpoint
  const parts = cleanEndpoint.split('/');
  const operation =
    parts[parts.length - 1] || parts[parts.length - 2] || 'unknown';

  // Combine method and operation for deterministic naming
  return `${method.toLowerCase()}-${cleanEndpoint}_${operation}`;
}

// Define all HubSpot tools with raw metadata
const toolsRaw: ToolRaw[] = [
  {
    method: 'POST',
    endpointTemplate: '/crm/v3/objects/{objectType}/batch/read',
    description:
      '(API v3) Lee múltiples {objectType} por ID o propiedades únicas (máx. 100 registros)',
    inputSchema: {
      type: 'object',
      properties: {
        objectType: {
          type: 'string',
          description: 'Tipo de objeto CRM (contacts, companies, deals, etc.)',
        },
        body: {
          type: 'object',
          description: 'Datos para la lectura por lotes',
        },
      },
      required: ['objectType', 'body'],
    },
  },
  {
    method: 'GET',
    endpointTemplate: '/crm/v3/objects/{objectType}/{objectId}',
    description: '(API v3) Obtiene un {objectType} por su ID',
    inputSchema: {
      type: 'object',
      properties: {
        objectType: {
          type: 'string',
          description: 'Tipo de objeto CRM',
        },
        objectId: {
          type: 'string',
          description: 'ID del objeto',
        },
        properties: {
          type: 'string',
          description: 'Propiedades a incluir (separadas por coma)',
        },
        propertiesWithHistory: {
          type: 'string',
          description: 'Propiedades con historial',
        },
        associations: {
          type: 'string',
          description: 'Asociaciones a incluir',
        },
      },
      required: ['objectType', 'objectId'],
    },
  },
  {
    method: 'DELETE',
    endpointTemplate: '/crm/v3/objects/{objectType}/{objectId}',
    description: '(API v3) Archiva un {objectType} (eliminación suave)',
    inputSchema: {
      type: 'object',
      properties: {
        objectType: {
          type: 'string',
          description: 'Tipo de objeto CRM',
        },
        objectId: {
          type: 'string',
          description: 'ID del objeto a archivar',
        },
      },
      required: ['objectType', 'objectId'],
    },
  },
  {
    method: 'PATCH',
    endpointTemplate: '/crm/v3/objects/{objectType}/{objectId}',
    description: '(API v3) Actualiza un {objectType} existente',
    inputSchema: {
      type: 'object',
      properties: {
        objectType: {
          type: 'string',
          description: 'Tipo de objeto CRM',
        },
        objectId: {
          type: 'string',
          description: 'ID del objeto',
        },
        body: {
          type: 'object',
          description: 'Datos de actualización',
        },
      },
      required: ['objectType', 'objectId', 'body'],
    },
  },
  {
    method: 'POST',
    endpointTemplate: '/crm/v3/objects/{objectType}/batch/archive',
    description:
      '(API v3) Archiva múltiples {objectType} por ID (máx. 100 registros)',
    inputSchema: {
      type: 'object',
      properties: {
        objectType: {
          type: 'string',
          description: 'Tipo de objeto CRM',
        },
        body: {
          type: 'object',
          description: 'IDs de objetos a archivar',
        },
      },
      required: ['objectType', 'body'],
    },
  },
  {
    method: 'POST',
    endpointTemplate: '/crm/v3/objects/{objectType}',
    description: '(API v3) Crea un nuevo {objectType}',
    inputSchema: {
      type: 'object',
      properties: {
        objectType: {
          type: 'string',
          description: 'Tipo de objeto CRM',
        },
        body: {
          type: 'object',
          description: 'Propiedades del nuevo objeto',
        },
      },
      required: ['objectType', 'body'],
    },
  },
  {
    method: 'GET',
    endpointTemplate: '/crm/v3/objects/{objectType}',
    description: '(API v3) Lista {objectType} con filtros opcionales',
    inputSchema: {
      type: 'object',
      properties: {
        objectType: {
          type: 'string',
          description: 'Tipo de objeto CRM',
        },
        limit: {
          type: 'string',
          description: 'Número máximo de resultados',
        },
        after: {
          type: 'string',
          description: 'Token de paginación',
        },
        properties: {
          type: 'string',
          description: 'Propiedades a incluir',
        },
        propertiesWithHistory: {
          type: 'string',
          description: 'Propiedades con historial',
        },
        associations: {
          type: 'string',
          description: 'Asociaciones a incluir',
        },
      },
      required: ['objectType'],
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
  name: deterministicName(tool.method, tool.endpointTemplate),
  description: tool.description,
  inputSchema: tool.inputSchema,
  meta: {
    method: tool.method,
    endpointTemplate: tool.endpointTemplate,
  },
}));

// Function to substitute path parameters in endpoint template
function substituteEndpoint(
  template: string,
  params: Record<string, any>
): string {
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
    const endpoint = substituteEndpoint(
      endpointTemplate,
      args as Record<string, any>
    );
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
    const errorMessage =
      error.response?.data?.message || error.message || 'Unknown error';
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
