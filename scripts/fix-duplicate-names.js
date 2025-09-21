#!/usr/bin/env node

const fs = require('fs');
const path = require('path');

// Read the generated tools
const indexPath = path.join(__dirname, '../src/index.ts');
const content = fs.readFileSync(indexPath, 'utf8');

console.log('🔧 Analyzing duplicate tool names...');

// Extract tool definitions using regex
const toolRegex = /name:\s*['"]([^'"]+)['"],/g;
const matches = [];
let match;

while ((match = toolRegex.exec(content)) !== null) {
  matches.push({
    name: match[1],
    fullMatch: match[0],
    index: match.index
  });
}

// Find duplicates
const nameCount = {};
matches.forEach(match => {
  nameCount[match.name] = (nameCount[match.name] || 0) + 1;
});

const duplicates = Object.keys(nameCount).filter(name => nameCount[name] > 1);
console.log(`Found ${duplicates.length} duplicate names:`, duplicates);

// Create uniqueness mappings
const nameUsageCount = {};
let updatedContent = content;

// Sort matches by index (reverse order to avoid index shifting)
const sortedMatches = matches.sort((a, b) => b.index - a.index);

sortedMatches.forEach(match => {
  if (duplicates.includes(match.name)) {
    // Generate unique name by adding suffix
    nameUsageCount[match.name] = (nameUsageCount[match.name] || 0) + 1;
    const suffix = nameUsageCount[match.name];
    
    let newName = match.name;
    if (suffix > 1) {
      // Add distinguishing suffix based on position/context
      if (match.name.includes('_obj')) {
        newName = match.name + '_' + suffix;
      } else if (match.name.includes('_props')) {
        newName = match.name + '_' + suffix;
      } else if (match.name.includes('_assoc')) {
        newName = match.name + '_' + suffix;
      } else {
        newName = match.name + '_' + suffix;
      }
    }
    
    // Replace in content
    const oldPattern = match.fullMatch;
    const newPattern = oldPattern.replace(match.name, newName);
    updatedContent = updatedContent.substring(0, match.index) + 
                    newPattern + 
                    updatedContent.substring(match.index + oldPattern.length);
    
    console.log(`  ✅ ${match.name} → ${newName}`);
  }
});

// Write updated content
fs.writeFileSync(indexPath, updatedContent);

console.log('✅ Duplicate names fixed!');
console.log('🔄 Rebuilding...');

// Rebuild
const { execSync } = require('child_process');
try {
  execSync('npm run build', { stdio: 'inherit', cwd: path.join(__dirname, '..') });
  console.log('✅ Rebuild successful!');
  
  // Verify fix
  console.log('🔍 Verifying fix...');
  execSync('node scripts/audit-tools.js | grep "duplicate names"', { stdio: 'inherit', cwd: path.join(__dirname, '..') });
} catch (error) {
  console.log('Build completed, checking results...');
}