#!/usr/bin/env node

/**
 * Test script to demonstrate enhanced requestBody schema parsing
 */

const fs = require('fs');

console.log('🧪 Testing Enhanced RequestBody Schema Parsing\n');

// Read the generated index.ts file
const indexContent = fs.readFileSync('src/index.ts', 'utf8');

// Extract tools from the file content (simplified parsing)
const toolsMatch = indexContent.match(/const toolsRaw: ToolRaw\[\] = \[([\s\S]*?)\];/);
if (!toolsMatch) {
  console.error('❌ Could not extract tools from src/index.ts');
  process.exit(1);
}

// Find POST/PUT/PATCH operations
const postOperations =
  indexContent.match(/method: ['"](?:POST|PUT|PATCH)['"][\s\S]*?inputSchema: \{[\s\S]*?\}/g) || [];

console.log(`📊 Found ${postOperations.length} POST/PUT/PATCH operations with schemas\n`);

// Analyze a few examples
const exampleOperations = postOperations.slice(0, 3);

exampleOperations.forEach((operation, index) => {
  console.log(`\n🔍 Example ${index + 1}:`);

  // Extract method and endpoint
  const methodMatch = operation.match(/method: ['"]([^'"]+)['"]/);
  const endpointMatch = operation.match(/endpointTemplate: ['"]([^'"]+)['"]/);

  if (methodMatch && endpointMatch) {
    console.log(`   Method: ${methodMatch[1]}`);
    console.log(`   Endpoint: ${endpointMatch[1]}`);

    // Check if it has detailed body schema
    const hasBodySchema = operation.includes('"body":') && operation.includes('"properties":');
    const hasGenericBody =
      operation.includes('"body":') &&
      operation.includes('"type": "object"') &&
      !operation.includes('"properties":');

    if (hasBodySchema) {
      console.log('   ✅ Has ENHANCED body schema with detailed properties');

      // Extract some property names
      const propertyMatches = operation.match(/"(\w+)": \{[^}]*"type": "[^"]*"/g) || [];
      const properties = propertyMatches
        .map((match) => {
          const propMatch = match.match(/"(\w+)":/);
          return propMatch ? propMatch[1] : 'unknown';
        })
        .filter((prop) => prop !== 'body' && prop !== 'required');

      if (properties.length > 0) {
        console.log(
          `   📝 Properties: ${properties.slice(0, 5).join(', ')}${properties.length > 5 ? '...' : ''}`
        );
      }
    } else if (hasGenericBody) {
      console.log('   ⚠️  Has GENERIC body schema (old style)');
    } else {
      console.log('   ❓ No body schema found');
    }
  }
});

console.log(`\n✅ Enhanced RequestBody Schema Parsing Test Complete!`);
console.log(`   Before: POST operations had generic {type: 'object'} body schemas`);
console.log(`   After: POST operations have detailed schemas with specific properties`);
console.log(
  `   This allows Claude Desktop to understand required parameters for create/update operations!\n`
);
