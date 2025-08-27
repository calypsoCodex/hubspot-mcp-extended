import { Server } from '@modelcontextprotocol/sdk/server/index.js';
import { StdioServerTransport } from '@modelcontextprotocol/sdk/server/stdio.js';
import { ListToolsRequestSchema, CallToolRequestSchema } from '@modelcontextprotocol/sdk/types.js';

const server = new Server(
  {
    name: 'test-mcp-server',
    version: '1.0.0',
  },
  {
    capabilities: { tools: {} },
  }
);

// Generate 77 test tools
const tools = [];
for (let i = 1; i <= 77; i++) {
  tools.push({
    name: `test_tool_${i}`,
    description: `Test tool number ${i}`,
    inputSchema: { type: 'object', properties: {} },
  });
}

server.setRequestHandler(ListToolsRequestSchema, async () => {
  console.error(`[TEST-MCP] ListTools request - sending ${tools.length} tools`);
  return { tools };
});

server.setRequestHandler(CallToolRequestSchema, async (request) => {
  return { content: [{ type: 'text', text: `Called ${request.params.name}` }] };
});

const transport = new StdioServerTransport();
server.connect(transport);
console.error('Test MCP server running with 77 tools');
