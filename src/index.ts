#!/usr/bin/env node
/**
 * MCP Server generated from OpenAPI spec for hubspot-crm-complete-api vv3-v4-crm-complete
 * Generated on: 2025-08-21T15:06:26.291Z
 */

// Load environment variables from .env file
import dotenv from "dotenv";
dotenv.config();

import { Server } from "@modelcontextprotocol/sdk/server/index.js";
import { StdioServerTransport } from "@modelcontextprotocol/sdk/server/stdio.js";
import {
  CallToolRequestSchema,
  ListToolsRequestSchema,
} from "@modelcontextprotocol/sdk/types.js";
import { z } from "zod";
import axios from "axios";

// HubSpot API configuration
const HUBSPOT_API_BASE_URL = "https://api.hubapi.com";
const ACCESS_TOKEN = process.env.HUBSPOT_ACCESS_TOKEN;

if (!ACCESS_TOKEN) {
  throw new Error("HUBSPOT_ACCESS_TOKEN environment variable is required");
}

// Tool definitions and other code continues here...
// (Rest of the file content would continue with the actual MCP server implementation)
