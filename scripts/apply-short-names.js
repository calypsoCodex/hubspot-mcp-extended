#!/usr/bin/env node

const fs = require('fs');

console.log('🔧 Applying intelligent short naming algorithm for Claude Desktop...');

// Read current source
const filePath = 'src/index.ts';
let content = fs.readFileSync(filePath, 'utf8');

// Smart abbreviations mapping based on project rules
const shortMappings = {
  'associations': 'assoc',
  'batch': 'b', 
  'objects': 'obj',
  'properties': 'props',
  'configurations': 'config',
  'definitions': 'def',
  'schemas': 'schema',
  'enablement': 'enable',
  'library': 'lib',
  'default': 'def'
};

// Create the correct deterministicName function
const correctFunction = `// Generates deterministic tool names from method and endpoint template
function deterministicName(method: string, endpointTemplate: string): string {
  const cleanEndpoint = endpointTemplate.replace(HUBSPOT_API_BASE_URL, '');
  
  // Split into meaningful segments
  const segments = cleanEndpoint.split('/').filter(s => s && !s.startsWith('{'));
  
  // Extract version
  const version = segments.find(s => s.match(/^v\\d+$/)) || 'v3';
  const nonVersionSegments = segments.filter(s => !s.match(/^v\\d+$/));
  
  // Apply intelligent abbreviations
  const shortSegments = nonVersionSegments.map(segment => {
    if (shortMappings[segment]) {
      return shortMappings[segment];
    }
    // Keep short segments as-is, truncate long ones
    return segment.length > 6 ? segment.substring(0, 6) : segment;
  });
  
  // Build final name: method_version_segments
  const parts = [method.toLowerCase(), version, ...shortSegments.slice(0, 3)];
  let shortName = parts.join('_');
  
  // Ensure under 64 chars
  if (shortName.length > 60) {
    shortName = shortName.substring(0, 60);
  }
  
  return shortName.replace(/_+$/, '');
}`;

// Replace the function
const functionRegex = /\/\/ Generates deterministic tool names[\s\S]*?^}/m;
if (content.match(functionRegex)) {
  content = content.replace(functionRegex, correctFunction);
  console.log('✅ Updated deterministicName function with intelligent abbreviations');
} else {
  console.log('❌ Could not find deterministicName function to replace');
  process.exit(1);
}

// Write back
fs.writeFileSync(filePath, content);

console.log('🔧 Rebuilding...');
const { execSync } = require('child_process');
try {
  execSync('npm run build', { stdio: 'inherit' });
  console.log('✅ Build successful - names should now be under 64 chars');
} catch (error) {
  console.error('❌ Build failed:', error.message);
  process.exit(1);
}

// Quick verification
console.log('🔍 Quick verification...');
try {
  const result = execSync('echo \'{"jsonrpc": "2.0", "id": 1, "method": "tools/list"}\' | node build/index.js --stdio 2>/dev/null | jq -r ".result.tools[] | select(.name | length > 64) | .name" | wc -l', { encoding: 'utf8' });
  const longNames = parseInt(result.trim());
  
  if (longNames === 0) {
    console.log('🎉 SUCCESS: All tool names are now under 64 characters!');
  } else {
    console.log(`⚠️  Still have ${longNames} names over 64 chars`);
  }
} catch (error) {
  console.log('ℹ️  Manual verification needed - run deploy-local.sh to check');
}