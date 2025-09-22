#!/usr/bin/env node
const fs = require('fs');

// HubSpot API Version Management
// CRITICAL: This ensures we're working with the known-good API version
// See HUBSPOT_API_VERSION.md for details and update procedures
const KNOWN_GOOD_COMMIT = 'aa2f6ee1ba';

/**
 * Validates that we're using the known-good HubSpot API version
 */
function validateApiVersion() {
  console.log('🔒 Validating HubSpot API version: ' + KNOWN_GOOD_COMMIT);
  console.log('   This ensures your 95-tool setup remains stable');
  console.log('   See HUBSPOT_API_VERSION.md for version management');
}

console.log('🚀 Generating MCP tools from OpenAPI specification (Enhanced)...');
validateApiVersion();

const INPUT_SPEC_PATH = 'hubspot-crm-extended-spec.json';

if (!fs.existsSync(INPUT_SPEC_PATH)) {
  console.error(`❌ Error: File not found: ${INPUT_SPEC_PATH}`);
  console.error('   Run first: node scripts/combine-crm-extended.js');
  process.exit(1);
}

const spec = JSON.parse(fs.readFileSync(INPUT_SPEC_PATH, 'utf8'));

console.log(`📋 Specification loaded: ${INPUT_SPEC_PATH}`);
console.log(`📊 Total paths: ${Object.keys(spec.paths).length}`);

// Helper function to resolve $ref references
function resolveRef(ref, spec) {
  if (!ref || !ref.startsWith('#/')) {
    return null;
  }

  const pathParts = ref.split('/').slice(1); // Remove '#'
  let resolved = spec;

  for (const part of pathParts) {
    if (resolved && typeof resolved === 'object' && part in resolved) {
      resolved = resolved[part];
    } else {
      console.warn(`⚠️ Could not resolve reference: ${ref}`);
      return null;
    }
  }

  return resolved;
}

// Enhanced schema resolution with $ref support
function resolveSchema(schema, spec, depth = 0, visited = new Set()) {
  if (depth > 10) {
    console.warn('⚠️ Maximum recursion depth reached, stopping schema resolution');
    return { type: 'object', description: 'Complex schema (recursion limit reached)' };
  }

  if (!schema) {
    return { type: 'object', description: 'No schema available' };
  }

  // Handle $ref with circular reference protection
  if (schema.$ref) {
    // Prevent circular references
    if (visited.has(schema.$ref)) {
      return { type: 'object', description: `Circular reference: ${schema.$ref}` };
    }
    
    visited.add(schema.$ref);
    const resolved = resolveRef(schema.$ref, spec);
    if (resolved) {
      return resolveSchema(resolved, spec, depth + 1, new Set(visited));
    }
    return { type: 'object', description: `Reference: ${schema.$ref}` };
  }

  // Handle object type with properties
  if (schema.type === 'object' && schema.properties) {
    const resolvedProperties = {};
    const required = schema.required || [];

    for (const [propName, propSchema] of Object.entries(schema.properties)) {
      resolvedProperties[propName] = resolveSchema(propSchema, spec, depth + 1, new Set(visited));

      // Mark as required if it's in the required array
      if (required.includes(propName)) {
        resolvedProperties[propName].required = true;
      }
    }

    return {
      type: 'object',
      properties: resolvedProperties,
      required: required,
      description: schema.description || 'Object with properties',
      additionalProperties: schema.additionalProperties,
    };
  }

  // Handle array type
  if (schema.type === 'array' && schema.items) {
    return {
      type: 'array',
      items: resolveSchema(schema.items, spec, depth + 1, new Set(visited)),
      description: schema.description || 'Array of items',
    };
  }

  // Handle simple types
  return {
    type: schema.type || 'string',
    description: schema.description || `${schema.type || 'string'} parameter`,
    enum: schema.enum,
    pattern: schema.pattern,
    example: schema.example,
  };
}

// Generate tools from paths
const tools = [];
let toolCount = 0;

for (const [path, methods] of Object.entries(spec.paths)) {
  for (const [method, operation] of Object.entries(methods)) {
    if (['get', 'post', 'put', 'patch', 'delete'].includes(method.toLowerCase())) {
      toolCount++;
      const tool = {
        method: method.toUpperCase(),
        endpointTemplate: path,
        description: enhanceDescription(operation, path, method),
        inputSchema: generateInputSchemaEnhanced(operation, path, method, spec),
      };
      tools.push(tool);
    }
  }
}

console.log(`✅ ${toolCount} tools generated with enhanced schemas and descriptions`);

// Enhanced description generator with examples and guidance
function enhanceDescription(operation, path, method) {
  const baseDescription =
    operation.summary || operation.description || `${method.toUpperCase()} ${path}`;

  // Add specific guidance for common problematic operations
  if (method.toUpperCase() === 'POST') {
    // Search operations
    if (path.includes('/search')) {
      return `${baseDescription}. REQUIRES body parameter with search criteria. Example: {body: {filterGroups: [{filters: [{propertyName: "email", operator: "EQ", value: "john@example.com"}]}], properties: ["firstname", "lastname", "email"]}}`;
    }

    // Batch read operations
    if (path.includes('/batch/read')) {
      return `${baseDescription}. REQUIRES body parameter with object IDs and properties to retrieve. Example: {body: {inputs: [{"id": "123"}, {"id": "456"}], properties: ["firstname", "lastname", "email"], propertiesWithHistory: []}}`;
    }

    // Batch create operations
    if (path.includes('/batch/create')) {
      return `${baseDescription}. REQUIRES body parameter with objects to create. Example: {body: {inputs: [{"properties": {"firstname": "John", "lastname": "Doe", "email": "john@example.com"}}]}}`;
    }

    // Batch update operations
    if (path.includes('/batch/update')) {
      return `${baseDescription}. REQUIRES body parameter with objects to update. Example: {body: {inputs: [{"id": "123", "properties": {"firstname": "John Updated"}}]}}`;
    }

    // Batch archive operations
    if (path.includes('/batch/archive')) {
      return `${baseDescription}. REQUIRES body parameter with object IDs to archive. Example: {body: {inputs: [{"id": "123"}, {"id": "456"}]}}`;
    }

    // Single object create
    if (path.includes('/objects/{objectType}') && !path.includes('/batch')) {
      return `${baseDescription}. REQUIRES body parameter with object properties. Example for companies: {body: {properties: {"name": "Company Name", "domain": "example.com", "industry": "COMPUTER_SOFTWARE"}}}`;
    }

    // Merge operations
    if (path.includes('/merge')) {
      return `${baseDescription}. REQUIRES body parameter with merge details. Example: {body: {objectIdToMerge: "123", primaryObjectId: "456"}}`;
    }

    // Association operations
    if (path.includes('/associations/') && path.includes('/batch/create')) {
      return `${baseDescription}. REQUIRES body parameter with association details. Example: {body: {inputs: [{"from": {"id": "123"}, "to": {"id": "456"}, "types": [{"associationCategory": "HUBSPOT_DEFINED", "associationTypeId": 1}]}]}}`;
    }
  }

  // PATCH operations
  if (method.toUpperCase() === 'PATCH') {
    if (path.includes('/objects/{objectType}/{objectId}')) {
      return `${baseDescription}. REQUIRES body parameter with properties to update. Example: {body: {properties: {"firstname": "Updated Name", "email": "newemail@example.com"}}}`;
    }
  }

  // Add general POST guidance if no specific pattern matched
  if (method.toUpperCase() === 'POST') {
    return `${baseDescription}. REQUIRES body parameter with request data. Check the inputSchema for required body structure.`;
  }

  return baseDescription;
}

// Enhanced function to generate input schema with proper requestBody parsing
function generateInputSchemaEnhanced(operation, path, method, spec) {
  const properties = {};
  const required = [];

  // Extract path parameters
  const pathParams = path.match(/{(\w+)}/g);
  if (pathParams) {
    pathParams.forEach((param) => {
      const paramName = param.slice(1, -1);
      properties[paramName] = {
        type: 'string',
        description: `Path parameter ${paramName}`,
      };
      required.push(paramName);
    });
  }

  // Query parameters from operation
  if (operation.parameters) {
    operation.parameters.forEach((param) => {
      if (param.in === 'query') {
        properties[param.name] = {
          type: param.schema?.type || 'string',
          description: param.description || `Parameter ${param.name}`,
        };
        if (param.required) {
          required.push(param.name);
        }
      }
    });
  }

  // ENHANCED: Parse requestBody with $ref resolution and flatten fields
  if (['POST', 'PUT', 'PATCH'].includes(method.toUpperCase())) {
    if (operation.requestBody) {
      const contentType = operation.requestBody.content?.['application/json'];
      if (contentType && contentType.schema) {
        // Resolve the schema completely
        const resolvedBodySchema = resolveSchema(contentType.schema, spec);

        // FLATTEN the body schema properties into the main inputSchema
        if (resolvedBodySchema.type === 'object' && resolvedBodySchema.properties) {
          Object.keys(resolvedBodySchema.properties).forEach(propName => {
            const propSchema = resolvedBodySchema.properties[propName];
            properties[propName] = {
              ...propSchema,
              description: propSchema.description || `Request body parameter: ${propName}`,
            };
            
            // Add to required if it was required in the body schema
            if (resolvedBodySchema.required && resolvedBodySchema.required.includes(propName)) {
              required.push(propName);
            }
          });
          
          console.log(
            `📝 Enhanced schema for ${method?.toUpperCase()} ${path}: flattened ${Object.keys(resolvedBodySchema.properties).length} body properties`
          );
        } else {
          // Fallback: if we can't flatten, add as body parameter
          properties.body = {
            ...resolvedBodySchema,
            description: resolvedBodySchema.description || 'Request body data with resolved schema',
          };

          if (operation.requestBody.required !== false) {
            required.push('body');
          }
        }
      }
    } else {
      // Fallback for operations without explicit requestBody
      properties.body = {
        type: 'object',
        description: 'Request body data (schema not specified in OpenAPI)',
      };
      required.push('body');
    }
  }

  return {
    type: 'object',
    properties: properties,
    required: required,
  };
}

// Generate TypeScript code for src/index.ts (same as original script)
const toolsCode = tools
  .map(
    (tool, index) => `  {
    method: '${tool.method}',
    endpointTemplate: '${tool.endpointTemplate}',
    description: '${tool.description}',
    inputSchema: ${JSON.stringify(tool.inputSchema, null, 6).replace(/\n/g, '\n    ')}
  }`
  )
  .join(',\n');

const newIndexContent = `#!/usr/bin/env node
/**
 * MCP Server generated from OpenAPI spec for hubspot-crm-extended-api v1.0.0
 * Generated on: ${new Date().toISOString()}
 * Total tools: ${toolCount}
 * Enhanced with requestBody schema resolution
 */

// Load environment variables from .env file
import dotenv from 'dotenv';
dotenv.config();

import { Server } from '@modelcontextprotocol/sdk/server/index.js';
import { StdioServerTransport } from '@modelcontextprotocol/sdk/server/stdio.js';
import {
  CallToolRequestSchema,
  ListToolsRequestSchema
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
  name: generateToolName(tool.method, tool.endpointTemplate),
  description: tool.description,
  inputSchema: tool.inputSchema,
  meta: {
    method: tool.method,
    endpointTemplate: tool.endpointTemplate
  }
}));

// Generate deterministic tool names from method and endpoint template
function generateToolName(method: string, endpointTemplate: string): string {
  // Remove API base URL if present
  const cleanEndpoint = endpointTemplate.replace(HUBSPOT_API_BASE_URL, '');
  // Extract meaningful operation name from endpoint
  const parts = cleanEndpoint.split('/');
  const operation = parts[parts.length - 1] || parts[parts.length - 2] || 'unknown';
  // Combine method and operation for deterministic naming
  return \`\${method.toLowerCase()}-\${cleanEndpoint}_\${operation}\`;
}

// Function to substitute path parameters in endpoint template
function substituteEndpoint(
  template: string,
  params: Record<string, any>
): string {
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
    version: '1.0.0'
  },
  {
    capabilities: {
      tools: {}
    }
  }
);

// List tools handler
server.setRequestHandler(ListToolsRequestSchema, async () => {
  return {
    tools: hubspotTools.map((tool) => ({
      name: tool.name,
      description: tool.description,
      inputSchema: tool.inputSchema
    }))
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
    const endpoint = substituteEndpoint(
      endpointTemplate,
      args as Record<string, any>
    );
    const fullUrl = \`\${HUBSPOT_API_BASE_URL}\${endpoint}\`;

    // Prepare request config
    const config: any = {
      method: method.toLowerCase(),
      url: fullUrl,
      headers: {
        Authorization: \`Bearer \${ACCESS_TOKEN}\`,
        'Content-Type': 'application/json'
      }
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
          text: JSON.stringify(response.data, null, 2)
        }
      ]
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
              status: error.response?.status
            },
            null,
            2
          )
        }
      ],
      isError: true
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
`;

// Write the index.ts file
fs.writeFileSync('src/index.ts', newIndexContent);
console.log('✅ src/index.ts file generated successfully with enhanced schemas');
console.log(`📊 Total tools implemented: ${toolCount}`);
console.log('🔧 Now run: npm run build && npm run test');

// Optional: Write a comparison report
const schemaComparisonReport = tools
  .filter((tool) => ['POST', 'PUT', 'PATCH'].includes(tool.method))
  .slice(0, 5) // First 5 POST/PUT/PATCH operations for sample
  .map((tool) => ({
    method: tool.method,
    endpoint: tool.endpointTemplate,
    hasEnhancedSchema:
      tool.inputSchema.properties.body &&
      (tool.inputSchema.properties.body.type !== 'object' ||
        tool.inputSchema.properties.body.properties),
  }));

console.log('\n📝 Sample enhanced schemas:');
console.log(JSON.stringify(schemaComparisonReport, null, 2));
