#!/usr/bin/env node
const { spawn } = require('child_process');

/**
 * Smart sanitization function for tool names (matches validate-names.ts logic)
 * @param {string} name Original tool name
 * @returns {string} Sanitized name that complies with Claude Desktop requirements
 */
function sanitizeName(name) {
  let sanitized = name;

  // Replace all '/' with '-'
  sanitized = sanitized.replace(/\//g, '-');

  // Replace dynamic segments
  sanitized = sanitized.replace(/\{objectType\}/g, 'objtype');
  sanitized = sanitized.replace(/\{objectId\}/g, 'objid');
  sanitized = sanitized.replace(/\{[^}]+\}/g, 'var'); // Generic {...} -> 'var'

  // Remove duplicate action suffixes (e.g., '_read_read' -> '_read')
  sanitized = sanitized.replace(/(_(\w+))_\2$/, '$1'); // Remove trailing duplicate like '_read_read' -> '_read'
  sanitized = sanitized.replace(/(_(\w+))_\2_/g, '$1_'); // Remove middle duplicates like '_archive_archive_' -> '_archive_'

  // Collapse multiple consecutive dashes/underscores into single
  sanitized = sanitized.replace(/[-_]{2,}/g, (match) => match[0]); // Keep the first character type

  // Ensure only valid characters [a-zA-Z0-9_-]
  sanitized = sanitized.replace(/[^a-zA-Z0-9_-]/g, '');

  // Smart truncation to preserve unique suffixes
  if (sanitized.length > 64) {
    // Extract meaningful suffix (last action after last dash/underscore)
    const lastSeparatorIndex = Math.max(sanitized.lastIndexOf('-'), sanitized.lastIndexOf('_'));
    if (lastSeparatorIndex > 50) {
      // Only if we have enough room for meaningful prefix
      const suffix = sanitized.substring(lastSeparatorIndex);
      const prefix = sanitized.substring(0, 64 - suffix.length);
      sanitized = prefix + suffix;
    } else {
      // Fallback to simple truncation
      sanitized = sanitized.substring(0, 64);
    }
  }

  return sanitized;
}

console.log('🧪 Testing tool schemas and validation...');

// Get the list of tools first
function getToolsList() {
  return new Promise((resolve, reject) => {
    const child = spawn('node', ['build/index.js', '--stdio'], {
      stdio: ['pipe', 'pipe', 'pipe'],
    });

    let output = '';

    child.stdout.on('data', (data) => {
      output += data.toString();

      if (output.includes('"result"')) {
        try {
          const jsonStart = output.indexOf('{');
          const jsonResponse = output.slice(jsonStart);
          const parsed = JSON.parse(jsonResponse);

          child.kill();
          resolve(parsed.result.tools);
        } catch (e) {
          // JSON incomplete
        }
      }
    });

    child.stderr.on('data', () => {}); // Ignore stderr

    setTimeout(() => {
      child.stdin.write('{"jsonrpc": "2.0", "id": 1, "method": "tools/list"}\n');
    }, 100);

    setTimeout(() => {
      child.kill();
      reject(new Error('Timeout'));
    }, 10000);
  });
}

async function testSchemas() {
  try {
    console.log('📋 Fetching tools list...');
    const tools = await getToolsList();

    console.log(`✅ Found ${tools.length} tools`);

    // Test a few representative tools
    const testTools = [
      tools.find((t) => t.name.includes('contacts') && t.name.includes('get')),
      tools.find((t) => t.name.includes('companies') && t.name.includes('post')),
      tools.find((t) => t.name.includes('deals') && t.name.includes('patch')),
      tools.find((t) => t.name.includes('batch') && t.name.includes('read')),
    ].filter(Boolean);

    console.log('\n🔍 Testing representative tool schemas:');

    let allValid = true;

    for (const tool of testTools) {
      console.log(`\n🧪 Testing: ${tool.name}`);
      console.log(`   Description: ${tool.description}`);

      // Validate schema structure
      const schema = tool.inputSchema;
      const isValid =
        schema && schema.type === 'object' && schema.properties && Array.isArray(schema.required);

      console.log(`   Schema valid: ${isValid ? '✅' : '❌'}`);

      if (isValid) {
        console.log(`   Required params: ${schema.required.join(', ')}`);
        console.log(`   Available params: ${Object.keys(schema.properties).join(', ')}`);

        // Check if required parameters have descriptions
        const hasDescriptions = schema.required.every(
          (param) => schema.properties[param] && schema.properties[param].description
        );

        console.log(`   Has descriptions: ${hasDescriptions ? '✅' : '❌'}`);

        if (!hasDescriptions) allValid = false;
      } else {
        allValid = false;
      }
    }

    console.log(`\n🏁 Schema validation: ${allValid ? '✅ ALL VALID' : '❌ ISSUES FOUND'}`);

    // Test tool name uniqueness
    const names = tools.map((t) => t.name);
    const uniqueNames = new Set(names);
    const hasUniqueNames = names.length === uniqueNames.size;

    console.log(
      `\n🔗 Tool name uniqueness: ${hasUniqueNames ? '✅ ALL UNIQUE' : '❌ DUPLICATES FOUND'}`
    );

    if (!hasUniqueNames) {
      console.log(`   Total tools: ${names.length}, Unique names: ${uniqueNames.size}`);
    }

    // Check tool names with smart truncation (Claude Desktop compatibility)
    const longNames = tools.filter((t) => {
      const sanitized = sanitizeName(t.name);
      return sanitized.length > 64; // Should never happen with smart truncation
    });
    const hasValidNames = longNames.length === 0;

    console.log(
      `\n📏 Tool name length check with smart truncation: ${
        hasValidNames
          ? '✅ ALL VALID AFTER SANITIZATION'
          : `❌ ${longNames.length} NAMES STILL TOO LONG`
      }`
    );

    if (!hasValidNames) {
      console.log('   Names that remain too long after sanitization:');
      longNames.forEach((t) => {
        const sanitized = sanitizeName(t.name);
        console.log(`     ${t.name} -> ${sanitized} (${sanitized.length} chars)`);
      });
    }

    const overallValid = allValid && hasUniqueNames && hasValidNames;

    console.log(`\n🎯 Overall validation: ${overallValid ? '✅ PASSED' : '❌ NEEDS FIXES'}`);

    return overallValid;
  } catch (error) {
    console.error('❌ Test failed:', error.message);
    return false;
  }
}

testSchemas().then((success) => {
  process.exit(success ? 0 : 1);
});
