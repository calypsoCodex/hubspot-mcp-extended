#!/usr/bin/env node

const fs = require('fs');

console.log('🔧 Fixing long tool names (>64 chars) for Claude Desktop compatibility...');

// Read the generated source file
const filePath = 'src/index.ts';
if (!fs.existsSync(filePath)) {
  console.error('❌ Error: src/index.ts not found');
  process.exit(1);
}

let content = fs.readFileSync(filePath, 'utf8');

console.log('📋 Current file loaded');

// Function to create shorter deterministic names
function createShortName(method, endpointTemplate) {
  const cleanEndpoint = endpointTemplate.replace('https://api.hubapi.com', '');
  
  // Extract key components
  const parts = cleanEndpoint.split('/').filter(p => p && p !== 'crm');
  const version = parts.find(p => p.match(/v\d+/)) || 'v3';
  const pathSegments = parts.filter(p => !p.match(/v\d+/) && !p.startsWith('{'));
  
  // Create a mapping for common long patterns
  const shortMappings = {
    'associations': 'assoc',
    'definitions': 'def',
    'configurations': 'config',
    'batch': 'b',
    'objects': 'obj',
    'properties': 'props',
    'schemas': 'schema',
    'enablement': 'enable',
    'library': 'lib',
    'default': 'def'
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
  
  let shortName = `${methodShort}_${versionShort}_${pathShort}`;
  
  // If still too long, truncate further
  if (shortName.length > 60) {
    shortName = shortName.substring(0, 60);
  }
  
  // Clean up any trailing underscores
  shortName = shortName.replace(/_+$/, '');
  
  return shortName;
}

// Update the deterministicName function in the source
const updatedDeterministicNameFunction = `// Generates deterministic tool names from method and endpoint template
function deterministicName(method: string, endpointTemplate: string): string {
  // Remove API base URL if present
  const cleanEndpoint = endpointTemplate.replace(HUBSPOT_API_BASE_URL, '');
  
  // For long names, use abbreviated format
  const parts = cleanEndpoint.split('/').filter(p => p && p !== 'crm');
  const version = parts.find(p => p.match(/v\\d+/)) || 'v3';
  const pathSegments = parts.filter(p => !p.match(/v\\d+/) && !p.startsWith('{'));
  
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
    'default': 'def'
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
  
  let shortName = \`\${methodShort}_\${versionShort}_\${pathShort}\`;
  
  // If still too long, truncate further
  if (shortName.length > 60) {
    shortName = shortName.substring(0, 60);
  }
  
  // Clean up any trailing underscores
  shortName = shortName.replace(/_+$/, '');
  
  return shortName;
}`;

// Replace the function in the content
content = content.replace(
  /\/\/ Generates deterministic tool names[\s\S]*?^}/m,
  updatedDeterministicNameFunction
);

// Write the updated file
fs.writeFileSync(filePath, content);

console.log('✅ Updated deterministicName function with short name logic');
console.log('🔧 Rebuilding...');

// Rebuild the project
const { execSync } = require('child_process');

try {
  execSync('npm run build', { stdio: 'inherit' });
  console.log('✅ Build successful');
} catch (error) {
  console.error('❌ Build failed:', error.message);
  process.exit(1);
}

console.log('🎯 Tool names fixed and rebuilt. Run test again to verify.');