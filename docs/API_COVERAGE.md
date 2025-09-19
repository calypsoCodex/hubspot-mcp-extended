# API Coverage Report

This document provides a comprehensive overview of all available API tools in the HubSpot MCP Extended service.

## Summary

- **Total Services**: 1 (Monolithic Architecture)
- **Total API Tools**: 95
- **Service Type**: Extended CRM + Basic CMS functionality

## HubSpot MCP Extended Service (95 tools)

The service provides comprehensive access to HubSpot's API including CRM operations, content management, and advanced features in a single containerized MCP server.

### Key API Categories:

- **Contacts Management**: Create, read, update, delete, and batch operations for contacts
- **Companies Management**: Full CRUD operations for company records
- **Deals Management**: Pipeline and deal lifecycle management
- **Tickets Management**: Support ticket handling and automation
- **Products Management**: Product catalog and pricing operations
- **Associations (v3 & v4)**: Object relationships and linking
- **Objects Management**: Custom and standard object operations
- **Properties Management**: Custom field definitions and metadata
- **Schemas Management**: Data structure and validation
- **Extended Features**: Advanced CRM operations and integrations

### Example Tools:

With the new unique naming system (v1.1.1), tools are named for clarity:

- `get_v3_obj` - Get CRM objects by type
- `post_v3_obj_b_read` - Batch read operations  
- `patch_v3_obj` - Update object by ID
- `delete_v3_obj` - Archive/delete objects
- `post_v4_assoc_b_create` - Create object associations
- `get_v3_props` - Manage object properties
- `get_v3_schema` - Work with custom schemas

## Service Architecture

### HubSpot MCP Extended

- **Container**: `hubspot-mcp-extended-server`
- **Image**: `hubspot-mcp-extended:1.0.0`
- **Claude Config**: `hubspot-crm-extended`
- **Focus**: Comprehensive HubSpot API access (CRM + Extended features)
- **Status**: ✅ Stable

### Technical Details

- **Architecture**: Monolithic service for performance and simplicity
- **Port**: Internal container communication
- **Authentication**: Private app tokens via environment variables
- **Transport**: Docker exec with stdio communication

## Getting Started

1. Ensure Docker container `hubspot-mcp-extended-server` is running
2. Verify Claude Desktop is configured with `hubspot-crm-extended` service
3. Use the tools through Claude Desktop interface

For detailed setup instructions, see the main [README.md](../README.md).

## Technical Implementation

- **Generated from**: Official HubSpot OpenAPI specifications (Extended set)
- **Authentication**: Private app tokens via Docker environment injection
- **Deployment**: Containerized service with hot-reload capability
- **Communication**: Claude Desktop → Docker exec → MCP server
- **API Standards**: RESTful APIs with OpenAPI 3.0 specifications
- **Error Handling**: Comprehensive error responses and status codes

## Next Steps

For detailed setup and configuration instructions, refer to:

- [README.md](../README.md) - Quick start guide
- [TECHNICAL_GUIDE.md](TECHNICAL_GUIDE.md) - Detailed technical documentation
- [Container setup](../Dockerfile)
