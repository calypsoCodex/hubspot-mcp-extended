#!/usr/bin/env node
// Test URL construction logic without making real API calls

console.log('🧪 Testing URL construction logic...');

// Simulate the substituteEndpoint function
function substituteEndpoint(template, params) {
  let endpoint = template;

  // Replace path parameters like {objectType}, {objectId}, etc.
  Object.keys(params).forEach((key) => {
    const placeholder = `{${key}}`;
    if (endpoint.includes(placeholder)) {
      endpoint = endpoint.replace(new RegExp(placeholder, 'g'), params[key]);
    }
  });

  return endpoint;
}

// Test cases
const testCases = [
  {
    template: '/crm/v3/objects/{objectType}',
    params: { objectType: 'contacts', limit: '10' },
    expected: '/crm/v3/objects/contacts',
  },
  {
    template: '/crm/v3/objects/{objectType}/{objectId}',
    params: { objectType: 'companies', objectId: '12345' },
    expected: '/crm/v3/objects/companies/12345',
  },
  {
    template: '/crm/v3/objects/{objectType}/batch/read',
    params: { objectType: 'deals' },
    expected: '/crm/v3/objects/deals/batch/read',
  },
];

console.log('\n📋 Testing URL substitution:');
let allPassed = true;

testCases.forEach((testCase, index) => {
  const result = substituteEndpoint(testCase.template, testCase.params);
  const passed = result === testCase.expected;

  console.log(`\n🧪 Test ${index + 1}:`);
  console.log(`   Template: ${testCase.template}`);
  console.log(`   Params: ${JSON.stringify(testCase.params)}`);
  console.log(`   Expected: ${testCase.expected}`);
  console.log(`   Result: ${result}`);
  console.log(`   Status: ${passed ? '✅ PASS' : '❌ FAIL'}`);

  if (!passed) allPassed = false;
});

// Test query parameter extraction
console.log('\n📋 Testing query parameter logic:');

function extractQueryParams(args, endpointTemplate) {
  const queryParams = {};
  Object.keys(args).forEach((key) => {
    // Skip path parameters that were already substituted and body
    if (!endpointTemplate.includes(`{${key}}`) && key !== 'body') {
      queryParams[key] = args[key];
    }
  });
  return queryParams;
}

const queryTests = [
  {
    args: { objectType: 'contacts', limit: '10', after: 'abc123' },
    template: '/crm/v3/objects/{objectType}',
    expected: { limit: '10', after: 'abc123' },
  },
  {
    args: {
      objectType: 'deals',
      objectId: '456',
      properties: 'name,amount',
    },
    template: '/crm/v3/objects/{objectType}/{objectId}',
    expected: { properties: 'name,amount' },
  },
];

queryTests.forEach((test, index) => {
  const result = extractQueryParams(test.args, test.template);
  const passed = JSON.stringify(result) === JSON.stringify(test.expected);

  console.log(`\n🧪 Query Test ${index + 1}:`);
  console.log(`   Args: ${JSON.stringify(test.args)}`);
  console.log(`   Template: ${test.template}`);
  console.log(`   Expected: ${JSON.stringify(test.expected)}`);
  console.log(`   Result: ${JSON.stringify(result)}`);
  console.log(`   Status: ${passed ? '✅ PASS' : '❌ FAIL'}`);

  if (!passed) allPassed = false;
});

console.log(
  `\n🏁 Overall Result: ${
    allPassed ? '✅ ALL TESTS PASSED' : '❌ SOME TESTS FAILED'
  }`
);

if (allPassed) {
  console.log('🎯 URL construction logic is working correctly!');
} else {
  console.log('⚠️  URL construction has issues that need fixing.');
}
