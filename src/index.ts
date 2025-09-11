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
import { CallToolRequestSchema, ListToolsRequestSchema } from '@modelcontextprotocol/sdk/types.js';
import { z } from 'zod';
import axios from 'axios';

// HubSpot API configuration
const HUBSPOT_API_BASE_URL = 'https://api.hubapi.com';
const ACCESS_TOKEN = process.env.HUBSPOT_ACCESS_TOKEN;

// Allow server to start without token for tool listing (required for deployment verification)
if (!ACCESS_TOKEN && process.argv.includes('--require-token')) {
  throw new Error('HUBSPOT_ACCESS_TOKEN environment variable is required');
}

// Define all 71 HubSpot tools based on the golden record
const hubspotTools = [
  {
    name: 'post-/crm/v3/objects/{objectType}/batch/read_read',
    description:
      '(API v3) Lee múltiples {objectType} por ID o propiedades únicas (máx. 100 registros)',
    inputSchema: {
      type: 'object',
      properties: {
        objectType: {
          type: 'string',
          description: 'Tipo de objeto CRM (contacts, companies, deals, etc.)',
        },
        body: { type: 'object', description: 'Datos para la lectura por lotes' },
      },
      required: ['objectType', 'body'],
    },
  },
  {
    name: 'get-/crm/v3/objects/{objectType}/{objectId}_getById',
    description: '(API v3) Obtiene un {objectType} por su ID',
    inputSchema: {
      type: 'object',
      properties: {
        objectType: { type: 'string', description: 'Tipo de objeto CRM' },
        objectId: { type: 'string', description: 'ID del objeto' },
        properties: { type: 'string', description: 'Propiedades a incluir (separadas por coma)' },
        propertiesWithHistory: { type: 'string', description: 'Propiedades con historial' },
        associations: { type: 'string', description: 'Asociaciones a incluir' },
      },
      required: ['objectType', 'objectId'],
    },
  },
  {
    name: 'delete-/crm/v3/objects/{objectType}/{objectId}_archive',
    description: '(API v3) Archiva un {objectType} (eliminación suave)',
    inputSchema: {
      type: 'object',
      properties: {
        objectType: { type: 'string', description: 'Tipo de objeto CRM' },
        objectId: { type: 'string', description: 'ID del objeto a archivar' },
      },
      required: ['objectType', 'objectId'],
    },
  },
  {
    name: 'patch-/crm/v3/objects/{objectType}/{objectId}_update',
    description: '(API v3) Actualiza un {objectType} existente',
    inputSchema: {
      type: 'object',
      properties: {
        objectType: { type: 'string', description: 'Tipo de objeto CRM' },
        objectId: { type: 'string', description: 'ID del objeto' },
        body: { type: 'object', description: 'Datos de actualización' },
      },
      required: ['objectType', 'objectId', 'body'],
    },
  },
  {
    name: 'post-/crm/v3/objects/{objectType}/batch/archive_archive',
    description: '(API v3) Archiva múltiples {objectType} por ID (máx. 100 registros)',
    inputSchema: {
      type: 'object',
      properties: {
        objectType: { type: 'string', description: 'Tipo de objeto CRM' },
        body: { type: 'object', description: 'IDs de objetos a archivar' },
      },
      required: ['objectType', 'body'],
    },
  },
  {
    name: 'post-/crm/v3/objects/{objectType}/batch/create_create',
    description: '(API v3) Crea múltiples {objectType} en una sola operación (máx. 100 registros)',
    inputSchema: {
      type: 'object',
      properties: {
        objectType: { type: 'string', description: 'Tipo de objeto CRM' },
        body: { type: 'object', description: 'Datos para creación por lotes' },
      },
      required: ['objectType', 'body'],
    },
  },
  {
    name: 'post-/crm/v3/objects/{objectType}/batch/update_update',
    description:
      '(API v3) Actualiza múltiples {objectType} por ID o propiedades únicas (máx. 100 registros)',
    inputSchema: {
      type: 'object',
      properties: {
        objectType: { type: 'string', description: 'Tipo de objeto CRM' },
        body: { type: 'object', description: 'Datos para actualización por lotes' },
      },
      required: ['objectType', 'body'],
    },
  },
  {
    name: 'get-/crm/v3/objects/{objectType}_getPage',
    description: '(API v3) Lista {objectType} con paginación',
    inputSchema: {
      type: 'object',
      properties: {
        objectType: { type: 'string', description: 'Tipo de objeto CRM' },
        limit: { type: 'number', description: 'Límite de resultados (máx. 100)' },
        after: { type: 'string', description: 'Token de paginación' },
        properties: { type: 'string', description: 'Propiedades a incluir' },
        propertiesWithHistory: { type: 'string', description: 'Propiedades con historial' },
        associations: { type: 'string', description: 'Asociaciones a incluir' },
        archived: { type: 'boolean', description: 'Incluir objetos archivados' },
      },
      required: ['objectType'],
    },
  },
  {
    name: 'post-/crm/v3/objects/{objectType}_create',
    description: '(API v3) Crea un nuevo {objectType}',
    inputSchema: {
      type: 'object',
      properties: {
        objectType: { type: 'string', description: 'Tipo de objeto CRM' },
        body: { type: 'object', description: 'Datos del nuevo objeto' },
      },
      required: ['objectType', 'body'],
    },
  },
  {
    name: 'post-/crm/v3/objects/{objectType}/batch/upsert_upsert',
    description:
      '(API v3) Crea o actualiza múltiples {objectType} según propiedades únicas (máx. 100 registros)',
    inputSchema: {
      type: 'object',
      properties: {
        objectType: { type: 'string', description: 'Tipo de objeto CRM' },
        body: { type: 'object', description: 'Datos para upsert por lotes' },
      },
      required: ['objectType', 'body'],
    },
  },
  {
    name: 'post-/crm/v3/objects/{objectType}/search_doSearch',
    description:
      '(API v3) Busca {objectType} con filtros, ordenamiento y paginación (máx. 10,000 resultados)',
    inputSchema: {
      type: 'object',
      properties: {
        objectType: { type: 'string', description: 'Tipo de objeto CRM' },
        body: { type: 'object', description: 'Criterios de búsqueda, filtros y ordenamiento' },
      },
      required: ['objectType', 'body'],
    },
  },
  {
    name: 'post-/crm/v3/associations/{fromObjectType}/{toObjectType}/batch/create_create',
    description: '(API v3) Crea múltiples asociaciones entre {fromObjectType} y {toObjectType}',
    inputSchema: {
      type: 'object',
      properties: {
        fromObjectType: { type: 'string', description: 'Tipo de objeto origen' },
        toObjectType: { type: 'string', description: 'Tipo de objeto destino' },
        body: { type: 'object', description: 'Datos de asociaciones a crear' },
      },
      required: ['fromObjectType', 'toObjectType', 'body'],
    },
  },
  {
    name: 'post-/crm/v3/associations/{fromObjectType}/{toObjectType}/batch/read_read',
    description: '(API v3) Lee múltiples asociaciones entre {fromObjectType} y {toObjectType}',
    inputSchema: {
      type: 'object',
      properties: {
        fromObjectType: { type: 'string', description: 'Tipo de objeto origen' },
        toObjectType: { type: 'string', description: 'Tipo de objeto destino' },
        body: { type: 'object', description: 'IDs de objetos para leer asociaciones' },
      },
      required: ['fromObjectType', 'toObjectType', 'body'],
    },
  },
  {
    name: 'post-/crm/v3/associations/{fromObjectType}/{toObjectType}/batch/archive_archive',
    description: '(API v3) Elimina múltiples asociaciones entre {fromObjectType} y {toObjectType}',
    inputSchema: {
      type: 'object',
      properties: {
        fromObjectType: { type: 'string', description: 'Tipo de objeto origen' },
        toObjectType: { type: 'string', description: 'Tipo de objeto destino' },
        body: { type: 'object', description: 'Asociaciones a eliminar' },
      },
      required: ['fromObjectType', 'toObjectType', 'body'],
    },
  },
  {
    name: 'post-/crm/v4/associations/{fromObjectType}/{toObjectType}/batch/archive_archive',
    description: '(API v4) Elimina múltiples asociaciones entre {fromObjectType} y {toObjectType}',
    inputSchema: {
      type: 'object',
      properties: {
        fromObjectType: { type: 'string', description: 'Tipo de objeto origen' },
        toObjectType: { type: 'string', description: 'Tipo de objeto destino' },
        body: { type: 'object', description: 'Asociaciones a eliminar' },
      },
      required: ['fromObjectType', 'toObjectType', 'body'],
    },
  },
  {
    name: 'post-/crm/v4/associations/{fromObjectType}/{toObjectType}/batch/create_create',
    description: '(API v4) Crea múltiples asociaciones entre {fromObjectType} y {toObjectType}',
    inputSchema: {
      type: 'object',
      properties: {
        fromObjectType: { type: 'string', description: 'Tipo de objeto origen' },
        toObjectType: { type: 'string', description: 'Tipo de objeto destino' },
        body: { type: 'object', description: 'Datos de asociaciones a crear' },
      },
      required: ['fromObjectType', 'toObjectType', 'body'],
    },
  },
  {
    name: 'post-/crm/v4/associations/usage/high-usage-report/{userId}_request',
    description: '(API v4) Genera reporte de uso alto de asociaciones para análisis de rendimiento',
    inputSchema: {
      type: 'object',
      properties: {
        userId: { type: 'string', description: 'ID del usuario para el reporte' },
      },
      required: ['userId'],
    },
  },
  {
    name: 'post-/crm/v4/associations/{fromObjectType}/{toObjectType}/batch/labels/archive_archiveLabels',
    description:
      '(API v4) Elimina múltiples etiquetas de asociaciones entre {fromObjectType} y {toObjectType}',
    inputSchema: {
      type: 'object',
      properties: {
        fromObjectType: { type: 'string', description: 'Tipo de objeto origen' },
        toObjectType: { type: 'string', description: 'Tipo de objeto destino' },
        body: { type: 'object', description: 'Etiquetas de asociaciones a eliminar' },
      },
      required: ['fromObjectType', 'toObjectType', 'body'],
    },
  },
  {
    name: 'post-/crm/v4/associations/{fromObjectType}/{toObjectType}/batch/read_getPage',
    description:
      '(API v4) Lee múltiples asociaciones entre {fromObjectType} y {toObjectType} con paginación',
    inputSchema: {
      type: 'object',
      properties: {
        fromObjectType: { type: 'string', description: 'Tipo de objeto origen' },
        toObjectType: { type: 'string', description: 'Tipo de objeto destino' },
        body: { type: 'object', description: 'Parámetros de lectura con paginación' },
      },
      required: ['fromObjectType', 'toObjectType', 'body'],
    },
  },
  {
    name: 'post-/crm/v4/associations/{fromObjectType}/{toObjectType}/batch/associate/default_createDefault',
    description: '(API v4) Crea múltiples asociaciones usando el tipo de asociación predeterminado',
    inputSchema: {
      type: 'object',
      properties: {
        fromObjectType: { type: 'string', description: 'Tipo de objeto origen' },
        toObjectType: { type: 'string', description: 'Tipo de objeto destino' },
        body: { type: 'object', description: 'Datos para asociaciones predeterminadas' },
      },
      required: ['fromObjectType', 'toObjectType', 'body'],
    },
  },
  {
    name: 'put-/crm/v4/objects/{objectType}/{objectId}/associations/{toObjectType}/{toObjectId}_create',
    description: '(API v4) Crea asociación entre objetos específicos',
    inputSchema: {
      type: 'object',
      properties: {
        objectType: { type: 'string', description: 'Tipo de objeto origen' },
        objectId: { type: 'string', description: 'ID del objeto origen' },
        toObjectType: { type: 'string', description: 'Tipo de objeto destino' },
        toObjectId: { type: 'string', description: 'ID del objeto destino' },
        body: { type: 'object', description: 'Configuración de la asociación' },
      },
      required: ['objectType', 'objectId', 'toObjectType', 'toObjectId'],
    },
  },
  {
    name: 'delete-/crm/v4/objects/{objectType}/{objectId}/associations/{toObjectType}/{toObjectId}_archive',
    description: '(API v4) Elimina asociación entre objetos específicos',
    inputSchema: {
      type: 'object',
      properties: {
        objectType: { type: 'string', description: 'Tipo de objeto origen' },
        objectId: { type: 'string', description: 'ID del objeto origen' },
        toObjectType: { type: 'string', description: 'Tipo de objeto destino' },
        toObjectId: { type: 'string', description: 'ID del objeto destino' },
      },
      required: ['objectType', 'objectId', 'toObjectType', 'toObjectId'],
    },
  },
  {
    name: 'get-/crm/v4/objects/{objectType}/{objectId}/associations/{toObjectType}_getPage',
    description: '(API v4) Lista asociaciones de un {objectType} con {toObjectType}',
    inputSchema: {
      type: 'object',
      properties: {
        objectType: { type: 'string', description: 'Tipo de objeto origen' },
        objectId: { type: 'string', description: 'ID del objeto origen' },
        toObjectType: { type: 'string', description: 'Tipo de objeto destino' },
        limit: { type: 'number', description: 'Límite de resultados' },
        after: { type: 'string', description: 'Token de paginación' },
      },
      required: ['objectType', 'objectId', 'toObjectType'],
    },
  },
  {
    name: 'put-/crm/v4/objects/{fromObjectType}/{fromObjectId}/associations/default/{toObjectType}/{toObjectId}_createDefault',
    description: '(API v4) Crea asociación predeterminada entre objetos específicos',
    inputSchema: {
      type: 'object',
      properties: {
        fromObjectType: { type: 'string', description: 'Tipo de objeto origen' },
        fromObjectId: { type: 'string', description: 'ID del objeto origen' },
        toObjectType: { type: 'string', description: 'Tipo de objeto destino' },
        toObjectId: { type: 'string', description: 'ID del objeto destino' },
      },
      required: ['fromObjectType', 'fromObjectId', 'toObjectType', 'toObjectId'],
    },
  },
  {
    name: 'get-/crm-object-schemas/v3/schemas_getAll',
    description: '(API v3) Lista todos los esquemas de objetos personalizados',
    inputSchema: {
      type: 'object',
      properties: {
        archived: { type: 'boolean', description: 'Incluir esquemas archivados' },
      },
    },
  },
  {
    name: 'post-/crm-object-schemas/v3/schemas_create',
    description: '(API v3) Crea un nuevo esquema de objeto personalizado',
    inputSchema: {
      type: 'object',
      properties: {
        body: { type: 'object', description: 'Definición del esquema del objeto' },
      },
      required: ['body'],
    },
  },
  {
    name: 'get-/crm-object-schemas/v3/schemas/{objectType}_getById',
    description: '(API v3) Obtiene esquema de objeto personalizado por tipo',
    inputSchema: {
      type: 'object',
      properties: {
        objectType: { type: 'string', description: 'Tipo de objeto personalizado' },
      },
      required: ['objectType'],
    },
  },
  {
    name: 'delete-/crm-object-schemas/v3/schemas/{objectType}_archive',
    description: '(API v3) Elimina esquema de objeto personalizado',
    inputSchema: {
      type: 'object',
      properties: {
        objectType: { type: 'string', description: 'Tipo de objeto personalizado a eliminar' },
        archived: { type: 'boolean', description: 'Marcar como archivado' },
      },
      required: ['objectType'],
    },
  },
  {
    name: 'patch-/crm-object-schemas/v3/schemas/{objectType}_update',
    description: '(API v3) Actualiza esquema de objeto personalizado',
    inputSchema: {
      type: 'object',
      properties: {
        objectType: { type: 'string', description: 'Tipo de objeto personalizado' },
        body: { type: 'object', description: 'Actualizaciones del esquema' },
      },
      required: ['objectType', 'body'],
    },
  },
  {
    name: 'post-/crm-object-schemas/v3/schemas/{objectType}/associations_createAssociation',
    description: '(API v3) Crea definición de asociación para objeto personalizado',
    inputSchema: {
      type: 'object',
      properties: {
        objectType: { type: 'string', description: 'Tipo de objeto personalizado' },
        body: { type: 'object', description: 'Definición de la asociación' },
      },
      required: ['objectType', 'body'],
    },
  },
  {
    name: 'delete-/crm-object-schemas/v3/schemas/{objectType}/associations/{associationIdentifier}_archiveAssociation',
    description: '(API v3) Elimina definición de asociación de objeto personalizado',
    inputSchema: {
      type: 'object',
      properties: {
        objectType: { type: 'string', description: 'Tipo de objeto personalizado' },
        associationIdentifier: { type: 'string', description: 'Identificador de la asociación' },
      },
      required: ['objectType', 'associationIdentifier'],
    },
  },
  {
    name: 'post-/crm/v3/objects/quotes/batch/read_read',
    description:
      '(API v3) Lee múltiples cotizaciones por ID o propiedades únicas (máx. 100 registros)',
    inputSchema: {
      type: 'object',
      properties: {
        body: { type: 'object', description: 'IDs o propiedades únicas de las cotizaciones' },
      },
      required: ['body'],
    },
  },
  {
    name: 'get-/crm/v3/objects/quotes/{quoteId}_getById',
    description: '(API v3) Obtiene una cotización por su ID',
    inputSchema: {
      type: 'object',
      properties: {
        quoteId: { type: 'string', description: 'ID de la cotización' },
        properties: { type: 'string', description: 'Propiedades a incluir' },
        propertiesWithHistory: { type: 'string', description: 'Propiedades con historial' },
        associations: { type: 'string', description: 'Asociaciones a incluir' },
      },
      required: ['quoteId'],
    },
  },
  {
    name: 'delete-/crm/v3/objects/quotes/{quoteId}_archive',
    description: '(API v3) Archiva una cotización (eliminación suave)',
    inputSchema: {
      type: 'object',
      properties: {
        quoteId: { type: 'string', description: 'ID de la cotización a archivar' },
      },
      required: ['quoteId'],
    },
  },
  {
    name: 'patch-/crm/v3/objects/quotes/{quoteId}_update',
    description: '(API v3) Actualiza una cotización existente',
    inputSchema: {
      type: 'object',
      properties: {
        quoteId: { type: 'string', description: 'ID de la cotización' },
        body: { type: 'object', description: 'Datos de actualización de la cotización' },
      },
      required: ['quoteId', 'body'],
    },
  },
  {
    name: 'post-/crm/v3/objects/quotes/batch/archive_archive',
    description: '(API v3) Archiva múltiples cotizaciones por ID (máx. 100 registros)',
    inputSchema: {
      type: 'object',
      properties: {
        body: { type: 'object', description: 'IDs de las cotizaciones a archivar' },
      },
      required: ['body'],
    },
  },
  {
    name: 'post-/crm/v3/objects/quotes/batch/create_create',
    description: '(API v3) Crea múltiples cotizaciones en una sola operación (máx. 100 registros)',
    inputSchema: {
      type: 'object',
      properties: {
        body: { type: 'object', description: 'Datos de las cotizaciones a crear' },
      },
      required: ['body'],
    },
  },
  {
    name: 'post-/crm/v3/objects/quotes/batch/update_update',
    description:
      '(API v3) Actualiza múltiples cotizaciones por ID o propiedades únicas (máx. 100 registros)',
    inputSchema: {
      type: 'object',
      properties: {
        body: { type: 'object', description: 'Datos de actualización de las cotizaciones' },
      },
      required: ['body'],
    },
  },
  {
    name: 'get-/crm/v3/objects/quotes_getPage',
    description: '(API v3) Lista cotizaciones con paginación',
    inputSchema: {
      type: 'object',
      properties: {
        limit: { type: 'number', description: 'Límite de resultados (máx. 100)' },
        after: { type: 'string', description: 'Token de paginación' },
        properties: { type: 'string', description: 'Propiedades a incluir' },
        propertiesWithHistory: { type: 'string', description: 'Propiedades con historial' },
        associations: { type: 'string', description: 'Asociaciones a incluir' },
        archived: { type: 'boolean', description: 'Incluir cotizaciones archivadas' },
      },
    },
  },
  {
    name: 'post-/crm/v3/objects/quotes_create',
    description: '(API v3) Crea una nueva cotización',
    inputSchema: {
      type: 'object',
      properties: {
        body: { type: 'object', description: 'Datos de la nueva cotización' },
      },
      required: ['body'],
    },
  },
  {
    name: 'post-/crm/v3/objects/quotes/batch/upsert_upsert',
    description:
      '(API v3) Crea o actualiza múltiples cotizaciones según propiedades únicas (máx. 100 registros)',
    inputSchema: {
      type: 'object',
      properties: {
        body: { type: 'object', description: 'Datos para upsert de cotizaciones' },
      },
      required: ['body'],
    },
  },
  {
    name: 'post-/crm/v3/objects/quotes/search_doSearch',
    description:
      '(API v3) Busca cotizaciones con filtros, ordenamiento y paginación (máx. 10,000 resultados)',
    inputSchema: {
      type: 'object',
      properties: {
        body: { type: 'object', description: 'Criterios de búsqueda de cotizaciones' },
      },
      required: ['body'],
    },
  },
  {
    name: 'get-/crm/v3/associations/{fromObjectType}/{toObjectType}/types_getAll',
    description:
      '(API v3) Lista todos los tipos de asociación entre {fromObjectType} y {toObjectType}',
    inputSchema: {
      type: 'object',
      properties: {
        fromObjectType: { type: 'string', description: 'Tipo de objeto origen' },
        toObjectType: { type: 'string', description: 'Tipo de objeto destino' },
      },
      required: ['fromObjectType', 'toObjectType'],
    },
  },
  {
    name: 'get-/crm/v4/associations/definitions/configurations/all_getAll',
    description: '(API v4) Lista todas las configuraciones de definiciones de asociaciones',
    inputSchema: {
      type: 'object',
      properties: {},
    },
  },
  {
    name: 'get-/crm/v4/associations/definitions/configurations/{fromObjectType}/{toObjectType}_getAllBetweenTwoObjectTypes',
    description: '(API v4) Obtiene configuraciones de asociación entre dos tipos de objetos',
    inputSchema: {
      type: 'object',
      properties: {
        fromObjectType: { type: 'string', description: 'Tipo de objeto origen' },
        toObjectType: { type: 'string', description: 'Tipo de objeto destino' },
      },
      required: ['fromObjectType', 'toObjectType'],
    },
  },
  {
    name: 'post-/crm/v4/associations/definitions/configurations/{fromObjectType}/{toObjectType}/batch/create_batchCreate',
    description: '(API v4) Crea múltiples configuraciones de definiciones de asociación',
    inputSchema: {
      type: 'object',
      properties: {
        fromObjectType: { type: 'string', description: 'Tipo de objeto origen' },
        toObjectType: { type: 'string', description: 'Tipo de objeto destino' },
        body: { type: 'object', description: 'Configuraciones a crear' },
      },
      required: ['fromObjectType', 'toObjectType', 'body'],
    },
  },
  {
    name: 'get-/crm/v4/associations/{fromObjectType}/{toObjectType}/labels_getAll',
    description:
      '(API v4) Lista todas las etiquetas de asociación entre {fromObjectType} y {toObjectType}',
    inputSchema: {
      type: 'object',
      properties: {
        fromObjectType: { type: 'string', description: 'Tipo de objeto origen' },
        toObjectType: { type: 'string', description: 'Tipo de objeto destino' },
      },
      required: ['fromObjectType', 'toObjectType'],
    },
  },
  {
    name: 'put-/crm/v4/associations/{fromObjectType}/{toObjectType}/labels_update',
    description: '(API v4) Actualiza etiquetas de asociación entre tipos de objetos',
    inputSchema: {
      type: 'object',
      properties: {
        fromObjectType: { type: 'string', description: 'Tipo de objeto origen' },
        toObjectType: { type: 'string', description: 'Tipo de objeto destino' },
        body: { type: 'object', description: 'Datos de actualización de etiquetas' },
      },
      required: ['fromObjectType', 'toObjectType', 'body'],
    },
  },
  {
    name: 'post-/crm/v4/associations/{fromObjectType}/{toObjectType}/labels_create',
    description: '(API v4) Crea nueva etiqueta de asociación entre tipos de objetos',
    inputSchema: {
      type: 'object',
      properties: {
        fromObjectType: { type: 'string', description: 'Tipo de objeto origen' },
        toObjectType: { type: 'string', description: 'Tipo de objeto destino' },
        body: { type: 'object', description: 'Datos de la nueva etiqueta' },
      },
      required: ['fromObjectType', 'toObjectType', 'body'],
    },
  },
  {
    name: 'post-/crm/v4/associations/definitions/configurations/{fromObjectType}/{toObjectType}/batch/purge_batchRemove',
    description: '(API v4) Elimina múltiples configuraciones de definiciones de asociación',
    inputSchema: {
      type: 'object',
      properties: {
        fromObjectType: { type: 'string', description: 'Tipo de objeto origen' },
        toObjectType: { type: 'string', description: 'Tipo de objeto destino' },
        body: { type: 'object', description: 'Configuraciones a eliminar' },
      },
      required: ['fromObjectType', 'toObjectType', 'body'],
    },
  },
  {
    name: 'delete-/crm/v4/associations/{fromObjectType}/{toObjectType}/labels/{associationTypeId}_remove',
    description: '(API v4) Elimina etiqueta de asociación específica',
    inputSchema: {
      type: 'object',
      properties: {
        fromObjectType: { type: 'string', description: 'Tipo de objeto origen' },
        toObjectType: { type: 'string', description: 'Tipo de objeto destino' },
        associationTypeId: { type: 'string', description: 'ID del tipo de asociación' },
      },
      required: ['fromObjectType', 'toObjectType', 'associationTypeId'],
    },
  },
  {
    name: 'post-/crm/v4/associations/definitions/configurations/{fromObjectType}/{toObjectType}/batch/update_batchUpdate',
    description: '(API v4) Actualiza múltiples configuraciones de definiciones de asociación',
    inputSchema: {
      type: 'object',
      properties: {
        fromObjectType: { type: 'string', description: 'Tipo de objeto origen' },
        toObjectType: { type: 'string', description: 'Tipo de objeto destino' },
        body: { type: 'object', description: 'Configuraciones a actualizar' },
      },
      required: ['fromObjectType', 'toObjectType', 'body'],
    },
  },
  {
    name: 'post-/crm/v3/properties/{objectType}/batch/archive_archive',
    description: '(API v3) Archiva múltiples propiedades de {objectType}',
    inputSchema: {
      type: 'object',
      properties: {
        objectType: { type: 'string', description: 'Tipo de objeto' },
        body: { type: 'object', description: 'Propiedades a archivar' },
      },
      required: ['objectType', 'body'],
    },
  },
  {
    name: 'get-/crm/v3/properties/{objectType}/groups/{groupName}_getByName',
    description: '(API v3) Obtiene grupo de propiedades por nombre',
    inputSchema: {
      type: 'object',
      properties: {
        objectType: { type: 'string', description: 'Tipo de objeto' },
        groupName: { type: 'string', description: 'Nombre del grupo de propiedades' },
        includeProperties: { type: 'boolean', description: 'Incluir propiedades del grupo' },
      },
      required: ['objectType', 'groupName'],
    },
  },
  {
    name: 'delete-/crm/v3/properties/{objectType}/groups/{groupName}_archive',
    description: '(API v3) Elimina grupo de propiedades',
    inputSchema: {
      type: 'object',
      properties: {
        objectType: { type: 'string', description: 'Tipo de objeto' },
        groupName: { type: 'string', description: 'Nombre del grupo a eliminar' },
      },
      required: ['objectType', 'groupName'],
    },
  },
  {
    name: 'patch-/crm/v3/properties/{objectType}/groups/{groupName}_update',
    description: '(API v3) Actualiza grupo de propiedades',
    inputSchema: {
      type: 'object',
      properties: {
        objectType: { type: 'string', description: 'Tipo de objeto' },
        groupName: { type: 'string', description: 'Nombre del grupo' },
        body: { type: 'object', description: 'Datos de actualización del grupo' },
      },
      required: ['objectType', 'groupName', 'body'],
    },
  },
  {
    name: 'get-/crm/v3/properties/{objectType}/{propertyName}_getByName',
    description: '(API v3) Obtiene definición de propiedad por nombre',
    inputSchema: {
      type: 'object',
      properties: {
        objectType: { type: 'string', description: 'Tipo de objeto' },
        propertyName: { type: 'string', description: 'Nombre de la propiedad' },
        archived: { type: 'boolean', description: 'Incluir propiedades archivadas' },
      },
      required: ['objectType', 'propertyName'],
    },
  },
  {
    name: 'delete-/crm/v3/properties/{objectType}/{propertyName}_archive',
    description: '(API v3) Elimina propiedad de {objectType}',
    inputSchema: {
      type: 'object',
      properties: {
        objectType: { type: 'string', description: 'Tipo de objeto' },
        propertyName: { type: 'string', description: 'Nombre de la propiedad a eliminar' },
      },
      required: ['objectType', 'propertyName'],
    },
  },
  {
    name: 'patch-/crm/v3/properties/{objectType}/{propertyName}_update',
    description: '(API v3) Actualiza definición de propiedad',
    inputSchema: {
      type: 'object',
      properties: {
        objectType: { type: 'string', description: 'Tipo de objeto' },
        propertyName: { type: 'string', description: 'Nombre de la propiedad' },
        body: { type: 'object', description: 'Datos de actualización de la propiedad' },
      },
      required: ['objectType', 'propertyName', 'body'],
    },
  },
  {
    name: 'post-/crm/v3/properties/{objectType}/batch/read_read',
    description: '(API v3) Lee múltiples definiciones de propiedades',
    inputSchema: {
      type: 'object',
      properties: {
        objectType: { type: 'string', description: 'Tipo de objeto' },
        body: { type: 'object', description: 'Nombres de propiedades a leer' },
      },
      required: ['objectType', 'body'],
    },
  },
  {
    name: 'post-/crm/v3/properties/{objectType}/batch/create_create',
    description: '(API v3) Crea múltiples propiedades para {objectType}',
    inputSchema: {
      type: 'object',
      properties: {
        objectType: { type: 'string', description: 'Tipo de objeto' },
        body: { type: 'object', description: 'Definiciones de propiedades a crear' },
      },
      required: ['objectType', 'body'],
    },
  },
  {
    name: 'get-/crm/v3/properties/{objectType}_getAll',
    description: '(API v3) Lista todas las propiedades de {objectType}',
    inputSchema: {
      type: 'object',
      properties: {
        objectType: { type: 'string', description: 'Tipo de objeto' },
        archived: { type: 'boolean', description: 'Incluir propiedades archivadas' },
        properties: { type: 'string', description: 'Filtrar por nombres específicos' },
      },
      required: ['objectType'],
    },
  },
  {
    name: 'post-/crm/v3/properties/{objectType}_create',
    description: '(API v3) Crea nueva propiedad para {objectType}',
    inputSchema: {
      type: 'object',
      properties: {
        objectType: { type: 'string', description: 'Tipo de objeto' },
        body: { type: 'object', description: 'Definición de la nueva propiedad' },
      },
      required: ['objectType', 'body'],
    },
  },
  {
    name: 'get-/crm/v3/properties/{objectType}/groups_getAll',
    description: '(API v3) Lista todos los grupos de propiedades de {objectType}',
    inputSchema: {
      type: 'object',
      properties: {
        objectType: { type: 'string', description: 'Tipo de objeto' },
        includeProperties: { type: 'boolean', description: 'Incluir propiedades en cada grupo' },
      },
      required: ['objectType'],
    },
  },
  {
    name: 'post-/crm/v3/properties/{objectType}/groups_create',
    description: '(API v3) Crea nuevo grupo de propiedades para {objectType}',
    inputSchema: {
      type: 'object',
      properties: {
        objectType: { type: 'string', description: 'Tipo de objeto' },
        body: { type: 'object', description: 'Definición del nuevo grupo' },
      },
      required: ['objectType', 'body'],
    },
  },
  {
    name: 'get-/crm/v3/object-library/enablement',
    description: '(API v3) Lista estado de habilitación de todos los tipos de objetos',
    inputSchema: {
      type: 'object',
      properties: {},
    },
  },
  {
    name: 'post-/crm/v3/objects/invoices/batch/read_read',
    description: '(API v3) Lee múltiples facturas por ID o propiedades únicas (máx. 100 registros)',
    inputSchema: {
      type: 'object',
      properties: {
        body: { type: 'object', description: 'IDs o propiedades únicas de las facturas' },
      },
      required: ['body'],
    },
  },
  {
    name: 'get-/crm/v3/objects/invoices/{invoiceId}_getById',
    description: '(API v3) Obtiene una factura por su ID',
    inputSchema: {
      type: 'object',
      properties: {
        invoiceId: { type: 'string', description: 'ID de la factura' },
        properties: { type: 'string', description: 'Propiedades a incluir' },
        propertiesWithHistory: { type: 'string', description: 'Propiedades con historial' },
        associations: { type: 'string', description: 'Asociaciones a incluir' },
      },
      required: ['invoiceId'],
    },
  },
  {
    name: 'delete-/crm/v3/objects/invoices/{invoiceId}_archive',
    description: '(API v3) Archiva una factura (eliminación suave)',
    inputSchema: {
      type: 'object',
      properties: {
        invoiceId: { type: 'string', description: 'ID de la factura a archivar' },
      },
      required: ['invoiceId'],
    },
  },
  {
    name: 'patch-/crm/v3/objects/invoices/{invoiceId}_update',
    description: '(API v3) Actualiza una factura existente',
    inputSchema: {
      type: 'object',
      properties: {
        invoiceId: { type: 'string', description: 'ID de la factura' },
        body: { type: 'object', description: 'Datos de actualización de la factura' },
      },
      required: ['invoiceId', 'body'],
    },
  },
  {
    name: 'post-/crm/v3/objects/invoices/batch/archive_archive',
    description: '(API v3) Archiva múltiples facturas por ID (máx. 100 registros)',
    inputSchema: {
      type: 'object',
      properties: {
        body: { type: 'object', description: 'IDs de las facturas a archivar' },
      },
      required: ['body'],
    },
  },
];

// Server initialization
const server = new Server(
  {
    name: 'hubspot-mcp-extended',
    version: '1.0.0',
  },
  {
    capabilities: {
      tools: {},
    },
  }
);

// Function to make HubSpot API calls
const callHubSpotAPI = async (method: string, endpoint: string, data?: any, params?: any) => {
  if (!ACCESS_TOKEN) {
    return {
      success: false,
      error: 'HUBSPOT_ACCESS_TOKEN environment variable is required for API calls',
      status: 401,
    };
  }

  try {
    const url = `${HUBSPOT_API_BASE_URL}${endpoint}`;
    const config = {
      method,
      url,
      headers: {
        Authorization: `Bearer ${ACCESS_TOKEN}`,
        'Content-Type': 'application/json',
      },
      ...(data && { data }),
      ...(params && { params }),
    };

    const response = await axios(config);
    return {
      success: true,
      data: response.data,
      status: response.status,
    };
  } catch (error: any) {
    return {
      success: false,
      error: error.response?.data || error.message,
      status: error.response?.status || 500,
    };
  }
};

// Helper function to build API endpoint from tool name
const getEndpointFromToolName = (toolName: string): { method: string; path: string } => {
  const parts = toolName.split('_');
  const methodAndPath = parts[0];
  const [method, ...pathParts] = methodAndPath.split('-');
  const path = pathParts.join('');
  return { method: method.toUpperCase(), path };
};

// Register request handlers
server.setRequestHandler(ListToolsRequestSchema, async () => {
  return {
    tools: hubspotTools,
  };
});

server.setRequestHandler(CallToolRequestSchema, async (request) => {
  const { name, arguments: args } = request.params;

  try {
    const { method, path } = getEndpointFromToolName(name);

    // Replace path parameters with actual values
    let endpoint = path;
    const pathParams = args || {};

    // Replace path parameters in the endpoint
    Object.keys(pathParams).forEach((key) => {
      if (key !== 'body' && typeof pathParams[key] === 'string') {
        endpoint = endpoint.replace(`{${key}}`, pathParams[key]);
      }
    });

    // Extract query parameters and body
    const { body, ...queryParams } = pathParams;
    const cleanQueryParams = Object.fromEntries(
      Object.entries(queryParams).filter(
        ([key, value]) => !endpoint.includes(`{${key}}`) && value !== undefined
      )
    );

    // Make the API call
    const result = await callHubSpotAPI(
      method,
      endpoint,
      body,
      Object.keys(cleanQueryParams).length > 0 ? cleanQueryParams : undefined
    );

    if (result.success) {
      return {
        content: [
          {
            type: 'text',
            text: `✅ HubSpot API call successful:\n\n**Method:** ${method}\n**Endpoint:** ${endpoint}\n**Status:** ${result.status}\n\n**Response:**\n\`\`\`json\n${JSON.stringify(result.data, null, 2)}\n\`\`\``,
          },
        ],
      };
    } else {
      return {
        content: [
          {
            type: 'text',
            text: `❌ HubSpot API call failed:\n\n**Method:** ${method}\n**Endpoint:** ${endpoint}\n**Status:** ${result.status}\n\n**Error:**\n\`\`\`json\n${JSON.stringify(result.error, null, 2)}\n\`\`\``,
          },
        ],
        isError: true,
      };
    }
  } catch (error: any) {
    return {
      content: [
        {
          type: 'text',
          text: `❌ Tool execution failed: ${error.message}`,
        },
      ],
      isError: true,
    };
  }
});

// Start server with proper initialization
const main = async () => {
  const transport = new StdioServerTransport();
  await server.connect(transport);
  console.error(`HubSpot MCP Extended server running with ${hubspotTools.length} tools`);
};

main().catch(console.error);
