#!/usr/bin/env node
/**
 * Script to add line_items endpoints to the HubSpot CRM Extended spec
 * This solves the P2-FEATURES issue where line_items tools are missing
 */

const fs = require('fs');

const SPEC_FILE = 'hubspot-crm-extended-spec.json';

console.log('🚀 Adding line_items endpoints to HubSpot CRM Extended spec...');

// Load the current spec
if (!fs.existsSync(SPEC_FILE)) {
  console.error(`❌ Error: File not found: ${SPEC_FILE}`);
  process.exit(1);
}

const spec = JSON.parse(fs.readFileSync(SPEC_FILE, 'utf8'));

console.log(`📋 Current spec loaded: ${Object.keys(spec.paths).length} paths`);

// Find all invoice endpoints to use as templates
const invoiceEndpoints = {};
for (const [path, methods] of Object.entries(spec.paths)) {
  if (path.includes('/objects/invoices')) {
    invoiceEndpoints[path] = methods;
  }
}

console.log(
  `📊 Found ${Object.keys(invoiceEndpoints).length} invoice endpoints to use as templates`
);

// Generate line_items endpoints based on invoice patterns
const lineItemsEndpoints = {};
for (const [invoicePath, methods] of Object.entries(invoiceEndpoints)) {
  // Convert invoice path to line_items path
  const lineItemsPath = invoicePath
    .replace('/invoices', '/line_items')
    .replace('{invoiceId}', '{lineItemId}');

  // Deep copy the methods object and adapt for line_items
  const adaptedMethods = JSON.parse(JSON.stringify(methods));

  // Update each method to reference line_items instead of invoices
  for (const [method, methodConfig] of Object.entries(adaptedMethods)) {
    // Update summary and description
    if (methodConfig.summary) {
      methodConfig.summary = methodConfig.summary.replace(/invoice/gi, 'line item');
    }
    if (methodConfig.description) {
      methodConfig.description = methodConfig.description
        .replace(/invoices?/gi, 'line items')
        .replace(/invoice/gi, 'line item');
    }

    // Update operationId
    if (methodConfig.operationId) {
      methodConfig.operationId = methodConfig.operationId
        .replace('/invoices', '/line_items')
        .replace('{invoiceId}', '{lineItemId}');
    }

    // Update path parameter names
    if (methodConfig.parameters) {
      methodConfig.parameters = methodConfig.parameters.map((param) => {
        if (param.name === 'invoiceId') {
          return {
            ...param,
            name: 'lineItemId',
            description: param.description
              ? param.description.replace(/invoice/gi, 'line item')
              : 'The line item ID',
          };
        }
        return param;
      });
    }

    // Update security scopes - change invoices to line_items
    if (methodConfig.security) {
      methodConfig.security = methodConfig.security.map((securityGroup) => {
        const updatedGroup = {};
        for (const [key, scopes] of Object.entries(securityGroup)) {
          updatedGroup[key] = scopes.map((scope) => scope.replace('invoices', 'line_items'));
        }
        return updatedGroup;
      });
    }
  }

  lineItemsEndpoints[lineItemsPath] = adaptedMethods;
}

console.log(`✅ Generated ${Object.keys(lineItemsEndpoints).length} line_items endpoints:`);
for (const path of Object.keys(lineItemsEndpoints).sort()) {
  console.log(`   - ${path}`);
}

// Add the line_items endpoints to the spec
Object.assign(spec.paths, lineItemsEndpoints);

console.log(`📊 Updated spec now has ${Object.keys(spec.paths).length} total paths`);

// Save the updated spec
fs.writeFileSync(SPEC_FILE, JSON.stringify(spec, null, 2));

console.log(`💾 Updated spec saved to ${SPEC_FILE}`);
console.log('✅ Line items endpoints successfully added!');
console.log('\n🎯 Next steps:');
console.log('   1. Run: npm run build');
console.log('   2. Verify new tools: npm run validate:names');
console.log('   3. Test functionality with Claude Desktop');
