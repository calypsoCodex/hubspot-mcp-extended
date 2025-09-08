#!/usr/bin/env node
/**
 * MCP Server generated from OpenAPI spec for hubspot-crm-complete-api vv3-v4-crm-complete
 * Generated on: 2025-08-21T15:06:26.291Z
 */

// Load environment variables from .env file
import dotenv from 'dotenv';
dotenv.config();

import { Server } from '@modelcontextprotocol/sdk/server/index.js';
import { StdioServerTransport } from '@modelcontextprotocol/sdk/server/stdio.js';
import {
  CallToolRequestSchema,
  ListToolsRequestSchema,
  type Tool,
  type CallToolResult,
  type CallToolRequest,
} from '@modelcontextprotocol/sdk/types.js';
import { z, ZodError } from 'zod';
import { jsonSchemaToZod } from 'json-schema-to-zod';
import axios, { type AxiosRequestConfig, type AxiosError } from 'axios';

/**
 * Type definition for JSON objects
 */
type JsonObject = Record<string, any>;

/**
 * Sanitizes sensitive information from API responses for safe logging
 */
function sanitizeResponseForLogging(data: any): any {
  if (!data || typeof data !== 'object') {
    return data;
  }

  const sensitiveFields = [
    'access_token',
    'refresh_token',
    'token',
    'password',
    'secret',
    'key',
    'authorization',
    'auth',
    'credential',
    'bearer',
    'api_key',
    'private_key',
    'client_secret',
    'session_id',
    'session_token',
  ];

  const sanitized = Array.isArray(data) ? [...data] : { ...data };

  const sanitizeObject = (obj: any): any => {
    if (!obj || typeof obj !== 'object') {
      return obj;
    }

    if (Array.isArray(obj)) {
      return obj.map(sanitizeObject);
    }

    const result: any = {};
    for (const [key, value] of Object.entries(obj)) {
      const lowerKey = key.toLowerCase();
      const isSensitive = sensitiveFields.some((field) =>
        lowerKey.includes(field),
      );

      if (isSensitive) {
        result[key] = '[REDACTED]';
      } else if (typeof value === 'object' && value !== null) {
        result[key] = sanitizeObject(value);
      } else {
        result[key] = value;
      }
    }
    return result;
  };

  return sanitizeObject(sanitized);
}

/**
 * Interface for OAuth configuration
 */
interface OAuthConfig {
  clientId: string;
  clientSecret: string;
  redirectUri?: string;
  scopes?: string[];
  tokenUrl?: string;
  authUrl?: string;
  refreshToken?: string;
  accessToken?: string;
  expiresAt?: number;
}

/**
 * OAuth Token Response interface
 */
interface TokenResponse {
  access_token: string;
  refresh_token?: string;
  expires_in?: number;
  token_type?: string;
  scope?: string;
}

/**
 * Class to handle OAuth2 authentication for HubSpot API
 */
class HubSpotOAuth {
  private config: OAuthConfig;
  private tokenCache: TokenResponse | null = null;
  private tokenExpiresAt: number = 0;

  constructor(config: OAuthConfig) {
    this.config = {
      tokenUrl: 'https://api.hubapi.com/oauth/v1/token',
      authUrl: 'https://app.hubspot.com/oauth/authorize',
      ...config,
    };
  }

  /**
   * Check if the current access token is expired
   */
  private isTokenExpired(): boolean {
    return Date.now() >= this.tokenExpiresAt;
  }

  /**
   * Acquire a new OAuth2 access token
   */
  async acquireOAuth2Token(): Promise<string> {
    const tokenUrl = this.config.tokenUrl!;

    try {
      console.error('Requesting OAuth2 token from token endpoint');

      const params = new URLSearchParams();
      params.append('grant_type', 'refresh_token');
      params.append('client_id', this.config.clientId);
      params.append('client_secret', this.config.clientSecret);

      if (this.config.refreshToken) {
        params.append('refresh_token', this.config.refreshToken);
      }

      const response = await axios.post<TokenResponse>(tokenUrl, params, {
        headers: {
          'Content-Type': 'application/x-www-form-urlencoded',
        },
      });

      this.tokenCache = response.data;
      this.tokenExpiresAt = Date.now() + (response.data.expires_in || 3600) * 1000;

      return response.data.access_token;
    } catch (error: any) {
      console.error('Failed to acquire OAuth2 token:', error.message);
      throw new Error(`OAuth2 token acquisition failed: ${error.message}`);
    }
  }

  /**
   * Get a valid access token (refresh if needed)
   */
  async getAccessToken(): Promise<string> {
    if (!this.tokenCache || this.isTokenExpired()) {
      return await this.acquireOAuth2Token();
    }
    return this.tokenCache.access_token;
  }

  /**
   * Revoke the current access token
   */
  async revokeToken(): Promise<void> {
    if (!this.tokenCache?.access_token) {
      return;
    }

    try {
      await axios.post(
        'https://api.hubapi.com/oauth/v1/refresh-tokens/' + this.config.refreshToken,
        {},
        {
          headers: {
            Authorization: `Bearer ${this.tokenCache.access_token}`,
          },
        },
      );

      this.tokenCache = null;
      this.tokenExpiresAt = 0;
    } catch (error: any) {
      console.error('Failed to revoke token:', error.message);
    }
  }
}

// Continue with existing server code...
const server = new Server(
  {
    name: 'hubspot-mcp-extended',
    version: '1.0.0',
  },
  {
    capabilities: {
      tools: {},
    },
  },
);

// Initialize and start the server
async function main() {
  const transport = new StdioServerTransport();
  await server.connect(transport);
  console.error('HubSpot MCP Server started');
}

main().catch(console.error);
