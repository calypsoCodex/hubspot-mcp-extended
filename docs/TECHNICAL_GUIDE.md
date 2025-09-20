# Technical Guide: HubSpot MCP Extended Server

This document provides a deep dive into the development process, architectural decisions, and technical solutions implemented in this project. It is intended for developers who want to understand, maintain, or extend the MCP server.

## 1. MCP Generation Process

The MCP servers were not built from scratch. They were generated using the `openapi-mcp-generator` tool and then heavily customized.

### Source Specifications

The process starts with the official HubSpot OpenAPI specifications, cloned from their public repository: `HubSpot/HubSpot-public-api-spec-collection`.

### Generation Steps

1.  **Combine Specifications:** The HubSpot API is defined across dozens of separate OpenAPI files. The `combine-openapi.js` script was created to merge multiple specification files into a single, valid OpenAPI JSON file. This is a necessary prerequisite for the generator.

2.  **Generate MCP Project:** The `openapi-mcp-generator` is used on the combined spec file to scaffold the basic MCP server project, including all the tool definitions and API call logic.

3.  **Refine and Correct:** The raw generated output is not directly usable. The `refine-spec.js` and `fix-json.js` scripts were developed to programmatically clean up the generated specification, removing unsupported constructs and preparing it for the final step.

4.  **Apply Manual Patches:** Critical manual corrections are required post-generation to make the server compatible with both HubSpot's API and Claude Desktop. These are detailed in the next section.

## 2. Critical Bugs and Solutions

During development, several critical issues were identified with the auto-generated code. The following patches are mandatory for the servers to function correctly.

### Bug 1: 64-Character Limit on Tool Names

- **Problem:** Claude Desktop imposes a strict 64-character limit on tool names (`tool.name`). Many of HubSpot's auto-generated tool names, especially for the Associations API, exceed this limit, causing the MCP to fail loading.
- **Solution:** The `deterministicName` function in `src/index.ts` now includes:
  - Smart abbreviation mapping for common terms
  - Automatic uniqueness tracking with suffix generation
  - Length validation under 64 characters
  - Fallback truncation for edge cases
    **Result**: All 95 tools have unique names under 64 characters.

### Bug 2: Incorrect Authentication for Private Apps

- **Problem:** The HubSpot API requires an `Authorization: Bearer <token>` header for private app authentication. The `openapi-mcp-generator` incorrectly sets up a generic `apiKey` handler that fails to send the correct header.
- **Solution:** A manual patch is applied to the `src/index.ts` file within each MCP project. The `executeApiTool` function is modified to intercept API calls using the `private_apps` security scheme and explicitly inject the correct `Authorization: Bearer` header.

### Bug 3: Missing `stdio` Transport Layer

- **Problem:** The generated server code only supports a web server transport (`WebServerTransport`). Claude Desktop communicates with MCPs via standard input/output (`stdio`). Without this, the server cannot be launched by the agent.
- **Solution:** The `main` function in `src/index.ts` is replaced with a custom implementation. This new `main` function checks the process arguments (`process.argv`) for a `--stdio` flag. If the flag is present, it instantiates a `StdioServerTransport`; otherwise, it defaults to the web server. This allows the same codebase to be used for both testing (web) and production (stdio).

## 3. Current Architecture: Optimized Monolithic MCP

- **Evolution:** After initial multi-MCP experiments, the architecture evolved to a single, optimized MCP server providing comprehensive HubSpot API coverage.
- **Solution:** The current implementation successfully manages 95 tools by:
  - Efficient tool naming (under 64 characters)
  - Optimized API call patterns
  - Proper error handling and resource management
  - Streamlined authentication flow

### Key Architectural Components

1. **Single Server Process**: One MCP server handles all HubSpot API interactions
2. **Modular Code Structure**: Internal organization by API domain (auth/, services/, tools/, utils/)
3. **Type-Safe Implementation**: Full TypeScript coverage with runtime validation
4. **Docker Containerization**: Consistent deployment across environments
5. **Professional Development Workflow**: CI/CD, testing, linting, and formatting

## 4. Development Environment

### Modern Toolchain

- **TypeScript**: Type safety and developer experience
- **ESLint**: Code quality and consistency
- **Prettier**: Automatic code formatting
- **Jest**: Testing framework with coverage
- **Nodemon**: Hot reloading for development

### Build Process

1. **Development**: `npm run dev` - Hot reloading with ts-node
2. **Testing**: `npm test` - Jest test suite
3. **Quality**: `npm run lint` && `npm run format`
4. **Build**: `npm run build` - TypeScript compilation
5. **Production**: `npm start` - Built server execution
