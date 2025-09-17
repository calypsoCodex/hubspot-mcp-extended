#!/usr/bin/env node

const fs = require('fs');

console.log('🚀 Generando herramientas MCP desde especificación OpenAPI...');

const INPUT_SPEC_PATH = 'hubspot-crm-extended-spec.json';

if (!fs.existsSync(INPUT_SPEC_PATH)) {
  console.error(`❌ Error: No se encontró el archivo ${INPUT_SPEC_PATH}`);
  console.error('   Ejecuta primero: node scripts/combine-crm-extended.js');
  process.exit(1);
}

const spec = JSON.parse(fs.readFileSync(INPUT_SPEC_PATH, 'utf8'));

console.log(`📋 Especificación cargada: ${INPUT_SPEC_PATH}`);
console.log(`📊 Total paths: ${Object.keys(spec.paths).length}`);

// Generar herramientas desde paths
const tools = [];
let toolCount = 0;

for (const [path, methods] of Object.entries(spec.paths)) {
  for (const [method, operation] of Object.entries(methods)) {
    if (['get', 'post', 'put', 'patch', 'delete'].includes(method.toLowerCase())) {
      toolCount++;
      
      const tool = {
        method: method.toUpperCase(),
        endpointTemplate: path,
        description: operation.summary || operation.description || `(API v3) ${method.toUpperCase()} ${path}`,
        inputSchema: generateInputSchema(operation, path)
      };
      
      tools.push(tool);
    }
  }
}

console.log(`✅ ${toolCount} herramientas generadas`);

// Generar función para determinar nombre de herramienta
function deterministicName(method, endpointTemplate) {
  const cleanEndpoint = endpointTemplate.replace('https://api.hubapi.com', '');
  const parts = cleanEndpoint.split('/').filter(p => p && p !== 'crm');
  
  // Tomar version, recurso y acción
  const version = parts.find(p => p.match(/v\d+/)) || '';
  const resource = parts.find(p => !p.match(/v\d+/) && !p.startsWith('{')) || '';
  const action = parts[parts.length - 1] || '';
  
  // Crear nombre limpio
  let name = `${method.toLowerCase()}-${cleanEndpoint}`;
  if (action && !action.startsWith('{')) {
    name += `_${action}`;
  }
  
  return name;
}

function generateInputSchema(operation, path) {
  const properties = {};
  const required = [];
  
  // Extraer parámetros del path
  const pathParams = path.match(/{(\w+)}/g);
  if (pathParams) {
    pathParams.forEach(param => {
      const paramName = param.slice(1, -1);
      properties[paramName] = {
        type: 'string',
        description: `Parámetro ${paramName} del path`
      };
      required.push(paramName);
    });
  }
  
  // Parámetros de query desde la operación
  if (operation.parameters) {
    operation.parameters.forEach(param => {
      if (param.in === 'query') {
        properties[param.name] = {
          type: param.schema?.type || 'string',
          description: param.description || `Parámetro ${param.name}`
        };
        if (param.required) {
          required.push(param.name);
        }
      }
    });
  }
  
  // Body para POST/PUT/PATCH
  if (['POST', 'PUT', 'PATCH'].includes(operation.method?.toUpperCase())) {
    properties.body = {
      type: 'object',
      description: 'Datos del body de la petición'
    };
    if (!required.includes('body')) {
      required.push('body');
    }
  }
  
  return {
    type: 'object',
    properties: properties,
    required: required
  };
}

// Generar código TypeScript para src/index.ts
const toolsCode = tools.map((tool, index) => `  {
    method: '${tool.method}',
    endpointTemplate: '${tool.endpointTemplate}',
    description: '${tool.description}',
    inputSchema: ${JSON.stringify(tool.inputSchema, null, 6).replace(/\n/g, '\n    ')}
  }`).join(',\n');

const newIndexContent = `#!/usr/bin/env node
/**
 * MCP Server generated from OpenAPI spec for hubspot-crm-extended-api v1.0.0
 * Generated on: ${new Date().toISOString()}
 * Total tools: ${toolCount}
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

// Generates deterministic tool names from method and endpoint template
function deterministicName(method: string, endpointTemplate: string): string {
  // Remove API base URL if present
  const cleanEndpoint = endpointTemplate.replace(HUBSPOT_API_BASE_URL, '');

  // Extract meaningful operation name from endpoint
  const parts = cleanEndpoint.split('/');
  const operation = parts[parts.length - 1] || parts[parts.length - 2] || 'unknown';

  // Combine method and operation for deterministic naming
  return \`\${method.toLowerCase()}-\${cleanEndpoint}_\${operation}\`;
}

// Define all HubSpot tools with raw metadata
const toolsRaw: ToolRaw[] = [
${toolsCode}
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
    const placeholder = \`{\${key}}\`;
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
    throw new Error(\`Unknown tool: \${name}\`);
  }

  if (!ACCESS_TOKEN) {
    throw new Error('HUBSPOT_ACCESS_TOKEN is required for API calls');
  }

  try {
    // Use metadata to build the request
    const { method, endpointTemplate } = tool.meta;
    const endpoint = substituteEndpoint(endpointTemplate, args as Record<string, any>);
    const fullUrl = \`\${HUBSPOT_API_BASE_URL}\${endpoint}\`;

    // Prepare request config
    const config: any = {
      method: method.toLowerCase(),
      url: fullUrl,
      headers: {
        Authorization: \`Bearer \${ACCESS_TOKEN}\`,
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
      if (!endpointTemplate.includes(\`{\${key}}\`) && key !== 'body') {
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
`;

// Escribir el archivo index.ts
fs.writeFileSync('src/index.ts', newIndexContent);

console.log('✅ Archivo src/index.ts generado exitosamente');
console.log(`📊 Total herramientas implementadas: ${toolCount}`);
console.log('🔧 Ahora ejecuta: npm run build && npm run test');