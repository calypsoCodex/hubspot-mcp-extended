#!/usr/bin/env ts-node
/**
 * Script to validate tool names against MCP naming requirements
 * - Names must match pattern ^[a-zA-Z0-9_-]{1,64}$
 * - Names must be unique
 */
import { join } from 'path';

interface Tool {
  name: string;
  description: string;
  inputSchema: object;
}

interface ToolWithMeta {
  name: string;
  description: string;
  inputSchema: object;
  meta: {
    method: string;
    endpointTemplate: string;
  };
}

const NAME_PATTERN = /^[a-zA-Z0-9_-]{1,64}$/;

// Load tools from built index.js by requiring the module
function loadHubSpotTools(): Tool[] | ToolWithMeta[] {
  try {
    const builtIndexPath = join(__dirname, '..', 'build', 'index.js');
    const built = require(builtIndexPath);
    const tools = built.hubspotTools || built.default?.hubspotTools;

    if (!tools) {
      throw new Error(
        'hubspotTools not found in built module. Expected built.hubspotTools or built.default.hubspotTools to be defined.'
      );
    }

    if (!Array.isArray(tools)) {
      throw new Error(
        `hubspotTools is not an array. Got type: ${typeof tools}, value: ${tools}`
      );
    }

    return tools;
  } catch (error) {
    console.error('Error loading tools from built index:', error);
    console.error('Make sure to run `npm run build` first');
    process.exit(1);
  }
}

function validateToolNames(tools: Tool[] | ToolWithMeta[]): boolean {
  const errors: string[] = [];
  const namesSeen = new Set<string>();

  console.log(`\nValidating ${tools.length} tool names...`);

  for (let i = 0; i < tools.length; i++) {
    const tool = tools[i];
    const { name } = tool;

    // Check pattern compliance
    if (!NAME_PATTERN.test(name)) {
      errors.push(
        `Tool ${i + 1}: "${name}" does not match pattern ^[a-zA-Z0-9_-]{1,64}$`
      );
    }

    // Check uniqueness
    if (namesSeen.has(name)) {
      errors.push(`Tool ${i + 1}: "${name}" is a duplicate name`);
    } else {
      namesSeen.add(name);
    }
  }

  if (errors.length > 0) {
    console.error('\n❌ Tool name validation failed:');
    errors.forEach((error) => console.error(`  ${error}`));
    console.error(`\nFound ${errors.length} validation error(s).`);
    // Show examples of valid names
    console.log('\n✅ Examples of valid tool names:');
    console.log('  - crm_contacts_create');
    console.log('  - batch-read-companies');
    console.log('  - hubspot_deals_search');
    console.log('  - v3_objects_update');
    return false;
  }

  console.log('\n✅ All tool names are valid!');
  console.log(`  - ${tools.length} unique names`);
  console.log('  - All names match ^[a-zA-Z0-9_-]{1,64}$ pattern');
  return true;
}

function main() {
  console.log('🔍 HubSpot MCP Tool Name Validator');
  console.log('==================================');
  const tools = loadHubSpotTools();
  const isValid = validateToolNames(tools);
  if (!isValid) {
    process.exit(1);
  }
  console.log('\n🎉 Tool name validation passed!');
}

// Run if this script is executed directly
if (require.main === module) {
  main();
}

export { validateToolNames, loadHubSpotTools };
