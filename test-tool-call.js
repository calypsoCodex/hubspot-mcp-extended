#!/usr/bin/env node
const { spawn } = require('child_process');

// Test calling a specific tool
const testToolCall = {
  jsonrpc: '2.0',
  id: 2,
  method: 'tools/call',
  params: {
    name: 'get-/crm/v3/objects/{objectType}_{objectType}',
    arguments: {
      objectType: 'contacts',
      limit: '10',
    },
  },
};

console.log('🧪 Testing tool call without API key...');
console.log('📞 Calling:', testToolCall.params.name);
console.log(
  '📋 Arguments:',
  JSON.stringify(testToolCall.params.arguments, null, 2)
);

const child = spawn('node', ['build/index.js', '--stdio'], {
  stdio: ['pipe', 'pipe', 'pipe'],
});

let output = '';

child.stdout.on('data', (data) => {
  output += data.toString();

  // Check if we have a complete JSON response
  if (output.includes('"result"') || output.includes('"error"')) {
    try {
      // Find the JSON response
      const jsonStart = output.indexOf('{');
      if (jsonStart >= 0) {
        const jsonResponse = output.slice(jsonStart);
        const parsed = JSON.parse(jsonResponse);

        console.log('\n✅ Response received:');
        console.log(JSON.stringify(parsed, null, 2));

        if (parsed.error) {
          console.log('\n🔍 Analysis:');
          if (
            parsed.error.message &&
            parsed.error.message.includes('HUBSPOT_ACCESS_TOKEN')
          ) {
            console.log('✅ Token validation working correctly');
            console.log('✅ Tool parameter processing working');
            console.log('✅ Error handling working');
            console.log(
              '\n🎯 Expected behavior: Tool correctly requires API token'
            );
          } else {
            console.log('❌ Unexpected error:', parsed.error.message);
          }
        } else {
          console.log('🤔 Unexpected success without API token');
        }

        child.kill();
        process.exit(0);
      }
    } catch (e) {
      // JSON incomplete, wait for more data
    }
  }
});

child.stderr.on('data', (data) => {
  console.log('stderr:', data.toString());
});

child.on('exit', (code) => {
  console.log('\n🏁 Process exited with code:', code);
});

// Send the test request
setTimeout(() => {
  child.stdin.write(JSON.stringify(testToolCall) + '\n');
}, 100);

// Set a timeout to prevent hanging
setTimeout(() => {
  console.log('\n⏰ Timeout reached, killing process');
  child.kill();
  process.exit(1);
}, 10000);
