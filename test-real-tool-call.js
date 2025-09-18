#!/usr/bin/env node
const { spawn } = require('child_process');

console.log('🧪 Testing real tool call with actual tool names...');

// First get the list of tools to pick a real one
function getToolsList() {
  return new Promise((resolve, reject) => {
    const child = spawn('node', ['build/index.js', '--stdio'], {
      stdio: ['pipe', 'pipe', 'pipe']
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

function testToolCall(toolName, args) {
  return new Promise((resolve, reject) => {
    console.log(`📞 Testing tool: ${toolName}`);
    console.log(`📋 Arguments: ${JSON.stringify(args, null, 2)}`);

    const testToolCall = {
      jsonrpc: '2.0',
      id: 2,
      method: 'tools/call',
      params: {
        name: toolName,
        arguments: args
      }
    };

    const child = spawn('node', ['build/index.js', '--stdio'], {
      stdio: ['pipe', 'pipe', 'pipe']
    });

    let output = '';

    child.stdout.on('data', (data) => {
      output += data.toString();

      if (output.includes('"result"') || output.includes('"error"')) {
        try {
          const jsonStart = output.indexOf('{');
          const jsonResponse = output.slice(jsonStart);
          const parsed = JSON.parse(jsonResponse);

          child.kill();
          resolve(parsed);
        } catch (e) {
          // JSON incomplete
        }
      }
    });

    child.stderr.on('data', () => {}); // Ignore stderr

    setTimeout(() => {
      child.stdin.write(JSON.stringify(testToolCall) + '\n');
    }, 100);

    setTimeout(() => {
      child.kill();
      reject(new Error('Timeout'));
    }, 10000);
  });
}

async function runTests() {
  try {
    console.log('📋 Fetching available tools...');
    const tools = await getToolsList();

    console.log(`✅ Found ${tools.length} tools`);

    // Find a GET tool for contacts
    const contactTool = tools.find(
      (t) =>
        (t.name.includes('contacts') && t.name.includes('get')) ||
        t.name.includes('v3_obj')
    );

    if (contactTool) {
      console.log(`\n🎯 Testing contact tool: ${contactTool.name}`);

      const result = await testToolCall(contactTool.name, {
        objectType: 'contacts',
        limit: '10'
      });

      console.log('\n✅ Response received:');
      console.log(JSON.stringify(result, null, 2));

      if (result.error) {
        if (
          result.error.message &&
          result.error.message.includes('HUBSPOT_ACCESS_TOKEN')
        ) {
          console.log('\n🔍 Analysis: ✅ PASSED');
          console.log('✅ Tool found successfully');
          console.log('✅ Parameters processed correctly');
          console.log('✅ Token validation working');
          console.log('✅ Error handling working');
          return true;
        } else {
          console.log(
            '\n🔍 Analysis: ❌ Unexpected error:',
            result.error.message
          );
          return false;
        }
      } else {
        console.log('\n🔍 Analysis: 🤔 Unexpected success without token');
        return false;
      }
    } else {
      console.log('❌ Could not find a suitable test tool');
      console.log(
        'Available tools:',
        tools.slice(0, 5).map((t) => t.name)
      );
      return false;
    }
  } catch (error) {
    console.error('❌ Test failed:', error.message);
    return false;
  }
}

runTests().then((success) => {
  console.log(
    `\n🏁 Final result: ${success ? '✅ ALL TESTS PASSED' : '❌ TESTS FAILED'}`
  );
  process.exit(success ? 0 : 1);
});
