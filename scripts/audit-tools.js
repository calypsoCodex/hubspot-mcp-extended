#!/usr/bin/env node

/**
 * Comprehensive tool audit script
 * Audits all 95 tools for:
 * 1. Name length violations (>64 chars)
 * 2. Generic descriptions
 * 3. Missing body guidance for POST/PUT/PATCH
 * 4. Naming consistency issues
 */

const { execSync } = require('child_process');

console.log('🔍 COMPREHENSIVE TOOL AUDIT STARTING...\n');

// Get all tools
const toolsOutput = execSync(
  `echo '{"jsonrpc": "2.0", "id": 1, "method": "tools/list"}' | node build/index.js --stdio 2>/dev/null`,
  { encoding: 'utf8' }
);

let tools;
try {
  const response = JSON.parse(toolsOutput);
  tools = response.result.tools;
} catch (error) {
  console.error('❌ Failed to parse tools output');
  process.exit(1);
}

console.log(`📊 Total tools found: ${tools.length}`);
console.log('=' * 60);

// 1. AUDIT: Name length violations
console.log('\n🚨 AUDIT 1: Name Length Violations (>64 chars)');
const longNames = tools.filter((tool) => tool.name.length > 64);
console.log(`Found ${longNames.length} tools with names > 64 characters:`);
longNames.forEach((tool, index) => {
  console.log(`${index + 1}. ${tool.name} (${tool.name.length} chars)`);
});

// 2. AUDIT: Generic descriptions
console.log('\n🚨 AUDIT 2: Generic/Useless Descriptions');
const genericDescriptions = tools.filter(
  (tool) =>
    /^(Create|Update|Delete|Read|Get|Post|Put|Patch)$/.test(tool.description) ||
    tool.description.length < 10
);
console.log(`Found ${genericDescriptions.length} tools with generic descriptions:`);
genericDescriptions.forEach((tool, index) => {
  console.log(`${index + 1}. ${tool.name}: "${tool.description}"`);
});

// 3. AUDIT: POST/PUT/PATCH without body guidance
console.log('\n🚨 AUDIT 3: POST/PUT/PATCH Tools Missing Body Guidance');
const mutatingTools = tools.filter(
  (tool) =>
    tool.name.startsWith('post') ||
    tool.name.startsWith('put') ||
    tool.name.startsWith('patch') ||
    (tool.name.includes('-/crm/') &&
      (tool.name.includes('post-') || tool.name.includes('put-') || tool.name.includes('patch-')))
);

const missingBodyGuidance = mutatingTools.filter(
  (tool) =>
    !tool.description.includes('REQUIRES body parameter') &&
    !tool.description.includes('body:') &&
    tool.description !== 'Associate an object with another object' // Some associations might not need body
);

console.log(`Found ${missingBodyGuidance.length} POST/PUT/PATCH tools without body guidance:`);
missingBodyGuidance.forEach((tool, index) => {
  console.log(`${index + 1}. ${tool.name}: "${tool.description}"`);
});

// 4. AUDIT: Naming consistency (old vs new format)
console.log('\n🚨 AUDIT 4: Naming Format Inconsistency');
const oldFormat = tools.filter((tool) => tool.name.includes('-/crm/'));
const newFormat = tools.filter((tool) => tool.name.match(/^(get|post|put|patch|delete)_v\d+_/));
const otherFormat = tools.filter(
  (tool) => !tool.name.includes('-/crm/') && !tool.name.match(/^(get|post|put|patch|delete)_v\d+_/)
);

console.log(`Old format (-/crm/): ${oldFormat.length} tools`);
console.log(`New format (_v3_): ${newFormat.length} tools`);
console.log(`Other format: ${otherFormat.length} tools`);

if (oldFormat.length > 0) {
  console.log('\nOld format examples:');
  oldFormat.slice(0, 5).forEach((tool) => console.log(`  - ${tool.name}`));
}

// 5. AUDIT: Duplicate names
console.log('\n🚨 AUDIT 5: Duplicate Tool Names');
const nameMap = {};
tools.forEach((tool) => {
  if (nameMap[tool.name]) {
    nameMap[tool.name]++;
  } else {
    nameMap[tool.name] = 1;
  }
});

const duplicates = Object.entries(nameMap).filter(([name, count]) => count > 1);
console.log(`Found ${duplicates.length} duplicate names:`);
duplicates.forEach(([name, count]) => {
  console.log(`  - "${name}" appears ${count} times`);
});

// SUMMARY
console.log('\n' + '=' * 60);
console.log('📋 AUDIT SUMMARY:');
console.log(`❌ Name length violations: ${longNames.length}`);
console.log(`❌ Generic descriptions: ${genericDescriptions.length}`);
console.log(`❌ Missing body guidance: ${missingBodyGuidance.length}`);
console.log(`⚠️  Old format names: ${oldFormat.length}`);
console.log(`❌ Duplicate names: ${duplicates.length}`);

const totalIssues =
  longNames.length +
  genericDescriptions.length +
  missingBodyGuidance.length +
  oldFormat.length +
  duplicates.length;
console.log(`\n🎯 TOTAL ISSUES FOUND: ${totalIssues}`);

if (totalIssues === 0) {
  console.log('✅ ALL TOOLS PASS AUDIT! 🎉');
} else {
  console.log('🚨 TOOLS NEED FIXES BEFORE TESTING');
  console.log('\n💡 RECOMMENDED ACTIONS:');
  if (longNames.length > 0) console.log('  1. Run name shortening algorithm');
  if (genericDescriptions.length > 0) console.log('  2. Enhance generic descriptions');
  if (missingBodyGuidance.length > 0) console.log('  3. Add body parameter guidance');
  if (oldFormat.length > 0) console.log('  4. Convert old format names to new format');
  if (duplicates.length > 0) console.log('  5. Resolve duplicate names');
}
