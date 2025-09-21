#!/usr/bin/env node
/**
 * MCP Server generated from OpenAPI spec for hubspot-crm-extended-api v1.0.0
 * Generated on: 2025-09-21T14:10:19.392Z
 * Total tools: 95
 * Enhanced with requestBody schema resolution
 */

// Load environment variables from .env file
import dotenv from 'dotenv';
dotenv.config();

import { Server } from '@modelcontextprotocol/sdk/server/index.js';
import { StdioServerTransport } from '@modelcontextprotocol/sdk/server/stdio.js';
import {
  CallToolRequestSchema,
  ListToolsRequestSchema
} from '@modelcontextprotocol/sdk/types.js';
import { z } from 'zod';
import axios from 'axios';

// HubSpot API configuration
const HUBSPOT_API_BASE_URL = 'https://api.hubapi.com';
const ACCESS_TOKEN = process.env.HUBSPOT_ACCESS_TOKEN;

// Allow server to start without token for tool listing (required for deployment verification)
if (!ACCESS_TOKEN && process.argv.includes('--require-token')) {
  throw new Error('HUBSPOT_ACCESS_TOKEN environment variable is required');
}

// Interface for raw tool definitions with metadata
interface ToolRaw {
  method: string;
  endpointTemplate: string;
  description: string;
  inputSchema: any;
}

// Define all HubSpot tools with raw metadata
const toolsRaw: ToolRaw[] = [
  {
    method: 'POST',
    endpointTemplate: '/crm/v3/objects/{objectType}/batch/read',
    description: 'Read a batch of objects by internal ID, or unique property values. REQUIRES body parameter with object IDs and properties to retrieve. Example: {body: {inputs: [{"id": "123"}, {"id": "456"}], properties: ["firstname", "lastname", "email"], propertiesWithHistory: []}}',
    inputSchema: {
          "type": "object",
          "properties": {
                "objectType": {
                      "type": "string",
                      "description": "Path parameter objectType"
                },
                "body": {
                      "type": "object",
                      "properties": {
                            "propertiesWithHistory": {
                                  "type": "array",
                                  "items": {
                                        "type": "string",
                                        "description": "string parameter"
                                  },
                                  "description": "Key-value pairs for setting properties for the new object and their histories.",
                                  "required": true
                            },
                            "idProperty": {
                                  "type": "string",
                                  "description": "When using a custom unique value property to retrieve records, the name of the property. Do not include this parameter if retrieving by record ID."
                            },
                            "inputs": {
                                  "type": "array",
                                  "items": {
                                        "type": "object",
                                        "properties": {
                                              "id": {
                                                    "type": "string",
                                                    "description": "string parameter",
                                                    "required": true
                                              }
                                        },
                                        "required": [
                                              "id"
                                        ],
                                        "description": "Object with properties"
                                  },
                                  "description": "Array of items",
                                  "required": true
                            },
                            "properties": {
                                  "type": "array",
                                  "items": {
                                        "type": "string",
                                        "description": "string parameter"
                                  },
                                  "description": "Key-value pairs for setting properties for the new object.",
                                  "required": true
                            }
                      },
                      "required": [
                            "inputs",
                            "properties",
                            "propertiesWithHistory"
                      ],
                      "description": "Specifies the input for reading a batch of CRM objects, including arrays of object IDs, requested property names (with optional history), and an optional unique identifying property."
                }
          },
          "required": [
                "objectType",
                "body"
          ]
    }
  },
  {
    method: 'GET',
    endpointTemplate: '/crm/v3/objects/{objectType}/{objectId}',
    description: 'Read',
    inputSchema: {
          "type": "object",
          "properties": {
                "objectType": {
                      "type": "string",
                      "description": "Path parameter objectType"
                },
                "objectId": {
                      "type": "string",
                      "description": "Path parameter objectId"
                }
          },
          "required": [
                "objectType",
                "objectId"
          ]
    }
  },
  {
    method: 'DELETE',
    endpointTemplate: '/crm/v3/objects/{objectType}/{objectId}',
    description: 'Archive',
    inputSchema: {
          "type": "object",
          "properties": {
                "objectType": {
                      "type": "string",
                      "description": "Path parameter objectType"
                },
                "objectId": {
                      "type": "string",
                      "description": "Path parameter objectId"
                }
          },
          "required": [
                "objectType",
                "objectId"
          ]
    }
  },
  {
    method: 'PATCH',
    endpointTemplate: '/crm/v3/objects/{objectType}/{objectId}',
    description: 'Update. REQUIRES body parameter with properties to update. Example: {body: {properties: {"firstname": "Updated Name", "email": "newemail@example.com"}}}',
    inputSchema: {
          "type": "object",
          "properties": {
                "objectType": {
                      "type": "string",
                      "description": "Path parameter objectType"
                },
                "objectId": {
                      "type": "string",
                      "description": "Path parameter objectId"
                },
                "body": {
                      "type": "object",
                      "properties": {
                            "properties": {
                                  "type": "object",
                                  "description": "Key value pairs representing the properties of the object.",
                                  "example": "{\"property_date\":\"1572480000000\",\"property_radio\":\"option_1\",\"property_number\":\"17\",\"property_string\":\"value\",\"property_checkbox\":\"false\",\"property_dropdown\":\"choice_b\",\"property_multiple_checkboxes\":\"chocolate;strawberry\"}",
                                  "required": true
                            }
                      },
                      "required": [
                            "properties"
                      ],
                      "description": "Represents the input required to create or update a CRM object, containing an object with property names and their corresponding values."
                }
          },
          "required": [
                "objectType",
                "objectId",
                "body"
          ]
    }
  },
  {
    method: 'POST',
    endpointTemplate: '/crm/v3/objects/{objectType}/merge',
    description: 'Merge two objects with same type. REQUIRES body parameter with object properties. Example for companies: {body: {properties: {"name": "Company Name", "domain": "example.com", "industry": "COMPUTER_SOFTWARE"}}}',
    inputSchema: {
          "type": "object",
          "properties": {
                "objectType": {
                      "type": "string",
                      "description": "Path parameter objectType"
                },
                "body": {
                      "type": "object",
                      "properties": {
                            "objectIdToMerge": {
                                  "type": "string",
                                  "description": "string parameter",
                                  "required": true
                            },
                            "primaryObjectId": {
                                  "type": "string",
                                  "description": "string parameter",
                                  "required": true
                            }
                      },
                      "required": [
                            "objectIdToMerge",
                            "primaryObjectId"
                      ],
                      "description": "Object with properties"
                }
          },
          "required": [
                "objectType",
                "body"
          ]
    }
  },
  {
    method: 'POST',
    endpointTemplate: '/crm/v3/objects/{objectType}/batch/archive',
    description: 'Archive a batch of objects by ID. REQUIRES body parameter with object IDs to archive. Example: {body: {inputs: [{"id": "123"}, {"id": "456"}]}}',
    inputSchema: {
          "type": "object",
          "properties": {
                "objectType": {
                      "type": "string",
                      "description": "Path parameter objectType"
                },
                "body": {
                      "type": "object",
                      "properties": {
                            "inputs": {
                                  "type": "array",
                                  "items": {
                                        "type": "object",
                                        "properties": {
                                              "id": {
                                                    "type": "string",
                                                    "description": "string parameter",
                                                    "required": true
                                              }
                                        },
                                        "required": [
                                              "id"
                                        ],
                                        "description": "Object with properties"
                                  },
                                  "description": "Array of items",
                                  "required": true
                            }
                      },
                      "required": [
                            "inputs"
                      ],
                      "description": "Object with properties"
                }
          },
          "required": [
                "objectType",
                "body"
          ]
    }
  },
  {
    method: 'PUT',
    endpointTemplate: '/crm/v3/objects/{objectType}/{objectId}/associations/{toObjectType}/{toObjectId}/{associationType}',
    description: 'Associate an object with another object',
    inputSchema: {
          "type": "object",
          "properties": {
                "objectType": {
                      "type": "string",
                      "description": "Path parameter objectType"
                },
                "objectId": {
                      "type": "string",
                      "description": "Path parameter objectId"
                },
                "toObjectType": {
                      "type": "string",
                      "description": "Path parameter toObjectType"
                },
                "toObjectId": {
                      "type": "string",
                      "description": "Path parameter toObjectId"
                },
                "associationType": {
                      "type": "string",
                      "description": "Path parameter associationType"
                },
                "body": {
                      "type": "object",
                      "description": "Request body data (schema not specified in OpenAPI)"
                }
          },
          "required": [
                "objectType",
                "objectId",
                "toObjectType",
                "toObjectId",
                "associationType",
                "body"
          ]
    }
  },
  {
    method: 'DELETE',
    endpointTemplate: '/crm/v3/objects/{objectType}/{objectId}/associations/{toObjectType}/{toObjectId}/{associationType}',
    description: 'Remove an association between two objects',
    inputSchema: {
          "type": "object",
          "properties": {
                "objectType": {
                      "type": "string",
                      "description": "Path parameter objectType"
                },
                "objectId": {
                      "type": "string",
                      "description": "Path parameter objectId"
                },
                "toObjectType": {
                      "type": "string",
                      "description": "Path parameter toObjectType"
                },
                "toObjectId": {
                      "type": "string",
                      "description": "Path parameter toObjectId"
                },
                "associationType": {
                      "type": "string",
                      "description": "Path parameter associationType"
                }
          },
          "required": [
                "objectType",
                "objectId",
                "toObjectType",
                "toObjectId",
                "associationType"
          ]
    }
  },
  {
    method: 'GET',
    endpointTemplate: '/crm/v3/objects/{objectType}/{objectId}/associations/{toObjectType}',
    description: 'List associations of an object by type',
    inputSchema: {
          "type": "object",
          "properties": {
                "objectType": {
                      "type": "string",
                      "description": "Path parameter objectType"
                },
                "objectId": {
                      "type": "string",
                      "description": "Path parameter objectId"
                },
                "toObjectType": {
                      "type": "string",
                      "description": "Path parameter toObjectType"
                }
          },
          "required": [
                "objectType",
                "objectId",
                "toObjectType"
          ]
    }
  },
  {
    method: 'POST',
    endpointTemplate: '/crm/v3/objects/{objectType}/batch/create',
    description: 'Create a batch of objects. REQUIRES body parameter with objects to create. Example: {body: {inputs: [{"properties": {"firstname": "John", "lastname": "Doe", "email": "john@example.com"}}]}}',
    inputSchema: {
          "type": "object",
          "properties": {
                "objectType": {
                      "type": "string",
                      "description": "Path parameter objectType"
                },
                "body": {
                      "type": "object",
                      "properties": {
                            "inputs": {
                                  "type": "array",
                                  "items": {
                                        "type": "object",
                                        "properties": {
                                              "associations": {
                                                    "type": "array",
                                                    "items": {
                                                          "type": "object",
                                                          "properties": {
                                                                "types": {
                                                                      "type": "array",
                                                                      "items": {
                                                                            "type": "object",
                                                                            "properties": {
                                                                                  "associationCategory": {
                                                                                        "type": "object",
                                                                                        "description": "Complex schema (recursion limit reached)",
                                                                                        "required": true
                                                                                  },
                                                                                  "associationTypeId": {
                                                                                        "type": "object",
                                                                                        "description": "Complex schema (recursion limit reached)",
                                                                                        "required": true
                                                                                  }
                                                                            },
                                                                            "required": [
                                                                                  "associationCategory",
                                                                                  "associationTypeId"
                                                                            ],
                                                                            "description": "Defines the type, direction, and details of the relationship between two CRM objects."
                                                                      },
                                                                      "description": "Array of items",
                                                                      "required": true
                                                                },
                                                                "to": {
                                                                      "type": "object",
                                                                      "properties": {
                                                                            "id": {
                                                                                  "type": "string",
                                                                                  "description": "string parameter",
                                                                                  "required": true
                                                                            }
                                                                      },
                                                                      "required": true,
                                                                      "description": "Object with properties"
                                                                }
                                                          },
                                                          "required": [
                                                                "to",
                                                                "types"
                                                          ],
                                                          "description": "Object with properties"
                                                    },
                                                    "description": "Array of items"
                                              },
                                              "objectWriteTraceId": {
                                                    "type": "string",
                                                    "description": "string parameter"
                                              },
                                              "properties": {
                                                    "type": "object",
                                                    "description": "object parameter",
                                                    "required": true
                                              }
                                        },
                                        "required": [
                                              "properties"
                                        ],
                                        "description": "Object with properties"
                                  },
                                  "description": "Array of items",
                                  "required": true
                            }
                      },
                      "required": [
                            "inputs"
                      ],
                      "description": "Object with properties"
                }
          },
          "required": [
                "objectType",
                "body"
          ]
    }
  },
  {
    method: 'POST',
    endpointTemplate: '/crm/v3/objects/{objectType}/batch/update',
    description: 'Update a batch of objects by internal ID, or unique property values. REQUIRES body parameter with objects to update. Example: {body: {inputs: [{"id": "123", "properties": {"firstname": "John Updated"}}]}}',
    inputSchema: {
          "type": "object",
          "properties": {
                "objectType": {
                      "type": "string",
                      "description": "Path parameter objectType"
                },
                "body": {
                      "type": "object",
                      "properties": {
                            "inputs": {
                                  "type": "array",
                                  "items": {
                                        "type": "object",
                                        "properties": {
                                              "idProperty": {
                                                    "type": "string",
                                                    "description": "The name of a property whose values are unique for this object",
                                                    "example": "my_unique_property_name"
                                              },
                                              "objectWriteTraceId": {
                                                    "type": "string",
                                                    "description": "A unique identifier for tracing the request."
                                              },
                                              "id": {
                                                    "type": "string",
                                                    "description": "The id to be updated. This can be the object id, or the unique property value of the idProperty property",
                                                    "required": true
                                              },
                                              "properties": {
                                                    "type": "object",
                                                    "description": "Key-value pairs representing the properties of the object.",
                                                    "required": true
                                              }
                                        },
                                        "required": [
                                              "id",
                                              "properties"
                                        ],
                                        "description": "Contains an array of CRM object records to be processed in a batch operation, each defined by their ID and properties."
                                  },
                                  "description": "Array of items",
                                  "required": true
                            }
                      },
                      "required": [
                            "inputs"
                      ],
                      "description": "Object with properties"
                }
          },
          "required": [
                "objectType",
                "body"
          ]
    }
  },
  {
    method: 'POST',
    endpointTemplate: '/crm/v3/objects/{objectType}/gdpr-delete',
    description: 'GDPR DELETE. REQUIRES body parameter with object properties. Example for companies: {body: {properties: {"name": "Company Name", "domain": "example.com", "industry": "COMPUTER_SOFTWARE"}}}',
    inputSchema: {
          "type": "object",
          "properties": {
                "objectType": {
                      "type": "string",
                      "description": "Path parameter objectType"
                },
                "body": {
                      "type": "object",
                      "properties": {
                            "idProperty": {
                                  "type": "string",
                                  "description": "The name of a property whose values are unique for this object"
                            },
                            "objectId": {
                                  "type": "string",
                                  "description": "string parameter",
                                  "required": true
                            }
                      },
                      "required": [
                            "objectId"
                      ],
                      "description": "Object with properties"
                }
          },
          "required": [
                "objectType",
                "body"
          ]
    }
  },
  {
    method: 'POST',
    endpointTemplate: '/crm/v3/objects/{objectType}/batch/upsert',
    description: 'Create or update a batch of objects by unique property values. REQUIRES body parameter with request data. Check the inputSchema for required body structure.',
    inputSchema: {
          "type": "object",
          "properties": {
                "objectType": {
                      "type": "string",
                      "description": "Path parameter objectType"
                },
                "body": {
                      "type": "object",
                      "properties": {
                            "inputs": {
                                  "type": "array",
                                  "items": {
                                        "type": "object",
                                        "properties": {
                                              "idProperty": {
                                                    "type": "string",
                                                    "description": "The name of a property whose values are unique for this object"
                                              },
                                              "objectWriteTraceId": {
                                                    "type": "string",
                                                    "description": "An identifier for tracing the creation request."
                                              },
                                              "id": {
                                                    "type": "string",
                                                    "description": "The unique ID of the object.",
                                                    "required": true
                                              },
                                              "properties": {
                                                    "type": "object",
                                                    "description": "Key value pairs representing the properties of the object.",
                                                    "required": true
                                              }
                                        },
                                        "required": [
                                              "id",
                                              "properties"
                                        ],
                                        "description": "Represents an object used in batch upsert operations, containing an object’s unique identifier, its properties, and optionally the unique property name and a write trace ID."
                                  },
                                  "description": "Array of items",
                                  "required": true
                            }
                      },
                      "required": [
                            "inputs"
                      ],
                      "description": "Object with properties"
                }
          },
          "required": [
                "objectType",
                "body"
          ]
    }
  },
  {
    method: 'GET',
    endpointTemplate: '/crm/v3/objects/{objectType}',
    description: 'List',
    inputSchema: {
          "type": "object",
          "properties": {
                "objectType": {
                      "type": "string",
                      "description": "Path parameter objectType"
                }
          },
          "required": [
                "objectType"
          ]
    }
  },
  {
    method: 'POST',
    endpointTemplate: '/crm/v3/objects/{objectType}',
    description: 'Create. REQUIRES body parameter with object properties. Example for companies: {body: {properties: {"name": "Company Name", "domain": "example.com", "industry": "COMPUTER_SOFTWARE"}}}',
    inputSchema: {
          "type": "object",
          "properties": {
                "objectType": {
                      "type": "string",
                      "description": "Path parameter objectType"
                },
                "body": {
                      "type": "object",
                      "properties": {
                            "associations": {
                                  "type": "array",
                                  "items": {
                                        "type": "object",
                                        "properties": {
                                              "types": {
                                                    "type": "array",
                                                    "items": {
                                                          "type": "object",
                                                          "properties": {
                                                                "associationCategory": {
                                                                      "type": "string",
                                                                      "description": "The category of the association, such as \"HUBSPOT_DEFINED\".",
                                                                      "enum": [
                                                                            "HUBSPOT_DEFINED",
                                                                            "USER_DEFINED",
                                                                            "INTEGRATOR_DEFINED"
                                                                      ],
                                                                      "required": true
                                                                },
                                                                "associationTypeId": {
                                                                      "type": "integer",
                                                                      "description": "The ID representing the specific type of association.",
                                                                      "required": true
                                                                }
                                                          },
                                                          "required": [
                                                                "associationCategory",
                                                                "associationTypeId"
                                                          ],
                                                          "description": "Defines the type, direction, and details of the relationship between two CRM objects."
                                                    },
                                                    "description": "Array of items",
                                                    "required": true
                                              },
                                              "to": {
                                                    "type": "object",
                                                    "properties": {
                                                          "id": {
                                                                "type": "string",
                                                                "description": "string parameter",
                                                                "required": true
                                                          }
                                                    },
                                                    "required": true,
                                                    "description": "Object with properties"
                                              }
                                        },
                                        "required": [
                                              "to",
                                              "types"
                                        ],
                                        "description": "Object with properties"
                                  },
                                  "description": "Array of items"
                            },
                            "properties": {
                                  "type": "object",
                                  "description": "Key-value pairs for setting properties for the new object.",
                                  "required": true
                            }
                      },
                      "required": [
                            "properties"
                      ],
                      "description": "Is the input object used to create a new CRM object, containing the properties to be set and optional associations to link the new record with other CRM objects."
                }
          },
          "required": [
                "objectType",
                "body"
          ]
    }
  },
  {
    method: 'POST',
    endpointTemplate: '/crm/v3/objects/{objectType}/search',
    description: 'POST /crm/v3/objects/{objectType}/search. REQUIRES body parameter with search criteria. Example: {body: {filterGroups: [{filters: [{propertyName: "email", operator: "EQ", value: "john@example.com"}]}], properties: ["firstname", "lastname", "email"]}}',
    inputSchema: {
          "type": "object",
          "properties": {
                "objectType": {
                      "type": "string",
                      "description": "Path parameter objectType"
                },
                "body": {
                      "type": "object",
                      "properties": {
                            "query": {
                                  "type": "string",
                                  "description": "The search query string, up to 3000 characters."
                            },
                            "limit": {
                                  "type": "integer",
                                  "description": "The maximum results to return, up to 200 objects."
                            },
                            "after": {
                                  "type": "string",
                                  "description": "A paging cursor token for retrieving subsequent pages."
                            },
                            "sorts": {
                                  "type": "array",
                                  "items": {
                                        "type": "string",
                                        "description": "string parameter"
                                  },
                                  "description": "Specifies sorting order based on object properties."
                            },
                            "properties": {
                                  "type": "array",
                                  "items": {
                                        "type": "string",
                                        "description": "string parameter"
                                  },
                                  "description": "A list of property names to include in the response."
                            },
                            "filterGroups": {
                                  "type": "array",
                                  "items": {
                                        "type": "object",
                                        "properties": {
                                              "filters": {
                                                    "type": "array",
                                                    "items": {
                                                          "type": "object",
                                                          "properties": {
                                                                "highValue": {
                                                                      "type": "string",
                                                                      "description": "The upper boundary value when using ranged-based filters."
                                                                },
                                                                "propertyName": {
                                                                      "type": "string",
                                                                      "description": "The name of the property to apply the filter to.",
                                                                      "required": true
                                                                },
                                                                "values": {
                                                                      "type": "array",
                                                                      "items": {
                                                                            "type": "string",
                                                                            "description": "string parameter"
                                                                      },
                                                                      "description": "The values to match against the property."
                                                                },
                                                                "value": {
                                                                      "type": "string",
                                                                      "description": "The value to match against the property."
                                                                },
                                                                "operator": {
                                                                      "type": "string",
                                                                      "description": "null",
                                                                      "enum": [
                                                                            "EQ",
                                                                            "NEQ",
                                                                            "LT",
                                                                            "LTE",
                                                                            "GT",
                                                                            "GTE",
                                                                            "BETWEEN",
                                                                            "IN",
                                                                            "NOT_IN",
                                                                            "HAS_PROPERTY",
                                                                            "NOT_HAS_PROPERTY",
                                                                            "CONTAINS_TOKEN",
                                                                            "NOT_CONTAINS_TOKEN"
                                                                      ],
                                                                      "required": true
                                                                }
                                                          },
                                                          "required": [
                                                                "operator",
                                                                "propertyName"
                                                          ],
                                                          "description": "Defines a single condition for searching CRM objects, specifying the property to filter on, the operator to use (such as equals, greater than, or contains), and the value(s) to compare against. "
                                                    },
                                                    "description": "Array of items",
                                                    "required": true
                                              }
                                        },
                                        "required": [
                                              "filters"
                                        ],
                                        "description": "Object with properties"
                                  },
                                  "description": "Up to 6 groups of filters defining additional query criteria."
                            }
                      },
                      "required": [],
                      "description": "Describes a search request"
                }
          },
          "required": [
                "objectType",
                "body"
          ]
    }
  },
  {
    method: 'POST',
    endpointTemplate: '/crm/v3/associations/{fromObjectType}/{toObjectType}/batch/create',
    description: 'Create a batch of associations. REQUIRES body parameter with objects to create. Example: {body: {inputs: [{"properties": {"firstname": "John", "lastname": "Doe", "email": "john@example.com"}}]}}',
    inputSchema: {
          "type": "object",
          "properties": {
                "fromObjectType": {
                      "type": "string",
                      "description": "Path parameter fromObjectType"
                },
                "toObjectType": {
                      "type": "string",
                      "description": "Path parameter toObjectType"
                },
                "body": {
                      "type": "object",
                      "properties": {
                            "inputs": {
                                  "type": "array",
                                  "items": {
                                        "type": "object",
                                        "properties": {
                                              "from": {
                                                    "type": "object",
                                                    "properties": {
                                                          "id": {
                                                                "type": "string",
                                                                "description": "string parameter",
                                                                "required": true
                                                          }
                                                    },
                                                    "required": true,
                                                    "description": "Object with properties"
                                              },
                                              "to": {
                                                    "type": "object",
                                                    "properties": {
                                                          "id": {
                                                                "type": "string",
                                                                "description": "string parameter",
                                                                "required": true
                                                          }
                                                    },
                                                    "required": true,
                                                    "description": "Object with properties"
                                              },
                                              "type": {
                                                    "type": "string",
                                                    "description": "string parameter",
                                                    "example": "contact_to_company",
                                                    "required": true
                                              }
                                        },
                                        "required": [
                                              "from",
                                              "to",
                                              "type"
                                        ],
                                        "description": "Object with properties"
                                  },
                                  "description": "Array of items",
                                  "required": true
                            }
                      },
                      "required": [
                            "inputs"
                      ],
                      "description": "Object with properties"
                }
          },
          "required": [
                "fromObjectType",
                "toObjectType",
                "body"
          ]
    }
  },
  {
    method: 'POST',
    endpointTemplate: '/crm/v3/associations/{fromObjectType}/{toObjectType}/batch/read',
    description: 'Read a batch of associations. REQUIRES body parameter with object IDs and properties to retrieve. Example: {body: {inputs: [{"id": "123"}, {"id": "456"}], properties: ["firstname", "lastname", "email"], propertiesWithHistory: []}}',
    inputSchema: {
          "type": "object",
          "properties": {
                "fromObjectType": {
                      "type": "string",
                      "description": "Path parameter fromObjectType"
                },
                "toObjectType": {
                      "type": "string",
                      "description": "Path parameter toObjectType"
                },
                "body": {
                      "type": "object",
                      "properties": {
                            "inputs": {
                                  "type": "array",
                                  "items": {
                                        "type": "object",
                                        "properties": {
                                              "id": {
                                                    "type": "string",
                                                    "description": "string parameter",
                                                    "required": true
                                              }
                                        },
                                        "required": [
                                              "id"
                                        ],
                                        "description": "Object with properties"
                                  },
                                  "description": "Array of items",
                                  "required": true
                            }
                      },
                      "required": [
                            "inputs"
                      ],
                      "description": "Object with properties"
                }
          },
          "required": [
                "fromObjectType",
                "toObjectType",
                "body"
          ]
    }
  },
  {
    method: 'POST',
    endpointTemplate: '/crm/v3/associations/{fromObjectType}/{toObjectType}/batch/archive',
    description: 'Archive a batch of associations. REQUIRES body parameter with object IDs to archive. Example: {body: {inputs: [{"id": "123"}, {"id": "456"}]}}',
    inputSchema: {
          "type": "object",
          "properties": {
                "fromObjectType": {
                      "type": "string",
                      "description": "Path parameter fromObjectType"
                },
                "toObjectType": {
                      "type": "string",
                      "description": "Path parameter toObjectType"
                },
                "body": {
                      "type": "object",
                      "properties": {
                            "inputs": {
                                  "type": "array",
                                  "items": {
                                        "type": "object",
                                        "properties": {
                                              "from": {
                                                    "type": "object",
                                                    "properties": {
                                                          "id": {
                                                                "type": "string",
                                                                "description": "string parameter",
                                                                "required": true
                                                          }
                                                    },
                                                    "required": true,
                                                    "description": "Object with properties"
                                              },
                                              "to": {
                                                    "type": "object",
                                                    "properties": {
                                                          "id": {
                                                                "type": "string",
                                                                "description": "string parameter",
                                                                "required": true
                                                          }
                                                    },
                                                    "required": true,
                                                    "description": "Object with properties"
                                              },
                                              "type": {
                                                    "type": "string",
                                                    "description": "string parameter",
                                                    "example": "contact_to_company",
                                                    "required": true
                                              }
                                        },
                                        "required": [
                                              "from",
                                              "to",
                                              "type"
                                        ],
                                        "description": "Object with properties"
                                  },
                                  "description": "Array of items",
                                  "required": true
                            }
                      },
                      "required": [
                            "inputs"
                      ],
                      "description": "Object with properties"
                }
          },
          "required": [
                "fromObjectType",
                "toObjectType",
                "body"
          ]
    }
  },
  {
    method: 'POST',
    endpointTemplate: '/crm/objects/v4/{objectType}/batch/upsert',
    description: 'Create or update a batch of objects by unique property values. REQUIRES body parameter with request data. Check the inputSchema for required body structure.',
    inputSchema: {
          "type": "object",
          "properties": {
                "objectType": {
                      "type": "string",
                      "description": "Path parameter objectType"
                },
                "body": {
                      "type": "object",
                      "properties": {
                            "inputs": {
                                  "type": "array",
                                  "items": {
                                        "type": "object",
                                        "properties": {
                                              "idProperty": {
                                                    "type": "string",
                                                    "description": "The name of a property whose values are unique for this object"
                                              },
                                              "objectWriteTraceId": {
                                                    "type": "string",
                                                    "description": "An identifier for tracing the creation request."
                                              },
                                              "id": {
                                                    "type": "string",
                                                    "description": "The unique ID of the object.",
                                                    "required": true
                                              },
                                              "properties": {
                                                    "type": "object",
                                                    "description": "Key value pairs representing the properties of the object.",
                                                    "required": true
                                              }
                                        },
                                        "required": [
                                              "id",
                                              "properties"
                                        ],
                                        "description": "Represents an object used in batch upsert operations, containing an object’s unique identifier, its properties, and optionally the unique property name and a write trace ID."
                                  },
                                  "description": "Array of items",
                                  "required": true
                            }
                      },
                      "required": [
                            "inputs"
                      ],
                      "description": "Object with properties"
                }
          },
          "required": [
                "objectType",
                "body"
          ]
    }
  },
  {
    method: 'POST',
    endpointTemplate: '/crm/v4/objects/{objectType}/gdpr-delete',
    description: 'GDPR DELETE. REQUIRES body parameter with object properties. Example for companies: {body: {properties: {"name": "Company Name", "domain": "example.com", "industry": "COMPUTER_SOFTWARE"}}}',
    inputSchema: {
          "type": "object",
          "properties": {
                "objectType": {
                      "type": "string",
                      "description": "Path parameter objectType"
                },
                "body": {
                      "type": "object",
                      "properties": {
                            "idProperty": {
                                  "type": "string",
                                  "description": "The name of a property whose values are unique for this object"
                            },
                            "objectId": {
                                  "type": "string",
                                  "description": "string parameter",
                                  "required": true
                            }
                      },
                      "required": [
                            "objectId"
                      ],
                      "description": "Object with properties"
                }
          },
          "required": [
                "objectType",
                "body"
          ]
    }
  },
  {
    method: 'POST',
    endpointTemplate: '/crm/v4/associations/definitions/configurations/{fromObjectType}/{toObjectType}/batch/purge',
    description: 'Delete. REQUIRES body parameter with request data. Check the inputSchema for required body structure.',
    inputSchema: {
          "type": "object",
          "properties": {
                "fromObjectType": {
                      "type": "string",
                      "description": "Path parameter fromObjectType"
                },
                "toObjectType": {
                      "type": "string",
                      "description": "Path parameter toObjectType"
                },
                "body": {
                      "type": "object",
                      "properties": {
                            "inputs": {
                                  "type": "array",
                                  "items": {
                                        "type": "object",
                                        "properties": {
                                              "typeId": {
                                                    "type": "integer",
                                                    "description": "integer parameter",
                                                    "required": true
                                              },
                                              "category": {
                                                    "type": "string",
                                                    "description": "string parameter",
                                                    "required": true
                                              }
                                        },
                                        "required": [
                                              "category",
                                              "typeId"
                                        ],
                                        "description": "Object with properties"
                                  },
                                  "description": "Array of items",
                                  "required": true
                            }
                      },
                      "required": [
                            "inputs"
                      ],
                      "description": "Object with properties"
                }
          },
          "required": [
                "fromObjectType",
                "toObjectType",
                "body"
          ]
    }
  },
  {
    method: 'POST',
    endpointTemplate: '/crm/v4/objects/{objectType}/batch/read',
    description: 'Read a batch of objects by internal ID, or unique property values. REQUIRES body parameter with object IDs and properties to retrieve. Example: {body: {inputs: [{"id": "123"}, {"id": "456"}], properties: ["firstname", "lastname", "email"], propertiesWithHistory: []}}',
    inputSchema: {
          "type": "object",
          "properties": {
                "objectType": {
                      "type": "string",
                      "description": "Path parameter objectType"
                },
                "body": {
                      "type": "object",
                      "properties": {
                            "propertiesWithHistory": {
                                  "type": "array",
                                  "items": {
                                        "type": "string",
                                        "description": "string parameter"
                                  },
                                  "description": "Key-value pairs for setting properties for the new object and their histories.",
                                  "required": true
                            },
                            "idProperty": {
                                  "type": "string",
                                  "description": "When using a custom unique value property to retrieve records, the name of the property. Do not include this parameter if retrieving by record ID."
                            },
                            "inputs": {
                                  "type": "array",
                                  "items": {
                                        "type": "object",
                                        "properties": {
                                              "id": {
                                                    "type": "string",
                                                    "description": "string parameter",
                                                    "required": true
                                              }
                                        },
                                        "required": [
                                              "id"
                                        ],
                                        "description": "Object with properties"
                                  },
                                  "description": "Array of items",
                                  "required": true
                            },
                            "properties": {
                                  "type": "array",
                                  "items": {
                                        "type": "string",
                                        "description": "string parameter"
                                  },
                                  "description": "Key-value pairs for setting properties for the new object.",
                                  "required": true
                            }
                      },
                      "required": [
                            "inputs",
                            "properties",
                            "propertiesWithHistory"
                      ],
                      "description": "Specifies the input for reading a batch of CRM objects, including arrays of object IDs, requested property names (with optional history), and an optional unique identifying property."
                }
          },
          "required": [
                "objectType",
                "body"
          ]
    }
  },
  {
    method: 'GET',
    endpointTemplate: '/crm/v4/objects/{objectType}/{objectId}',
    description: 'Read',
    inputSchema: {
          "type": "object",
          "properties": {
                "objectType": {
                      "type": "string",
                      "description": "Path parameter objectType"
                },
                "objectId": {
                      "type": "string",
                      "description": "Path parameter objectId"
                }
          },
          "required": [
                "objectType",
                "objectId"
          ]
    }
  },
  {
    method: 'DELETE',
    endpointTemplate: '/crm/v4/objects/{objectType}/{objectId}',
    description: 'Archive',
    inputSchema: {
          "type": "object",
          "properties": {
                "objectType": {
                      "type": "string",
                      "description": "Path parameter objectType"
                },
                "objectId": {
                      "type": "string",
                      "description": "Path parameter objectId"
                }
          },
          "required": [
                "objectType",
                "objectId"
          ]
    }
  },
  {
    method: 'PATCH',
    endpointTemplate: '/crm/v4/objects/{objectType}/{objectId}',
    description: 'Update. REQUIRES body parameter with properties to update. Example: {body: {properties: {"firstname": "Updated Name", "email": "newemail@example.com"}}}',
    inputSchema: {
          "type": "object",
          "properties": {
                "objectType": {
                      "type": "string",
                      "description": "Path parameter objectType"
                },
                "objectId": {
                      "type": "string",
                      "description": "Path parameter objectId"
                },
                "body": {
                      "type": "object",
                      "properties": {
                            "properties": {
                                  "type": "object",
                                  "description": "Key value pairs representing the properties of the object.",
                                  "example": "{\"property_date\":\"1572480000000\",\"property_radio\":\"option_1\",\"property_number\":\"17\",\"property_string\":\"value\",\"property_checkbox\":\"false\",\"property_dropdown\":\"choice_b\",\"property_multiple_checkboxes\":\"chocolate;strawberry\"}",
                                  "required": true
                            }
                      },
                      "required": [
                            "properties"
                      ],
                      "description": "Represents the input required to create or update a CRM object, containing an object with property names and their corresponding values."
                }
          },
          "required": [
                "objectType",
                "objectId",
                "body"
          ]
    }
  },
  {
    method: 'POST',
    endpointTemplate: '/crm/objects/v4/{objectType}/merge',
    description: 'Merge two objects with same type. REQUIRES body parameter with merge details. Example: {body: {objectIdToMerge: "123", primaryObjectId: "456"}}',
    inputSchema: {
          "type": "object",
          "properties": {
                "objectType": {
                      "type": "string",
                      "description": "Path parameter objectType"
                },
                "body": {
                      "type": "object",
                      "properties": {
                            "objectIdToMerge": {
                                  "type": "string",
                                  "description": "string parameter",
                                  "required": true
                            },
                            "primaryObjectId": {
                                  "type": "string",
                                  "description": "string parameter",
                                  "required": true
                            }
                      },
                      "required": [
                            "objectIdToMerge",
                            "primaryObjectId"
                      ],
                      "description": "Object with properties"
                }
          },
          "required": [
                "objectType",
                "body"
          ]
    }
  },
  {
    method: 'POST',
    endpointTemplate: '/crm/v4/associations/{fromObjectType}/{toObjectType}/batch/create',
    description: 'Create. REQUIRES body parameter with objects to create. Example: {body: {inputs: [{"properties": {"firstname": "John", "lastname": "Doe", "email": "john@example.com"}}]}}',
    inputSchema: {
          "type": "object",
          "properties": {
                "fromObjectType": {
                      "type": "string",
                      "description": "Path parameter fromObjectType"
                },
                "toObjectType": {
                      "type": "string",
                      "description": "Path parameter toObjectType"
                },
                "body": {
                      "type": "object",
                      "properties": {
                            "inputs": {
                                  "type": "array",
                                  "items": {
                                        "type": "object",
                                        "properties": {
                                              "types": {
                                                    "type": "array",
                                                    "items": {
                                                          "type": "object",
                                                          "properties": {
                                                                "associationCategory": {
                                                                      "type": "string",
                                                                      "description": "The category of the association, such as \"HUBSPOT_DEFINED\".",
                                                                      "enum": [
                                                                            "HUBSPOT_DEFINED",
                                                                            "USER_DEFINED",
                                                                            "INTEGRATOR_DEFINED"
                                                                      ],
                                                                      "required": true
                                                                },
                                                                "associationTypeId": {
                                                                      "type": "integer",
                                                                      "description": "The ID representing the specific type of association.",
                                                                      "required": true
                                                                }
                                                          },
                                                          "required": [
                                                                "associationCategory",
                                                                "associationTypeId"
                                                          ],
                                                          "description": "Defines the type, direction, and details of the relationship between two CRM objects."
                                                    },
                                                    "description": "Array of items",
                                                    "required": true
                                              },
                                              "from": {
                                                    "type": "object",
                                                    "properties": {
                                                          "id": {
                                                                "type": "string",
                                                                "description": "string parameter",
                                                                "required": true
                                                          }
                                                    },
                                                    "required": true,
                                                    "description": "Object with properties"
                                              },
                                              "to": {
                                                    "type": "object",
                                                    "properties": {
                                                          "id": {
                                                                "type": "string",
                                                                "description": "string parameter",
                                                                "required": true
                                                          }
                                                    },
                                                    "required": true,
                                                    "description": "Object with properties"
                                              }
                                        },
                                        "required": [
                                              "from",
                                              "to",
                                              "types"
                                        ],
                                        "description": "Object with properties"
                                  },
                                  "description": "Array of items",
                                  "required": true
                            }
                      },
                      "required": [
                            "inputs"
                      ],
                      "description": "Object with properties"
                }
          },
          "required": [
                "fromObjectType",
                "toObjectType",
                "body"
          ]
    }
  },
  {
    method: 'POST',
    endpointTemplate: '/crm/v4/associations/{fromObjectType}/{toObjectType}/batch/archive',
    description: 'Delete. REQUIRES body parameter with object IDs to archive. Example: {body: {inputs: [{"id": "123"}, {"id": "456"}]}}',
    inputSchema: {
          "type": "object",
          "properties": {
                "fromObjectType": {
                      "type": "string",
                      "description": "Path parameter fromObjectType"
                },
                "toObjectType": {
                      "type": "string",
                      "description": "Path parameter toObjectType"
                },
                "body": {
                      "type": "object",
                      "properties": {
                            "inputs": {
                                  "type": "array",
                                  "items": {
                                        "type": "object",
                                        "properties": {
                                              "from": {
                                                    "type": "object",
                                                    "properties": {
                                                          "id": {
                                                                "type": "string",
                                                                "description": "string parameter",
                                                                "required": true
                                                          }
                                                    },
                                                    "required": true,
                                                    "description": "Object with properties"
                                              },
                                              "to": {
                                                    "type": "array",
                                                    "items": {
                                                          "type": "object",
                                                          "properties": {
                                                                "id": {
                                                                      "type": "string",
                                                                      "description": "string parameter",
                                                                      "required": true
                                                                }
                                                          },
                                                          "required": [
                                                                "id"
                                                          ],
                                                          "description": "Object with properties"
                                                    },
                                                    "description": "Array of items",
                                                    "required": true
                                              }
                                        },
                                        "required": [
                                              "from",
                                              "to"
                                        ],
                                        "description": "Object with properties"
                                  },
                                  "description": "Array of items",
                                  "required": true
                            }
                      },
                      "required": [
                            "inputs"
                      ],
                      "description": "Object with properties"
                }
          },
          "required": [
                "fromObjectType",
                "toObjectType",
                "body"
          ]
    }
  },
  {
    method: 'POST',
    endpointTemplate: '/crm/v4/associations/usage/high-usage-report/{userId}',
    description: 'Report. REQUIRES body parameter with request data. Check the inputSchema for required body structure.',
    inputSchema: {
          "type": "object",
          "properties": {
                "userId": {
                      "type": "string",
                      "description": "Path parameter userId"
                },
                "body": {
                      "type": "object",
                      "description": "Request body data (schema not specified in OpenAPI)"
                }
          },
          "required": [
                "userId",
                "body"
          ]
    }
  },
  {
    method: 'POST',
    endpointTemplate: '/crm/v4/associations/{fromObjectType}/{toObjectType}/batch/labels/archive',
    description: 'Delete Specific Labels. REQUIRES body parameter with request data. Check the inputSchema for required body structure.',
    inputSchema: {
          "type": "object",
          "properties": {
                "fromObjectType": {
                      "type": "string",
                      "description": "Path parameter fromObjectType"
                },
                "toObjectType": {
                      "type": "string",
                      "description": "Path parameter toObjectType"
                },
                "body": {
                      "type": "object",
                      "properties": {
                            "inputs": {
                                  "type": "array",
                                  "items": {
                                        "type": "object",
                                        "properties": {
                                              "types": {
                                                    "type": "array",
                                                    "items": {
                                                          "type": "object",
                                                          "properties": {
                                                                "associationCategory": {
                                                                      "type": "string",
                                                                      "description": "The category of the association, such as \"HUBSPOT_DEFINED\".",
                                                                      "enum": [
                                                                            "HUBSPOT_DEFINED",
                                                                            "USER_DEFINED",
                                                                            "INTEGRATOR_DEFINED"
                                                                      ],
                                                                      "required": true
                                                                },
                                                                "associationTypeId": {
                                                                      "type": "integer",
                                                                      "description": "The ID representing the specific type of association.",
                                                                      "required": true
                                                                }
                                                          },
                                                          "required": [
                                                                "associationCategory",
                                                                "associationTypeId"
                                                          ],
                                                          "description": "Defines the type, direction, and details of the relationship between two CRM objects."
                                                    },
                                                    "description": "Array of items",
                                                    "required": true
                                              },
                                              "from": {
                                                    "type": "object",
                                                    "properties": {
                                                          "id": {
                                                                "type": "string",
                                                                "description": "string parameter",
                                                                "required": true
                                                          }
                                                    },
                                                    "required": true,
                                                    "description": "Object with properties"
                                              },
                                              "to": {
                                                    "type": "object",
                                                    "properties": {
                                                          "id": {
                                                                "type": "string",
                                                                "description": "string parameter",
                                                                "required": true
                                                          }
                                                    },
                                                    "required": true,
                                                    "description": "Object with properties"
                                              }
                                        },
                                        "required": [
                                              "from",
                                              "to",
                                              "types"
                                        ],
                                        "description": "Object with properties"
                                  },
                                  "description": "Array of items",
                                  "required": true
                            }
                      },
                      "required": [
                            "inputs"
                      ],
                      "description": "Object with properties"
                }
          },
          "required": [
                "fromObjectType",
                "toObjectType",
                "body"
          ]
    }
  },
  {
    method: 'POST',
    endpointTemplate: '/crm/v4/associations/{fromObjectType}/{toObjectType}/batch/read',
    description: 'Read. REQUIRES body parameter with object IDs and properties to retrieve. Example: {body: {inputs: [{"id": "123"}, {"id": "456"}], properties: ["firstname", "lastname", "email"], propertiesWithHistory: []}}',
    inputSchema: {
          "type": "object",
          "properties": {
                "fromObjectType": {
                      "type": "string",
                      "description": "Path parameter fromObjectType"
                },
                "toObjectType": {
                      "type": "string",
                      "description": "Path parameter toObjectType"
                },
                "body": {
                      "type": "object",
                      "properties": {
                            "inputs": {
                                  "type": "array",
                                  "items": {
                                        "type": "object",
                                        "properties": {
                                              "id": {
                                                    "type": "string",
                                                    "description": "string parameter",
                                                    "required": true
                                              },
                                              "after": {
                                                    "type": "string",
                                                    "description": "string parameter"
                                              }
                                        },
                                        "required": [
                                              "id"
                                        ],
                                        "description": "Object with properties"
                                  },
                                  "description": "Array of items",
                                  "required": true
                            }
                      },
                      "required": [
                            "inputs"
                      ],
                      "description": "Object with properties"
                }
          },
          "required": [
                "fromObjectType",
                "toObjectType",
                "body"
          ]
    }
  },
  {
    method: 'PUT',
    endpointTemplate: '/crm/v4/objects/{fromObjectType}/{fromObjectId}/associations/default/{toObjectType}/{toObjectId}',
    description: 'Create Default',
    inputSchema: {
          "type": "object",
          "properties": {
                "fromObjectType": {
                      "type": "string",
                      "description": "Path parameter fromObjectType"
                },
                "fromObjectId": {
                      "type": "string",
                      "description": "Path parameter fromObjectId"
                },
                "toObjectType": {
                      "type": "string",
                      "description": "Path parameter toObjectType"
                },
                "toObjectId": {
                      "type": "string",
                      "description": "Path parameter toObjectId"
                },
                "body": {
                      "type": "object",
                      "description": "Request body data (schema not specified in OpenAPI)"
                }
          },
          "required": [
                "fromObjectType",
                "fromObjectId",
                "toObjectType",
                "toObjectId",
                "body"
          ]
    }
  },
  {
    method: 'GET',
    endpointTemplate: '/crm/v4/objects/{objectType}',
    description: 'List',
    inputSchema: {
          "type": "object",
          "properties": {
                "objectType": {
                      "type": "string",
                      "description": "Path parameter objectType"
                }
          },
          "required": [
                "objectType"
          ]
    }
  },
  {
    method: 'POST',
    endpointTemplate: '/crm/v4/objects/{objectType}',
    description: 'Create. REQUIRES body parameter with object properties. Example for companies: {body: {properties: {"name": "Company Name", "domain": "example.com", "industry": "COMPUTER_SOFTWARE"}}}',
    inputSchema: {
          "type": "object",
          "properties": {
                "objectType": {
                      "type": "string",
                      "description": "Path parameter objectType"
                },
                "body": {
                      "type": "object",
                      "properties": {
                            "associations": {
                                  "type": "array",
                                  "items": {
                                        "type": "object",
                                        "properties": {
                                              "types": {
                                                    "type": "array",
                                                    "items": {
                                                          "type": "object",
                                                          "properties": {
                                                                "associationCategory": {
                                                                      "type": "string",
                                                                      "description": "The category of the association, such as \"HUBSPOT_DEFINED\".",
                                                                      "enum": [
                                                                            "HUBSPOT_DEFINED",
                                                                            "USER_DEFINED",
                                                                            "INTEGRATOR_DEFINED"
                                                                      ],
                                                                      "required": true
                                                                },
                                                                "associationTypeId": {
                                                                      "type": "integer",
                                                                      "description": "The ID representing the specific type of association.",
                                                                      "required": true
                                                                }
                                                          },
                                                          "required": [
                                                                "associationCategory",
                                                                "associationTypeId"
                                                          ],
                                                          "description": "Defines the type, direction, and details of the relationship between two CRM objects."
                                                    },
                                                    "description": "Array of items",
                                                    "required": true
                                              },
                                              "to": {
                                                    "type": "object",
                                                    "properties": {
                                                          "id": {
                                                                "type": "string",
                                                                "description": "string parameter",
                                                                "required": true
                                                          }
                                                    },
                                                    "required": true,
                                                    "description": "Object with properties"
                                              }
                                        },
                                        "required": [
                                              "to",
                                              "types"
                                        ],
                                        "description": "Object with properties"
                                  },
                                  "description": "Array of items"
                            },
                            "properties": {
                                  "type": "object",
                                  "description": "Key-value pairs for setting properties for the new object.",
                                  "required": true
                            }
                      },
                      "required": [
                            "properties"
                      ],
                      "description": "Is the input object used to create a new CRM object, containing the properties to be set and optional associations to link the new record with other CRM objects."
                }
          },
          "required": [
                "objectType",
                "body"
          ]
    }
  },
  {
    method: 'POST',
    endpointTemplate: '/crm/v4/objects/{objectType}/batch/update',
    description: 'Update a batch of objects by internal ID, or unique property values. REQUIRES body parameter with objects to update. Example: {body: {inputs: [{"id": "123", "properties": {"firstname": "John Updated"}}]}}',
    inputSchema: {
          "type": "object",
          "properties": {
                "objectType": {
                      "type": "string",
                      "description": "Path parameter objectType"
                },
                "body": {
                      "type": "object",
                      "properties": {
                            "inputs": {
                                  "type": "array",
                                  "items": {
                                        "type": "object",
                                        "properties": {
                                              "idProperty": {
                                                    "type": "string",
                                                    "description": "The name of a property whose values are unique for this object",
                                                    "example": "my_unique_property_name"
                                              },
                                              "objectWriteTraceId": {
                                                    "type": "string",
                                                    "description": "A unique identifier for tracing the request."
                                              },
                                              "id": {
                                                    "type": "string",
                                                    "description": "The id to be updated. This can be the object id, or the unique property value of the idProperty property",
                                                    "required": true
                                              },
                                              "properties": {
                                                    "type": "object",
                                                    "description": "Key-value pairs representing the properties of the object.",
                                                    "required": true
                                              }
                                        },
                                        "required": [
                                              "id",
                                              "properties"
                                        ],
                                        "description": "Contains an array of CRM object records to be processed in a batch operation, each defined by their ID and properties."
                                  },
                                  "description": "Array of items",
                                  "required": true
                            }
                      },
                      "required": [
                            "inputs"
                      ],
                      "description": "Object with properties"
                }
          },
          "required": [
                "objectType",
                "body"
          ]
    }
  },
  {
    method: 'POST',
    endpointTemplate: '/crm/v4/associations/{fromObjectType}/{toObjectType}/batch/associate/default',
    description: ' Create Default Associations. REQUIRES body parameter with request data. Check the inputSchema for required body structure.',
    inputSchema: {
          "type": "object",
          "properties": {
                "fromObjectType": {
                      "type": "string",
                      "description": "Path parameter fromObjectType"
                },
                "toObjectType": {
                      "type": "string",
                      "description": "Path parameter toObjectType"
                },
                "body": {
                      "type": "object",
                      "properties": {
                            "inputs": {
                                  "type": "array",
                                  "items": {
                                        "type": "object",
                                        "properties": {
                                              "from": {
                                                    "type": "object",
                                                    "properties": {
                                                          "id": {
                                                                "type": "string",
                                                                "description": "string parameter",
                                                                "required": true
                                                          }
                                                    },
                                                    "required": true,
                                                    "description": "Object with properties"
                                              },
                                              "to": {
                                                    "type": "object",
                                                    "properties": {
                                                          "id": {
                                                                "type": "string",
                                                                "description": "string parameter",
                                                                "required": true
                                                          }
                                                    },
                                                    "required": true,
                                                    "description": "Object with properties"
                                              }
                                        },
                                        "required": [
                                              "from",
                                              "to"
                                        ],
                                        "description": "Object with properties"
                                  },
                                  "description": "Array of items",
                                  "required": true
                            }
                      },
                      "required": [
                            "inputs"
                      ],
                      "description": "Object with properties"
                }
          },
          "required": [
                "fromObjectType",
                "toObjectType",
                "body"
          ]
    }
  },
  {
    method: 'POST',
    endpointTemplate: '/crm/v4/objects/{objectType}/batch/create',
    description: 'Create a batch of objects. REQUIRES body parameter with objects to create. Example: {body: {inputs: [{"properties": {"firstname": "John", "lastname": "Doe", "email": "john@example.com"}}]}}',
    inputSchema: {
          "type": "object",
          "properties": {
                "objectType": {
                      "type": "string",
                      "description": "Path parameter objectType"
                },
                "body": {
                      "type": "object",
                      "properties": {
                            "inputs": {
                                  "type": "array",
                                  "items": {
                                        "type": "object",
                                        "properties": {
                                              "associations": {
                                                    "type": "array",
                                                    "items": {
                                                          "type": "object",
                                                          "properties": {
                                                                "types": {
                                                                      "type": "array",
                                                                      "items": {
                                                                            "type": "object",
                                                                            "properties": {
                                                                                  "associationCategory": {
                                                                                        "type": "object",
                                                                                        "description": "Complex schema (recursion limit reached)",
                                                                                        "required": true
                                                                                  },
                                                                                  "associationTypeId": {
                                                                                        "type": "object",
                                                                                        "description": "Complex schema (recursion limit reached)",
                                                                                        "required": true
                                                                                  }
                                                                            },
                                                                            "required": [
                                                                                  "associationCategory",
                                                                                  "associationTypeId"
                                                                            ],
                                                                            "description": "Defines the type, direction, and details of the relationship between two CRM objects."
                                                                      },
                                                                      "description": "Array of items",
                                                                      "required": true
                                                                },
                                                                "to": {
                                                                      "type": "object",
                                                                      "properties": {
                                                                            "id": {
                                                                                  "type": "string",
                                                                                  "description": "string parameter",
                                                                                  "required": true
                                                                            }
                                                                      },
                                                                      "required": true,
                                                                      "description": "Object with properties"
                                                                }
                                                          },
                                                          "required": [
                                                                "to",
                                                                "types"
                                                          ],
                                                          "description": "Object with properties"
                                                    },
                                                    "description": "Array of items"
                                              },
                                              "objectWriteTraceId": {
                                                    "type": "string",
                                                    "description": "string parameter"
                                              },
                                              "properties": {
                                                    "type": "object",
                                                    "description": "object parameter",
                                                    "required": true
                                              }
                                        },
                                        "required": [
                                              "properties"
                                        ],
                                        "description": "Object with properties"
                                  },
                                  "description": "Array of items",
                                  "required": true
                            }
                      },
                      "required": [
                            "inputs"
                      ],
                      "description": "Object with properties"
                }
          },
          "required": [
                "objectType",
                "body"
          ]
    }
  },
  {
    method: 'POST',
    endpointTemplate: '/crm/v4/associations/definitions/configurations/{fromObjectType}/{toObjectType}/batch/create',
    description: 'Create. REQUIRES body parameter with objects to create. Example: {body: {inputs: [{"properties": {"firstname": "John", "lastname": "Doe", "email": "john@example.com"}}]}}',
    inputSchema: {
          "type": "object",
          "properties": {
                "fromObjectType": {
                      "type": "string",
                      "description": "Path parameter fromObjectType"
                },
                "toObjectType": {
                      "type": "string",
                      "description": "Path parameter toObjectType"
                },
                "body": {
                      "type": "object",
                      "properties": {
                            "inputs": {
                                  "type": "array",
                                  "items": {
                                        "type": "object",
                                        "properties": {
                                              "typeId": {
                                                    "type": "integer",
                                                    "description": "integer parameter",
                                                    "required": true
                                              },
                                              "category": {
                                                    "type": "string",
                                                    "description": "string parameter",
                                                    "enum": [
                                                          "HUBSPOT_DEFINED",
                                                          "USER_DEFINED",
                                                          "INTEGRATOR_DEFINED"
                                                    ],
                                                    "required": true
                                              },
                                              "maxToObjectIds": {
                                                    "type": "integer",
                                                    "description": "integer parameter",
                                                    "required": true
                                              }
                                        },
                                        "required": [
                                              "category",
                                              "maxToObjectIds",
                                              "typeId"
                                        ],
                                        "description": "Object with properties"
                                  },
                                  "description": "Array of items",
                                  "required": true
                            }
                      },
                      "required": [
                            "inputs"
                      ],
                      "description": "Object with properties"
                }
          },
          "required": [
                "fromObjectType",
                "toObjectType",
                "body"
          ]
    }
  },
  {
    method: 'POST',
    endpointTemplate: '/crm/v4/objects/{objectType}/batch/archive',
    description: 'Archive a batch of objects by ID. REQUIRES body parameter with object IDs to archive. Example: {body: {inputs: [{"id": "123"}, {"id": "456"}]}}',
    inputSchema: {
          "type": "object",
          "properties": {
                "objectType": {
                      "type": "string",
                      "description": "Path parameter objectType"
                },
                "body": {
                      "type": "object",
                      "properties": {
                            "inputs": {
                                  "type": "array",
                                  "items": {
                                        "type": "object",
                                        "properties": {
                                              "id": {
                                                    "type": "string",
                                                    "description": "string parameter",
                                                    "required": true
                                              }
                                        },
                                        "required": [
                                              "id"
                                        ],
                                        "description": "Object with properties"
                                  },
                                  "description": "Array of items",
                                  "required": true
                            }
                      },
                      "required": [
                            "inputs"
                      ],
                      "description": "Object with properties"
                }
          },
          "required": [
                "objectType",
                "body"
          ]
    }
  },
  {
    method: 'DELETE',
    endpointTemplate: '/crm/v4/associations/{fromObjectType}/{toObjectType}/labels/{associationTypeId}',
    description: 'Delete',
    inputSchema: {
          "type": "object",
          "properties": {
                "fromObjectType": {
                      "type": "string",
                      "description": "Path parameter fromObjectType"
                },
                "toObjectType": {
                      "type": "string",
                      "description": "Path parameter toObjectType"
                },
                "associationTypeId": {
                      "type": "string",
                      "description": "Path parameter associationTypeId"
                }
          },
          "required": [
                "fromObjectType",
                "toObjectType",
                "associationTypeId"
          ]
    }
  },
  {
    method: 'GET',
    endpointTemplate: '/crm/v4/associations/definitions/configurations/all',
    description: 'Read All',
    inputSchema: {
          "type": "object",
          "properties": {},
          "required": []
    }
  },
  {
    method: 'PUT',
    endpointTemplate: '/crm/v4/objects/{objectType}/{objectId}/associations/{toObjectType}/{toObjectId}',
    description: 'Create',
    inputSchema: {
          "type": "object",
          "properties": {
                "objectType": {
                      "type": "string",
                      "description": "Path parameter objectType"
                },
                "objectId": {
                      "type": "string",
                      "description": "Path parameter objectId"
                },
                "toObjectType": {
                      "type": "string",
                      "description": "Path parameter toObjectType"
                },
                "toObjectId": {
                      "type": "string",
                      "description": "Path parameter toObjectId"
                },
                "body": {
                      "type": "array",
                      "items": {
                            "type": "object",
                            "properties": {
                                  "associationCategory": {
                                        "type": "string",
                                        "description": "The category of the association, such as \"HUBSPOT_DEFINED\".",
                                        "enum": [
                                              "HUBSPOT_DEFINED",
                                              "USER_DEFINED",
                                              "INTEGRATOR_DEFINED"
                                        ],
                                        "required": true
                                  },
                                  "associationTypeId": {
                                        "type": "integer",
                                        "description": "The ID representing the specific type of association.",
                                        "required": true
                                  }
                            },
                            "required": [
                                  "associationCategory",
                                  "associationTypeId"
                            ],
                            "description": "Defines the type, direction, and details of the relationship between two CRM objects."
                      },
                      "description": "Array of items"
                }
          },
          "required": [
                "objectType",
                "objectId",
                "toObjectType",
                "toObjectId",
                "body"
          ]
    }
  },
  {
    method: 'DELETE',
    endpointTemplate: '/crm/v4/objects/{objectType}/{objectId}/associations/{toObjectType}/{toObjectId}',
    description: 'Delete',
    inputSchema: {
          "type": "object",
          "properties": {
                "objectType": {
                      "type": "string",
                      "description": "Path parameter objectType"
                },
                "objectId": {
                      "type": "string",
                      "description": "Path parameter objectId"
                },
                "toObjectType": {
                      "type": "string",
                      "description": "Path parameter toObjectType"
                },
                "toObjectId": {
                      "type": "string",
                      "description": "Path parameter toObjectId"
                }
          },
          "required": [
                "objectType",
                "objectId",
                "toObjectType",
                "toObjectId"
          ]
    }
  },
  {
    method: 'GET',
    endpointTemplate: '/crm/v4/associations/definitions/configurations/{fromObjectType}/{toObjectType}',
    description: 'Read',
    inputSchema: {
          "type": "object",
          "properties": {
                "fromObjectType": {
                      "type": "string",
                      "description": "Path parameter fromObjectType"
                },
                "toObjectType": {
                      "type": "string",
                      "description": "Path parameter toObjectType"
                }
          },
          "required": [
                "fromObjectType",
                "toObjectType"
          ]
    }
  },
  {
    method: 'GET',
    endpointTemplate: '/crm/v4/objects/{objectType}/{objectId}/associations/{toObjectType}',
    description: 'List',
    inputSchema: {
          "type": "object",
          "properties": {
                "objectType": {
                      "type": "string",
                      "description": "Path parameter objectType"
                },
                "objectId": {
                      "type": "string",
                      "description": "Path parameter objectId"
                },
                "toObjectType": {
                      "type": "string",
                      "description": "Path parameter toObjectType"
                }
          },
          "required": [
                "objectType",
                "objectId",
                "toObjectType"
          ]
    }
  },
  {
    method: 'GET',
    endpointTemplate: '/crm/v4/associations/{fromObjectType}/{toObjectType}/labels',
    description: 'Read',
    inputSchema: {
          "type": "object",
          "properties": {
                "fromObjectType": {
                      "type": "string",
                      "description": "Path parameter fromObjectType"
                },
                "toObjectType": {
                      "type": "string",
                      "description": "Path parameter toObjectType"
                }
          },
          "required": [
                "fromObjectType",
                "toObjectType"
          ]
    }
  },
  {
    method: 'PUT',
    endpointTemplate: '/crm/v4/associations/{fromObjectType}/{toObjectType}/labels',
    description: 'Update',
    inputSchema: {
          "type": "object",
          "properties": {
                "fromObjectType": {
                      "type": "string",
                      "description": "Path parameter fromObjectType"
                },
                "toObjectType": {
                      "type": "string",
                      "description": "Path parameter toObjectType"
                },
                "body": {
                      "type": "object",
                      "properties": {
                            "inverseLabel": {
                                  "type": "string",
                                  "description": "string parameter"
                            },
                            "associationTypeId": {
                                  "type": "integer",
                                  "description": "integer parameter",
                                  "required": true
                            },
                            "label": {
                                  "type": "string",
                                  "description": "string parameter",
                                  "required": true
                            }
                      },
                      "required": [
                            "associationTypeId",
                            "label"
                      ],
                      "description": "Object with properties"
                }
          },
          "required": [
                "fromObjectType",
                "toObjectType",
                "body"
          ]
    }
  },
  {
    method: 'POST',
    endpointTemplate: '/crm/v4/associations/{fromObjectType}/{toObjectType}/labels',
    description: 'Create. REQUIRES body parameter with request data. Check the inputSchema for required body structure.',
    inputSchema: {
          "type": "object",
          "properties": {
                "fromObjectType": {
                      "type": "string",
                      "description": "Path parameter fromObjectType"
                },
                "toObjectType": {
                      "type": "string",
                      "description": "Path parameter toObjectType"
                },
                "body": {
                      "type": "object",
                      "properties": {
                            "inverseLabel": {
                                  "type": "string",
                                  "description": "string parameter"
                            },
                            "name": {
                                  "type": "string",
                                  "description": "string parameter",
                                  "required": true
                            },
                            "label": {
                                  "type": "string",
                                  "description": "string parameter",
                                  "required": true
                            }
                      },
                      "required": [
                            "label",
                            "name"
                      ],
                      "description": "Object with properties"
                }
          },
          "required": [
                "fromObjectType",
                "toObjectType",
                "body"
          ]
    }
  },
  {
    method: 'POST',
    endpointTemplate: '/crm/v4/associations/definitions/configurations/{fromObjectType}/{toObjectType}/batch/update',
    description: 'Update. REQUIRES body parameter with objects to update. Example: {body: {inputs: [{"id": "123", "properties": {"firstname": "John Updated"}}]}}',
    inputSchema: {
          "type": "object",
          "properties": {
                "fromObjectType": {
                      "type": "string",
                      "description": "Path parameter fromObjectType"
                },
                "toObjectType": {
                      "type": "string",
                      "description": "Path parameter toObjectType"
                },
                "body": {
                      "type": "object",
                      "properties": {
                            "inputs": {
                                  "type": "array",
                                  "items": {
                                        "type": "object",
                                        "properties": {
                                              "typeId": {
                                                    "type": "integer",
                                                    "description": "integer parameter",
                                                    "required": true
                                              },
                                              "category": {
                                                    "type": "string",
                                                    "description": "string parameter",
                                                    "enum": [
                                                          "HUBSPOT_DEFINED",
                                                          "USER_DEFINED",
                                                          "INTEGRATOR_DEFINED"
                                                    ],
                                                    "required": true
                                              },
                                              "maxToObjectIds": {
                                                    "type": "integer",
                                                    "description": "integer parameter",
                                                    "required": true
                                              }
                                        },
                                        "required": [
                                              "category",
                                              "maxToObjectIds",
                                              "typeId"
                                        ],
                                        "description": "Object with properties"
                                  },
                                  "description": "Array of items",
                                  "required": true
                            }
                      },
                      "required": [
                            "inputs"
                      ],
                      "description": "Object with properties"
                }
          },
          "required": [
                "fromObjectType",
                "toObjectType",
                "body"
          ]
    }
  },
  {
    method: 'GET',
    endpointTemplate: '/crm-object-schemas/v3/schemas',
    description: 'Get all schemas',
    inputSchema: {
          "type": "object",
          "properties": {
                "archived": {
                      "type": "boolean",
                      "description": "Whether to return only results that have been archived."
                }
          },
          "required": []
    }
  },
  {
    method: 'POST',
    endpointTemplate: '/crm-object-schemas/v3/schemas',
    description: 'Create a new schema. REQUIRES body parameter with request data. Check the inputSchema for required body structure.',
    inputSchema: {
          "type": "object",
          "properties": {
                "body": {
                      "type": "object",
                      "properties": {
                            "secondaryDisplayProperties": {
                                  "type": "array",
                                  "items": {
                                        "type": "string",
                                        "description": "string parameter"
                                  },
                                  "description": "The names of secondary properties for this object. These will be displayed as secondary on the HubSpot record page for this object type."
                            },
                            "requiredProperties": {
                                  "type": "array",
                                  "items": {
                                        "type": "string",
                                        "description": "string parameter"
                                  },
                                  "description": "The names of properties that should be **required** when creating an object of this type.",
                                  "required": true
                            },
                            "searchableProperties": {
                                  "type": "array",
                                  "items": {
                                        "type": "string",
                                        "description": "string parameter"
                                  },
                                  "description": "Names of properties that will be indexed for this object type in by HubSpot's product search."
                            },
                            "primaryDisplayProperty": {
                                  "type": "string",
                                  "description": "The name of the primary property for this object. This will be displayed as primary on the HubSpot record page for this object type.",
                                  "example": "my_object_property"
                            },
                            "name": {
                                  "type": "string",
                                  "description": "A unique name for this object. For internal use only.",
                                  "example": "my_object",
                                  "required": true
                            },
                            "description": {
                                  "type": "string",
                                  "description": "string parameter"
                            },
                            "associatedObjects": {
                                  "type": "array",
                                  "items": {
                                        "type": "string",
                                        "description": "string parameter"
                                  },
                                  "description": "Associations defined for this object type.",
                                  "required": true
                            },
                            "properties": {
                                  "type": "array",
                                  "items": {
                                        "type": "object",
                                        "properties": {
                                              "hidden": {
                                                    "type": "boolean",
                                                    "description": "boolean parameter"
                                              },
                                              "optionSortStrategy": {
                                                    "type": "string",
                                                    "description": "Controls how the property options will be sorted in the HubSpot UI.",
                                                    "enum": [
                                                          "DISPLAY_ORDER",
                                                          "ALPHABETICAL"
                                                    ]
                                              },
                                              "displayOrder": {
                                                    "type": "integer",
                                                    "description": "The order that this property should be displayed in the HubSpot UI relative to other properties for this object type. Properties are displayed in order starting with the lowest positive integer value. A value of -1 will cause the property to be displayed **after** any positive values.",
                                                    "example": 2
                                              },
                                              "description": {
                                                    "type": "string",
                                                    "description": "A description of the property that will be shown as help text in HubSpot."
                                              },
                                              "showCurrencySymbol": {
                                                    "type": "boolean",
                                                    "description": "Whether the property will display the currency symbol in the HubSpot UI."
                                              },
                                              "label": {
                                                    "type": "string",
                                                    "description": "A human-readable property label that will be shown in HubSpot.",
                                                    "example": "My object property",
                                                    "required": true
                                              },
                                              "type": {
                                                    "type": "string",
                                                    "description": "The data type of the property.",
                                                    "enum": [
                                                          "string",
                                                          "number",
                                                          "date",
                                                          "datetime",
                                                          "enumeration",
                                                          "bool"
                                                    ],
                                                    "example": "enumeration",
                                                    "required": true
                                              },
                                              "formField": {
                                                    "type": "boolean",
                                                    "description": "Whether the property can be used in a HubSpot form."
                                              },
                                              "groupName": {
                                                    "type": "string",
                                                    "description": "The name of the group this property belongs to.",
                                                    "example": "my_object_information"
                                              },
                                              "referencedObjectType": {
                                                    "type": "string",
                                                    "description": "Defines the options this property will return, e.g. OWNER would return name of users on the portal."
                                              },
                                              "textDisplayHint": {
                                                    "type": "string",
                                                    "description": "Controls how text properties are formatted in the HubSpot UI",
                                                    "enum": [
                                                          "unformatted_single_line",
                                                          "multi_line",
                                                          "email",
                                                          "phone_number",
                                                          "domain_name",
                                                          "ip_address",
                                                          "physical_address",
                                                          "postal_code"
                                                    ]
                                              },
                                              "name": {
                                                    "type": "string",
                                                    "description": "The internal property name, which must be used when referencing the property from the API.",
                                                    "required": true
                                              },
                                              "options": {
                                                    "type": "array",
                                                    "items": {
                                                          "type": "object",
                                                          "properties": {
                                                                "hidden": {
                                                                      "type": "boolean",
                                                                      "description": "Hidden options won't be shown in HubSpot.",
                                                                      "example": false,
                                                                      "required": true
                                                                },
                                                                "displayOrder": {
                                                                      "type": "integer",
                                                                      "description": "Options are shown in order starting with the lowest positive integer value. Values of -1 will cause the option to be displayed after any positive values.",
                                                                      "example": 1,
                                                                      "required": true
                                                                },
                                                                "description": {
                                                                      "type": "string",
                                                                      "description": "A description of the option.",
                                                                      "example": "Choice number one"
                                                                },
                                                                "label": {
                                                                      "type": "string",
                                                                      "description": "A human-readable option label that will be shown in HubSpot.",
                                                                      "example": "Option A",
                                                                      "required": true
                                                                },
                                                                "value": {
                                                                      "type": "string",
                                                                      "description": "The internal value of the option, which must be used when setting the property value through the API.",
                                                                      "example": "A",
                                                                      "required": true
                                                                }
                                                          },
                                                          "required": [
                                                                "displayOrder",
                                                                "hidden",
                                                                "label",
                                                                "value"
                                                          ],
                                                          "description": "Defines a enumeration property option"
                                                    },
                                                    "description": "A list of available options for the property. This field is only required for enumerated properties."
                                              },
                                              "searchableInGlobalSearch": {
                                                    "type": "boolean",
                                                    "description": "Allow users to search for information entered to this field (limited to 3 properties)"
                                              },
                                              "numberDisplayHint": {
                                                    "type": "string",
                                                    "description": "Controls how numeric properties are formatted in the HubSpot UI",
                                                    "enum": [
                                                          "unformatted",
                                                          "formatted",
                                                          "currency",
                                                          "percentage",
                                                          "duration",
                                                          "probability"
                                                    ]
                                              },
                                              "hasUniqueValue": {
                                                    "type": "boolean",
                                                    "description": "Whether or not the property's value must be unique. Once set, this can't be changed.",
                                                    "example": false
                                              },
                                              "fieldType": {
                                                    "type": "string",
                                                    "description": "Controls how the property appears in HubSpot.",
                                                    "example": "select",
                                                    "required": true
                                              }
                                        },
                                        "required": [
                                              "fieldType",
                                              "label",
                                              "name",
                                              "type"
                                        ],
                                        "description": "Defines a property to create."
                                  },
                                  "description": "Properties defined for this object type.",
                                  "required": true
                            },
                            "labels": {
                                  "type": "object",
                                  "properties": {
                                        "plural": {
                                              "type": "string",
                                              "description": "The word for multiple objects. (There’s no way to change this later.)",
                                              "example": "My objects"
                                        },
                                        "singular": {
                                              "type": "string",
                                              "description": "The word for one object. (There’s no way to change this later.)",
                                              "example": "My object"
                                        }
                                  },
                                  "required": true,
                                  "description": "Singular and plural labels for the object. Used in CRM display."
                            }
                      },
                      "required": [
                            "associatedObjects",
                            "labels",
                            "name",
                            "properties",
                            "requiredProperties"
                      ],
                      "description": "Defines a new object type, its properties, and associations."
                }
          },
          "required": [
                "body"
          ]
    }
  },
  {
    method: 'GET',
    endpointTemplate: '/crm-object-schemas/v3/schemas/{objectType}',
    description: 'Get an existing schema',
    inputSchema: {
          "type": "object",
          "properties": {
                "objectType": {
                      "type": "string",
                      "description": "Path parameter objectType"
                }
          },
          "required": [
                "objectType"
          ]
    }
  },
  {
    method: 'DELETE',
    endpointTemplate: '/crm-object-schemas/v3/schemas/{objectType}',
    description: 'Delete a schema',
    inputSchema: {
          "type": "object",
          "properties": {
                "objectType": {
                      "type": "string",
                      "description": "Path parameter objectType"
                },
                "archived": {
                      "type": "boolean",
                      "description": "Whether to return only results that have been archived."
                }
          },
          "required": [
                "objectType"
          ]
    }
  },
  {
    method: 'PATCH',
    endpointTemplate: '/crm-object-schemas/v3/schemas/{objectType}',
    description: 'Update a schema',
    inputSchema: {
          "type": "object",
          "properties": {
                "objectType": {
                      "type": "string",
                      "description": "Path parameter objectType"
                },
                "body": {
                      "type": "object",
                      "properties": {
                            "secondaryDisplayProperties": {
                                  "type": "array",
                                  "items": {
                                        "type": "string",
                                        "description": "string parameter"
                                  },
                                  "description": "The names of secondary properties for this object. These will be displayed as secondary on the HubSpot record page for this object type."
                            },
                            "requiredProperties": {
                                  "type": "array",
                                  "items": {
                                        "type": "string",
                                        "description": "string parameter"
                                  },
                                  "description": "The names of properties that should be **required** when creating an object of this type."
                            },
                            "searchableProperties": {
                                  "type": "array",
                                  "items": {
                                        "type": "string",
                                        "description": "string parameter"
                                  },
                                  "description": "Names of properties that will be indexed for this object type in by HubSpot's product search."
                            },
                            "clearDescription": {
                                  "type": "boolean",
                                  "description": "boolean parameter"
                            },
                            "primaryDisplayProperty": {
                                  "type": "string",
                                  "description": "The name of the primary property for this object. This will be displayed as primary on the HubSpot record page for this object type.",
                                  "example": "my_object_property"
                            },
                            "description": {
                                  "type": "string",
                                  "description": "string parameter"
                            },
                            "restorable": {
                                  "type": "boolean",
                                  "description": "boolean parameter"
                            },
                            "labels": {
                                  "type": "object",
                                  "properties": {
                                        "plural": {
                                              "type": "string",
                                              "description": "The word for multiple objects. (There’s no way to change this later.)",
                                              "example": "My objects"
                                        },
                                        "singular": {
                                              "type": "string",
                                              "description": "The word for one object. (There’s no way to change this later.)",
                                              "example": "My object"
                                        }
                                  },
                                  "required": [],
                                  "description": "Singular and plural labels for the object. Used in CRM display."
                            }
                      },
                      "required": [],
                      "description": "Defines attributes to update on an object type."
                }
          },
          "required": [
                "objectType",
                "body"
          ]
    }
  },
  {
    method: 'POST',
    endpointTemplate: '/crm-object-schemas/v3/schemas/{objectType}/associations',
    description: 'Create an association. REQUIRES body parameter with request data. Check the inputSchema for required body structure.',
    inputSchema: {
          "type": "object",
          "properties": {
                "objectType": {
                      "type": "string",
                      "description": "Path parameter objectType"
                },
                "body": {
                      "type": "object",
                      "properties": {
                            "fromObjectTypeId": {
                                  "type": "string",
                                  "description": "ID of the primary object type to link from.",
                                  "example": "2-123456",
                                  "required": true
                            },
                            "name": {
                                  "type": "string",
                                  "description": "A unique name for this association.",
                                  "example": "my_object_to_contact"
                            },
                            "toObjectTypeId": {
                                  "type": "string",
                                  "description": "ID of the target object type to link to.",
                                  "example": "contact",
                                  "required": true
                            }
                      },
                      "required": [
                            "fromObjectTypeId",
                            "toObjectTypeId"
                      ],
                      "description": "Defines an association between two object types."
                }
          },
          "required": [
                "objectType",
                "body"
          ]
    }
  },
  {
    method: 'DELETE',
    endpointTemplate: '/crm-object-schemas/v3/schemas/{objectType}/associations/{associationIdentifier}',
    description: 'Remove an association',
    inputSchema: {
          "type": "object",
          "properties": {
                "objectType": {
                      "type": "string",
                      "description": "Path parameter objectType"
                },
                "associationIdentifier": {
                      "type": "string",
                      "description": "Path parameter associationIdentifier"
                }
          },
          "required": [
                "objectType",
                "associationIdentifier"
          ]
    }
  },
  {
    method: 'POST',
    endpointTemplate: '/crm/v3/objects/quotes/batch/read',
    description: 'Read a batch of quotes by internal ID, or unique property values. REQUIRES body parameter with object IDs and properties to retrieve. Example: {body: {inputs: [{"id": "123"}, {"id": "456"}], properties: ["firstname", "lastname", "email"], propertiesWithHistory: []}}',
    inputSchema: {
          "type": "object",
          "properties": {
                "archived": {
                      "type": "boolean",
                      "description": "Whether to return only results that have been archived."
                },
                "body": {
                      "type": "object",
                      "properties": {
                            "propertiesWithHistory": {
                                  "type": "array",
                                  "items": {
                                        "type": "string",
                                        "description": "string parameter"
                                  },
                                  "description": "Key-value pairs for setting properties for the new object and their histories.",
                                  "required": true
                            },
                            "idProperty": {
                                  "type": "string",
                                  "description": "When using a custom unique value property to retrieve records, the name of the property. Do not include this parameter if retrieving by record ID."
                            },
                            "inputs": {
                                  "type": "array",
                                  "items": {
                                        "type": "object",
                                        "properties": {
                                              "id": {
                                                    "type": "string",
                                                    "description": "string parameter",
                                                    "required": true
                                              }
                                        },
                                        "required": [
                                              "id"
                                        ],
                                        "description": "Object with properties"
                                  },
                                  "description": "Array of items",
                                  "required": true
                            },
                            "properties": {
                                  "type": "array",
                                  "items": {
                                        "type": "string",
                                        "description": "string parameter"
                                  },
                                  "description": "Key-value pairs for setting properties for the new object.",
                                  "required": true
                            }
                      },
                      "required": [
                            "inputs",
                            "properties",
                            "propertiesWithHistory"
                      ],
                      "description": "Specifies the input for reading a batch of CRM objects, including arrays of object IDs, requested property names (with optional history), and an optional unique identifying property."
                }
          },
          "required": [
                "body"
          ]
    }
  },
  {
    method: 'GET',
    endpointTemplate: '/crm/v3/objects/quotes/{quoteId}',
    description: 'Read',
    inputSchema: {
          "type": "object",
          "properties": {
                "quoteId": {
                      "type": "string",
                      "description": "Path parameter quoteId"
                },
                "properties": {
                      "type": "array",
                      "description": "A comma separated list of the properties to be returned in the response. If any of the specified properties are not present on the requested object(s), they will be ignored."
                },
                "propertiesWithHistory": {
                      "type": "array",
                      "description": "A comma separated list of the properties to be returned along with their history of previous values. If any of the specified properties are not present on the requested object(s), they will be ignored."
                },
                "associations": {
                      "type": "array",
                      "description": "A comma separated list of object types to retrieve associated IDs for. If any of the specified associations do not exist, they will be ignored."
                },
                "archived": {
                      "type": "boolean",
                      "description": "Whether to return only results that have been archived."
                },
                "idProperty": {
                      "type": "string",
                      "description": "The name of a property whose values are unique for this object"
                }
          },
          "required": [
                "quoteId"
          ]
    }
  },
  {
    method: 'DELETE',
    endpointTemplate: '/crm/v3/objects/quotes/{quoteId}',
    description: 'Archive',
    inputSchema: {
          "type": "object",
          "properties": {
                "quoteId": {
                      "type": "string",
                      "description": "Path parameter quoteId"
                }
          },
          "required": [
                "quoteId"
          ]
    }
  },
  {
    method: 'PATCH',
    endpointTemplate: '/crm/v3/objects/quotes/{quoteId}',
    description: 'Update',
    inputSchema: {
          "type": "object",
          "properties": {
                "quoteId": {
                      "type": "string",
                      "description": "Path parameter quoteId"
                },
                "idProperty": {
                      "type": "string",
                      "description": "The name of a property whose values are unique for this object"
                },
                "body": {
                      "type": "object",
                      "properties": {
                            "properties": {
                                  "type": "object",
                                  "description": "Key value pairs representing the properties of the object.",
                                  "example": "{\"property_date\":\"1572480000000\",\"property_radio\":\"option_1\",\"property_number\":\"17\",\"property_string\":\"value\",\"property_checkbox\":\"false\",\"property_dropdown\":\"choice_b\",\"property_multiple_checkboxes\":\"chocolate;strawberry\"}",
                                  "required": true
                            }
                      },
                      "required": [
                            "properties"
                      ],
                      "description": "Represents the input required to create or update a CRM object, containing an object with property names and their corresponding values."
                }
          },
          "required": [
                "quoteId",
                "body"
          ]
    }
  },
  {
    method: 'POST',
    endpointTemplate: '/crm/v3/objects/quotes/batch/archive',
    description: 'Archive a batch of quotes by ID. REQUIRES body parameter with object IDs to archive. Example: {body: {inputs: [{"id": "123"}, {"id": "456"}]}}',
    inputSchema: {
          "type": "object",
          "properties": {
                "body": {
                      "type": "object",
                      "properties": {
                            "inputs": {
                                  "type": "array",
                                  "items": {
                                        "type": "object",
                                        "properties": {
                                              "id": {
                                                    "type": "string",
                                                    "description": "string parameter",
                                                    "required": true
                                              }
                                        },
                                        "required": [
                                              "id"
                                        ],
                                        "description": "Object with properties"
                                  },
                                  "description": "Array of items",
                                  "required": true
                            }
                      },
                      "required": [
                            "inputs"
                      ],
                      "description": "Object with properties"
                }
          },
          "required": [
                "body"
          ]
    }
  },
  {
    method: 'POST',
    endpointTemplate: '/crm/v3/objects/quotes/batch/create',
    description: 'Create a batch of quotes. REQUIRES body parameter with objects to create. Example: {body: {inputs: [{"properties": {"firstname": "John", "lastname": "Doe", "email": "john@example.com"}}]}}',
    inputSchema: {
          "type": "object",
          "properties": {
                "body": {
                      "type": "object",
                      "properties": {
                            "inputs": {
                                  "type": "array",
                                  "items": {
                                        "type": "object",
                                        "properties": {
                                              "associations": {
                                                    "type": "array",
                                                    "items": {
                                                          "type": "object",
                                                          "properties": {
                                                                "types": {
                                                                      "type": "array",
                                                                      "items": {
                                                                            "type": "object",
                                                                            "properties": {
                                                                                  "associationCategory": {
                                                                                        "type": "object",
                                                                                        "description": "Complex schema (recursion limit reached)",
                                                                                        "required": true
                                                                                  },
                                                                                  "associationTypeId": {
                                                                                        "type": "object",
                                                                                        "description": "Complex schema (recursion limit reached)",
                                                                                        "required": true
                                                                                  }
                                                                            },
                                                                            "required": [
                                                                                  "associationCategory",
                                                                                  "associationTypeId"
                                                                            ],
                                                                            "description": "Defines the type, direction, and details of the relationship between two CRM objects."
                                                                      },
                                                                      "description": "Array of items",
                                                                      "required": true
                                                                },
                                                                "to": {
                                                                      "type": "object",
                                                                      "properties": {
                                                                            "id": {
                                                                                  "type": "string",
                                                                                  "description": "string parameter",
                                                                                  "required": true
                                                                            }
                                                                      },
                                                                      "required": true,
                                                                      "description": "Object with properties"
                                                                }
                                                          },
                                                          "required": [
                                                                "to",
                                                                "types"
                                                          ],
                                                          "description": "Object with properties"
                                                    },
                                                    "description": "Array of items"
                                              },
                                              "objectWriteTraceId": {
                                                    "type": "string",
                                                    "description": "string parameter"
                                              },
                                              "properties": {
                                                    "type": "object",
                                                    "description": "object parameter",
                                                    "required": true
                                              }
                                        },
                                        "required": [
                                              "properties"
                                        ],
                                        "description": "Object with properties"
                                  },
                                  "description": "Array of items",
                                  "required": true
                            }
                      },
                      "required": [
                            "inputs"
                      ],
                      "description": "Object with properties"
                }
          },
          "required": [
                "body"
          ]
    }
  },
  {
    method: 'POST',
    endpointTemplate: '/crm/v3/objects/quotes/batch/update',
    description: 'Update a batch of quotes by internal ID, or unique property values. REQUIRES body parameter with objects to update. Example: {body: {inputs: [{"id": "123", "properties": {"firstname": "John Updated"}}]}}',
    inputSchema: {
          "type": "object",
          "properties": {
                "body": {
                      "type": "object",
                      "properties": {
                            "inputs": {
                                  "type": "array",
                                  "items": {
                                        "type": "object",
                                        "properties": {
                                              "idProperty": {
                                                    "type": "string",
                                                    "description": "The name of a property whose values are unique for this object",
                                                    "example": "my_unique_property_name"
                                              },
                                              "objectWriteTraceId": {
                                                    "type": "string",
                                                    "description": "A unique identifier for tracing the request."
                                              },
                                              "id": {
                                                    "type": "string",
                                                    "description": "The id to be updated. This can be the object id, or the unique property value of the idProperty property",
                                                    "required": true
                                              },
                                              "properties": {
                                                    "type": "object",
                                                    "description": "Key-value pairs representing the properties of the object.",
                                                    "required": true
                                              }
                                        },
                                        "required": [
                                              "id",
                                              "properties"
                                        ],
                                        "description": "Contains an array of CRM object records to be processed in a batch operation, each defined by their ID and properties."
                                  },
                                  "description": "Array of items",
                                  "required": true
                            }
                      },
                      "required": [
                            "inputs"
                      ],
                      "description": "Object with properties"
                }
          },
          "required": [
                "body"
          ]
    }
  },
  {
    method: 'GET',
    endpointTemplate: '/crm/v3/objects/quotes',
    description: 'List',
    inputSchema: {
          "type": "object",
          "properties": {
                "limit": {
                      "type": "integer",
                      "description": "The maximum number of results to display per page."
                },
                "after": {
                      "type": "string",
                      "description": "The paging cursor token of the last successfully read resource will be returned as the `paging.next.after` JSON property of a paged response containing more results."
                },
                "properties": {
                      "type": "array",
                      "description": "A comma separated list of the properties to be returned in the response. If any of the specified properties are not present on the requested object(s), they will be ignored."
                },
                "propertiesWithHistory": {
                      "type": "array",
                      "description": "A comma separated list of the properties to be returned along with their history of previous values. If any of the specified properties are not present on the requested object(s), they will be ignored. Usage of this parameter will reduce the maximum number of objects that can be read by a single request."
                },
                "associations": {
                      "type": "array",
                      "description": "A comma separated list of object types to retrieve associated IDs for. If any of the specified associations do not exist, they will be ignored."
                },
                "archived": {
                      "type": "boolean",
                      "description": "Whether to return only results that have been archived."
                }
          },
          "required": []
    }
  },
  {
    method: 'POST',
    endpointTemplate: '/crm/v3/objects/quotes',
    description: 'Create. REQUIRES body parameter with request data. Check the inputSchema for required body structure.',
    inputSchema: {
          "type": "object",
          "properties": {
                "body": {
                      "type": "object",
                      "properties": {
                            "associations": {
                                  "type": "array",
                                  "items": {
                                        "type": "object",
                                        "properties": {
                                              "types": {
                                                    "type": "array",
                                                    "items": {
                                                          "type": "object",
                                                          "properties": {
                                                                "associationCategory": {
                                                                      "type": "string",
                                                                      "description": "The category of the association, such as \"HUBSPOT_DEFINED\".",
                                                                      "enum": [
                                                                            "HUBSPOT_DEFINED",
                                                                            "USER_DEFINED",
                                                                            "INTEGRATOR_DEFINED"
                                                                      ],
                                                                      "required": true
                                                                },
                                                                "associationTypeId": {
                                                                      "type": "integer",
                                                                      "description": "The ID representing the specific type of association.",
                                                                      "required": true
                                                                }
                                                          },
                                                          "required": [
                                                                "associationCategory",
                                                                "associationTypeId"
                                                          ],
                                                          "description": "Defines the type, direction, and details of the relationship between two CRM objects."
                                                    },
                                                    "description": "Array of items",
                                                    "required": true
                                              },
                                              "to": {
                                                    "type": "object",
                                                    "properties": {
                                                          "id": {
                                                                "type": "string",
                                                                "description": "string parameter",
                                                                "required": true
                                                          }
                                                    },
                                                    "required": true,
                                                    "description": "Object with properties"
                                              }
                                        },
                                        "required": [
                                              "to",
                                              "types"
                                        ],
                                        "description": "Object with properties"
                                  },
                                  "description": "Array of items"
                            },
                            "properties": {
                                  "type": "object",
                                  "description": "Key-value pairs for setting properties for the new object.",
                                  "required": true
                            }
                      },
                      "required": [
                            "properties"
                      ],
                      "description": "Is the input object used to create a new CRM object, containing the properties to be set and optional associations to link the new record with other CRM objects."
                }
          },
          "required": [
                "body"
          ]
    }
  },
  {
    method: 'POST',
    endpointTemplate: '/crm/v3/objects/quotes/batch/upsert',
    description: 'Create or update a batch of quotes by unique property values. REQUIRES body parameter with request data. Check the inputSchema for required body structure.',
    inputSchema: {
          "type": "object",
          "properties": {
                "body": {
                      "type": "object",
                      "properties": {
                            "inputs": {
                                  "type": "array",
                                  "items": {
                                        "type": "object",
                                        "properties": {
                                              "idProperty": {
                                                    "type": "string",
                                                    "description": "The name of a property whose values are unique for this object"
                                              },
                                              "objectWriteTraceId": {
                                                    "type": "string",
                                                    "description": "An identifier for tracing the creation request."
                                              },
                                              "id": {
                                                    "type": "string",
                                                    "description": "The unique ID of the object.",
                                                    "required": true
                                              },
                                              "properties": {
                                                    "type": "object",
                                                    "description": "Key value pairs representing the properties of the object.",
                                                    "required": true
                                              }
                                        },
                                        "required": [
                                              "id",
                                              "properties"
                                        ],
                                        "description": "Represents an object used in batch upsert operations, containing an object’s unique identifier, its properties, and optionally the unique property name and a write trace ID."
                                  },
                                  "description": "Array of items",
                                  "required": true
                            }
                      },
                      "required": [
                            "inputs"
                      ],
                      "description": "Object with properties"
                }
          },
          "required": [
                "body"
          ]
    }
  },
  {
    method: 'POST',
    endpointTemplate: '/crm/v3/objects/quotes/search',
    description: 'POST /crm/v3/objects/quotes/search. REQUIRES body parameter with search criteria. Example: {body: {filterGroups: [{filters: [{propertyName: "email", operator: "EQ", value: "john@example.com"}]}], properties: ["firstname", "lastname", "email"]}}',
    inputSchema: {
          "type": "object",
          "properties": {
                "body": {
                      "type": "object",
                      "properties": {
                            "query": {
                                  "type": "string",
                                  "description": "The search query string, up to 3000 characters."
                            },
                            "limit": {
                                  "type": "integer",
                                  "description": "The maximum results to return, up to 200 objects."
                            },
                            "after": {
                                  "type": "string",
                                  "description": "A paging cursor token for retrieving subsequent pages."
                            },
                            "sorts": {
                                  "type": "array",
                                  "items": {
                                        "type": "string",
                                        "description": "string parameter"
                                  },
                                  "description": "Specifies sorting order based on object properties."
                            },
                            "properties": {
                                  "type": "array",
                                  "items": {
                                        "type": "string",
                                        "description": "string parameter"
                                  },
                                  "description": "A list of property names to include in the response."
                            },
                            "filterGroups": {
                                  "type": "array",
                                  "items": {
                                        "type": "object",
                                        "properties": {
                                              "filters": {
                                                    "type": "array",
                                                    "items": {
                                                          "type": "object",
                                                          "properties": {
                                                                "highValue": {
                                                                      "type": "string",
                                                                      "description": "The upper boundary value when using ranged-based filters."
                                                                },
                                                                "propertyName": {
                                                                      "type": "string",
                                                                      "description": "The name of the property to apply the filter to.",
                                                                      "required": true
                                                                },
                                                                "values": {
                                                                      "type": "array",
                                                                      "items": {
                                                                            "type": "string",
                                                                            "description": "string parameter"
                                                                      },
                                                                      "description": "The values to match against the property."
                                                                },
                                                                "value": {
                                                                      "type": "string",
                                                                      "description": "The value to match against the property."
                                                                },
                                                                "operator": {
                                                                      "type": "string",
                                                                      "description": "null",
                                                                      "enum": [
                                                                            "EQ",
                                                                            "NEQ",
                                                                            "LT",
                                                                            "LTE",
                                                                            "GT",
                                                                            "GTE",
                                                                            "BETWEEN",
                                                                            "IN",
                                                                            "NOT_IN",
                                                                            "HAS_PROPERTY",
                                                                            "NOT_HAS_PROPERTY",
                                                                            "CONTAINS_TOKEN",
                                                                            "NOT_CONTAINS_TOKEN"
                                                                      ],
                                                                      "required": true
                                                                }
                                                          },
                                                          "required": [
                                                                "operator",
                                                                "propertyName"
                                                          ],
                                                          "description": "Defines a single condition for searching CRM objects, specifying the property to filter on, the operator to use (such as equals, greater than, or contains), and the value(s) to compare against. "
                                                    },
                                                    "description": "Array of items",
                                                    "required": true
                                              }
                                        },
                                        "required": [
                                              "filters"
                                        ],
                                        "description": "Object with properties"
                                  },
                                  "description": "Up to 6 groups of filters defining additional query criteria."
                            }
                      },
                      "required": [],
                      "description": "Describes a search request"
                }
          },
          "required": [
                "body"
          ]
    }
  },
  {
    method: 'GET',
    endpointTemplate: '/crm/v3/associations/{fromObjectType}/{toObjectType}/types',
    description: 'List association types',
    inputSchema: {
          "type": "object",
          "properties": {
                "fromObjectType": {
                      "type": "string",
                      "description": "Path parameter fromObjectType"
                },
                "toObjectType": {
                      "type": "string",
                      "description": "Path parameter toObjectType"
                }
          },
          "required": [
                "fromObjectType",
                "toObjectType"
          ]
    }
  },
  {
    method: 'POST',
    endpointTemplate: '/crm/v3/properties/{objectType}/batch/archive',
    description: 'Archive a batch of properties. REQUIRES body parameter with object IDs to archive. Example: {body: {inputs: [{"id": "123"}, {"id": "456"}]}}',
    inputSchema: {
          "type": "object",
          "properties": {
                "objectType": {
                      "type": "string",
                      "description": "Path parameter objectType"
                },
                "body": {
                      "type": "object",
                      "properties": {
                            "inputs": {
                                  "type": "array",
                                  "items": {
                                        "type": "object",
                                        "properties": {
                                              "name": {
                                                    "type": "string",
                                                    "description": "The name of the property to read or modify.",
                                                    "example": "my_custom_property",
                                                    "required": true
                                              }
                                        },
                                        "required": [
                                              "name"
                                        ],
                                        "description": "Object with properties"
                                  },
                                  "description": "Array of items",
                                  "required": true
                            }
                      },
                      "required": [
                            "inputs"
                      ],
                      "description": "Object with properties"
                }
          },
          "required": [
                "objectType",
                "body"
          ]
    }
  },
  {
    method: 'GET',
    endpointTemplate: '/crm/v3/properties/{objectType}/groups/{groupName}',
    description: 'Read a property group',
    inputSchema: {
          "type": "object",
          "properties": {
                "objectType": {
                      "type": "string",
                      "description": "Path parameter objectType"
                },
                "groupName": {
                      "type": "string",
                      "description": "Path parameter groupName"
                }
          },
          "required": [
                "objectType",
                "groupName"
          ]
    }
  },
  {
    method: 'DELETE',
    endpointTemplate: '/crm/v3/properties/{objectType}/groups/{groupName}',
    description: 'Archive a property group',
    inputSchema: {
          "type": "object",
          "properties": {
                "objectType": {
                      "type": "string",
                      "description": "Path parameter objectType"
                },
                "groupName": {
                      "type": "string",
                      "description": "Path parameter groupName"
                }
          },
          "required": [
                "objectType",
                "groupName"
          ]
    }
  },
  {
    method: 'PATCH',
    endpointTemplate: '/crm/v3/properties/{objectType}/groups/{groupName}',
    description: 'Update a property group',
    inputSchema: {
          "type": "object",
          "properties": {
                "objectType": {
                      "type": "string",
                      "description": "Path parameter objectType"
                },
                "groupName": {
                      "type": "string",
                      "description": "Path parameter groupName"
                },
                "body": {
                      "type": "object",
                      "properties": {
                            "displayOrder": {
                                  "type": "integer",
                                  "description": "Property groups are displayed in order starting with the lowest positive integer value. Values of -1 will cause the property group to be displayed after any positive values.",
                                  "example": -1
                            },
                            "label": {
                                  "type": "string",
                                  "description": "A human-readable label that will be shown in HubSpot.",
                                  "example": "My Property Group"
                            }
                      },
                      "required": [],
                      "description": "Object with properties"
                }
          },
          "required": [
                "objectType",
                "groupName",
                "body"
          ]
    }
  },
  {
    method: 'GET',
    endpointTemplate: '/crm/v3/properties/{objectType}/{propertyName}',
    description: 'Read a property',
    inputSchema: {
          "type": "object",
          "properties": {
                "objectType": {
                      "type": "string",
                      "description": "Path parameter objectType"
                },
                "propertyName": {
                      "type": "string",
                      "description": "Path parameter propertyName"
                },
                "archived": {
                      "type": "boolean",
                      "description": "Whether to return only results that have been archived."
                },
                "properties": {
                      "type": "string",
                      "description": "Parameter properties"
                }
          },
          "required": [
                "objectType",
                "propertyName"
          ]
    }
  },
  {
    method: 'DELETE',
    endpointTemplate: '/crm/v3/properties/{objectType}/{propertyName}',
    description: 'Archive a property',
    inputSchema: {
          "type": "object",
          "properties": {
                "objectType": {
                      "type": "string",
                      "description": "Path parameter objectType"
                },
                "propertyName": {
                      "type": "string",
                      "description": "Path parameter propertyName"
                }
          },
          "required": [
                "objectType",
                "propertyName"
          ]
    }
  },
  {
    method: 'PATCH',
    endpointTemplate: '/crm/v3/properties/{objectType}/{propertyName}',
    description: 'Update a property',
    inputSchema: {
          "type": "object",
          "properties": {
                "objectType": {
                      "type": "string",
                      "description": "Path parameter objectType"
                },
                "propertyName": {
                      "type": "string",
                      "description": "Path parameter propertyName"
                },
                "body": {
                      "type": "object",
                      "properties": {
                            "groupName": {
                                  "type": "string",
                                  "description": "The name of the property group the property belongs to.",
                                  "example": "contactinformation"
                            },
                            "hidden": {
                                  "type": "boolean",
                                  "description": "If true, the property won't be visible and can't be used in HubSpot."
                            },
                            "options": {
                                  "type": "array",
                                  "items": {
                                        "type": "object",
                                        "properties": {
                                              "hidden": {
                                                    "type": "boolean",
                                                    "description": "Hidden options won't be shown in HubSpot.",
                                                    "example": false,
                                                    "required": true
                                              },
                                              "displayOrder": {
                                                    "type": "integer",
                                                    "description": "Options are shown in order starting with the lowest positive integer value. Values of -1 will cause the option to be displayed after any positive values.",
                                                    "example": 1,
                                                    "required": true
                                              },
                                              "description": {
                                                    "type": "string",
                                                    "description": "A description of the option.",
                                                    "example": "Choice number one"
                                              },
                                              "label": {
                                                    "type": "string",
                                                    "description": "A human-readable option label that will be shown in HubSpot.",
                                                    "example": "Option A",
                                                    "required": true
                                              },
                                              "value": {
                                                    "type": "string",
                                                    "description": "The internal value of the option, which must be used when setting the property value through the API.",
                                                    "example": "A",
                                                    "required": true
                                              }
                                        },
                                        "required": [
                                              "displayOrder",
                                              "hidden",
                                              "label",
                                              "value"
                                        ],
                                        "description": "Defines a enumeration property option"
                                  },
                                  "description": "A list of valid options for the property."
                            },
                            "displayOrder": {
                                  "type": "integer",
                                  "description": "Properties are displayed in order starting with the lowest positive integer value. Values of -1 will cause the Property to be displayed after any positive values.",
                                  "example": 2
                            },
                            "description": {
                                  "type": "string",
                                  "description": "A description of the property that will be shown as help text in HubSpot."
                            },
                            "calculationFormula": {
                                  "type": "string",
                                  "description": "Represents a formula that is used to compute a calculated property."
                            },
                            "label": {
                                  "type": "string",
                                  "description": "A human-readable property label that will be shown in HubSpot.",
                                  "example": "My Contact Property"
                            },
                            "type": {
                                  "type": "string",
                                  "description": "The data type of the property.",
                                  "enum": [
                                        "string",
                                        "number",
                                        "date",
                                        "datetime",
                                        "enumeration",
                                        "bool"
                                  ],
                                  "example": "enumeration"
                            },
                            "fieldType": {
                                  "type": "string",
                                  "description": "Controls how the property appears in HubSpot.",
                                  "enum": [
                                        "textarea",
                                        "text",
                                        "date",
                                        "file",
                                        "number",
                                        "select",
                                        "radio",
                                        "checkbox",
                                        "booleancheckbox",
                                        "calculation_equation"
                                  ],
                                  "example": "select"
                            },
                            "formField": {
                                  "type": "boolean",
                                  "description": "Whether or not the property can be used in a HubSpot form."
                            }
                      },
                      "required": [],
                      "description": "Object with properties"
                }
          },
          "required": [
                "objectType",
                "propertyName",
                "body"
          ]
    }
  },
  {
    method: 'POST',
    endpointTemplate: '/crm/v3/properties/{objectType}/batch/read',
    description: 'Read a batch of properties. REQUIRES body parameter with object IDs and properties to retrieve. Example: {body: {inputs: [{"id": "123"}, {"id": "456"}], properties: ["firstname", "lastname", "email"], propertiesWithHistory: []}}',
    inputSchema: {
          "type": "object",
          "properties": {
                "objectType": {
                      "type": "string",
                      "description": "Path parameter objectType"
                },
                "body": {
                      "type": "object",
                      "properties": {
                            "archived": {
                                  "type": "boolean",
                                  "description": "boolean parameter",
                                  "required": true
                            },
                            "inputs": {
                                  "type": "array",
                                  "items": {
                                        "type": "object",
                                        "properties": {
                                              "name": {
                                                    "type": "string",
                                                    "description": "The name of the property to read or modify.",
                                                    "example": "my_custom_property",
                                                    "required": true
                                              }
                                        },
                                        "required": [
                                              "name"
                                        ],
                                        "description": "Object with properties"
                                  },
                                  "description": "Array of items",
                                  "required": true
                            }
                      },
                      "required": [
                            "archived",
                            "inputs"
                      ],
                      "description": "Object with properties"
                }
          },
          "required": [
                "objectType",
                "body"
          ]
    }
  },
  {
    method: 'POST',
    endpointTemplate: '/crm/v3/properties/{objectType}/batch/create',
    description: 'Create a batch of properties. REQUIRES body parameter with objects to create. Example: {body: {inputs: [{"properties": {"firstname": "John", "lastname": "Doe", "email": "john@example.com"}}]}}',
    inputSchema: {
          "type": "object",
          "properties": {
                "objectType": {
                      "type": "string",
                      "description": "Path parameter objectType"
                },
                "body": {
                      "type": "object",
                      "properties": {
                            "inputs": {
                                  "type": "array",
                                  "items": {
                                        "type": "object",
                                        "properties": {
                                              "hidden": {
                                                    "type": "boolean",
                                                    "description": "If true, the property won't be visible and can't be used in HubSpot."
                                              },
                                              "displayOrder": {
                                                    "type": "integer",
                                                    "description": "Properties are displayed in order starting with the lowest positive integer value. Values of -1 will cause the property to be displayed after any positive values.",
                                                    "example": 2
                                              },
                                              "description": {
                                                    "type": "string",
                                                    "description": "A description of the property that will be shown as help text in HubSpot."
                                              },
                                              "label": {
                                                    "type": "string",
                                                    "description": "A human-readable property label that will be shown in HubSpot.",
                                                    "example": "My Contact Property",
                                                    "required": true
                                              },
                                              "type": {
                                                    "type": "string",
                                                    "description": "The data type of the property.",
                                                    "enum": [
                                                          "string",
                                                          "number",
                                                          "date",
                                                          "datetime",
                                                          "enumeration",
                                                          "bool"
                                                    ],
                                                    "example": "enumeration",
                                                    "required": true
                                              },
                                              "formField": {
                                                    "type": "boolean",
                                                    "description": "Whether or not the property can be used in a HubSpot form."
                                              },
                                              "groupName": {
                                                    "type": "string",
                                                    "description": "The name of the property group the property belongs to.",
                                                    "example": "contactinformation",
                                                    "required": true
                                              },
                                              "referencedObjectType": {
                                                    "type": "string",
                                                    "description": "Should be set to 'OWNER' when 'externalOptions' is true, which causes the property to dynamically pull option values from the current HubSpot users."
                                              },
                                              "name": {
                                                    "type": "string",
                                                    "description": "The internal property name, which must be used when referencing the property via the API.",
                                                    "required": true
                                              },
                                              "options": {
                                                    "type": "array",
                                                    "items": {
                                                          "type": "object",
                                                          "properties": {
                                                                "hidden": {
                                                                      "type": "boolean",
                                                                      "description": "Hidden options won't be shown in HubSpot.",
                                                                      "example": false,
                                                                      "required": true
                                                                },
                                                                "displayOrder": {
                                                                      "type": "integer",
                                                                      "description": "Options are shown in order starting with the lowest positive integer value. Values of -1 will cause the option to be displayed after any positive values.",
                                                                      "example": 1,
                                                                      "required": true
                                                                },
                                                                "description": {
                                                                      "type": "string",
                                                                      "description": "A description of the option.",
                                                                      "example": "Choice number one"
                                                                },
                                                                "label": {
                                                                      "type": "string",
                                                                      "description": "A human-readable option label that will be shown in HubSpot.",
                                                                      "example": "Option A",
                                                                      "required": true
                                                                },
                                                                "value": {
                                                                      "type": "string",
                                                                      "description": "The internal value of the option, which must be used when setting the property value through the API.",
                                                                      "example": "A",
                                                                      "required": true
                                                                }
                                                          },
                                                          "required": [
                                                                "displayOrder",
                                                                "hidden",
                                                                "label",
                                                                "value"
                                                          ],
                                                          "description": "Defines a enumeration property option"
                                                    },
                                                    "description": "A list of valid options for the property. This field is required for enumerated properties."
                                              },
                                              "calculationFormula": {
                                                    "type": "string",
                                                    "description": "Represents a formula that is used to compute a calculated property."
                                              },
                                              "hasUniqueValue": {
                                                    "type": "boolean",
                                                    "description": "Whether or not the property's value must be unique. Once set, this can't be changed."
                                              },
                                              "fieldType": {
                                                    "type": "string",
                                                    "description": "Controls how the property appears in HubSpot.",
                                                    "enum": [
                                                          "textarea",
                                                          "text",
                                                          "date",
                                                          "file",
                                                          "number",
                                                          "select",
                                                          "radio",
                                                          "checkbox",
                                                          "booleancheckbox",
                                                          "calculation_equation"
                                                    ],
                                                    "example": "select",
                                                    "required": true
                                              },
                                              "externalOptions": {
                                                    "type": "boolean",
                                                    "description": "Applicable only for 'enumeration' type properties.  Should be set to true in conjunction with a 'referencedObjectType' of 'OWNER'.  Otherwise false."
                                              }
                                        },
                                        "required": [
                                              "fieldType",
                                              "groupName",
                                              "label",
                                              "name",
                                              "type"
                                        ],
                                        "description": "Object with properties"
                                  },
                                  "description": "Array of items",
                                  "required": true
                            }
                      },
                      "required": [
                            "inputs"
                      ],
                      "description": "Object with properties"
                }
          },
          "required": [
                "objectType",
                "body"
          ]
    }
  },
  {
    method: 'GET',
    endpointTemplate: '/crm/v3/properties/{objectType}',
    description: 'Read all properties',
    inputSchema: {
          "type": "object",
          "properties": {
                "objectType": {
                      "type": "string",
                      "description": "Path parameter objectType"
                },
                "archived": {
                      "type": "boolean",
                      "description": "Whether to return only results that have been archived."
                },
                "properties": {
                      "type": "string",
                      "description": "Parameter properties"
                }
          },
          "required": [
                "objectType"
          ]
    }
  },
  {
    method: 'POST',
    endpointTemplate: '/crm/v3/properties/{objectType}',
    description: 'Create a property. REQUIRES body parameter with request data. Check the inputSchema for required body structure.',
    inputSchema: {
          "type": "object",
          "properties": {
                "objectType": {
                      "type": "string",
                      "description": "Path parameter objectType"
                },
                "body": {
                      "type": "object",
                      "properties": {
                            "hidden": {
                                  "type": "boolean",
                                  "description": "If true, the property won't be visible and can't be used in HubSpot."
                            },
                            "displayOrder": {
                                  "type": "integer",
                                  "description": "Properties are displayed in order starting with the lowest positive integer value. Values of -1 will cause the property to be displayed after any positive values.",
                                  "example": 2
                            },
                            "description": {
                                  "type": "string",
                                  "description": "A description of the property that will be shown as help text in HubSpot."
                            },
                            "label": {
                                  "type": "string",
                                  "description": "A human-readable property label that will be shown in HubSpot.",
                                  "example": "My Contact Property",
                                  "required": true
                            },
                            "type": {
                                  "type": "string",
                                  "description": "The data type of the property.",
                                  "enum": [
                                        "string",
                                        "number",
                                        "date",
                                        "datetime",
                                        "enumeration",
                                        "bool"
                                  ],
                                  "example": "enumeration",
                                  "required": true
                            },
                            "formField": {
                                  "type": "boolean",
                                  "description": "Whether or not the property can be used in a HubSpot form."
                            },
                            "groupName": {
                                  "type": "string",
                                  "description": "The name of the property group the property belongs to.",
                                  "example": "contactinformation",
                                  "required": true
                            },
                            "referencedObjectType": {
                                  "type": "string",
                                  "description": "Should be set to 'OWNER' when 'externalOptions' is true, which causes the property to dynamically pull option values from the current HubSpot users."
                            },
                            "name": {
                                  "type": "string",
                                  "description": "The internal property name, which must be used when referencing the property via the API.",
                                  "required": true
                            },
                            "options": {
                                  "type": "array",
                                  "items": {
                                        "type": "object",
                                        "properties": {
                                              "hidden": {
                                                    "type": "boolean",
                                                    "description": "Hidden options won't be shown in HubSpot.",
                                                    "example": false,
                                                    "required": true
                                              },
                                              "displayOrder": {
                                                    "type": "integer",
                                                    "description": "Options are shown in order starting with the lowest positive integer value. Values of -1 will cause the option to be displayed after any positive values.",
                                                    "example": 1,
                                                    "required": true
                                              },
                                              "description": {
                                                    "type": "string",
                                                    "description": "A description of the option.",
                                                    "example": "Choice number one"
                                              },
                                              "label": {
                                                    "type": "string",
                                                    "description": "A human-readable option label that will be shown in HubSpot.",
                                                    "example": "Option A",
                                                    "required": true
                                              },
                                              "value": {
                                                    "type": "string",
                                                    "description": "The internal value of the option, which must be used when setting the property value through the API.",
                                                    "example": "A",
                                                    "required": true
                                              }
                                        },
                                        "required": [
                                              "displayOrder",
                                              "hidden",
                                              "label",
                                              "value"
                                        ],
                                        "description": "Defines a enumeration property option"
                                  },
                                  "description": "A list of valid options for the property. This field is required for enumerated properties."
                            },
                            "calculationFormula": {
                                  "type": "string",
                                  "description": "Represents a formula that is used to compute a calculated property."
                            },
                            "hasUniqueValue": {
                                  "type": "boolean",
                                  "description": "Whether or not the property's value must be unique. Once set, this can't be changed."
                            },
                            "fieldType": {
                                  "type": "string",
                                  "description": "Controls how the property appears in HubSpot.",
                                  "enum": [
                                        "textarea",
                                        "text",
                                        "date",
                                        "file",
                                        "number",
                                        "select",
                                        "radio",
                                        "checkbox",
                                        "booleancheckbox",
                                        "calculation_equation"
                                  ],
                                  "example": "select",
                                  "required": true
                            },
                            "externalOptions": {
                                  "type": "boolean",
                                  "description": "Applicable only for 'enumeration' type properties.  Should be set to true in conjunction with a 'referencedObjectType' of 'OWNER'.  Otherwise false."
                            }
                      },
                      "required": [
                            "fieldType",
                            "groupName",
                            "label",
                            "name",
                            "type"
                      ],
                      "description": "Object with properties"
                }
          },
          "required": [
                "objectType",
                "body"
          ]
    }
  },
  {
    method: 'GET',
    endpointTemplate: '/crm/v3/properties/{objectType}/groups',
    description: 'Read all property groups',
    inputSchema: {
          "type": "object",
          "properties": {
                "objectType": {
                      "type": "string",
                      "description": "Path parameter objectType"
                }
          },
          "required": [
                "objectType"
          ]
    }
  },
  {
    method: 'POST',
    endpointTemplate: '/crm/v3/properties/{objectType}/groups',
    description: 'Create a property group. REQUIRES body parameter with request data. Check the inputSchema for required body structure.',
    inputSchema: {
          "type": "object",
          "properties": {
                "objectType": {
                      "type": "string",
                      "description": "Path parameter objectType"
                },
                "body": {
                      "type": "object",
                      "properties": {
                            "name": {
                                  "type": "string",
                                  "description": "The internal property group name, which must be used when referencing the property group via the API.",
                                  "example": "mypropertygroup",
                                  "required": true
                            },
                            "displayOrder": {
                                  "type": "integer",
                                  "description": "Property groups are displayed in order starting with the lowest positive integer value. Values of -1 will cause the property group to be displayed after any positive values.",
                                  "example": -1
                            },
                            "label": {
                                  "type": "string",
                                  "description": "A human-readable label that will be shown in HubSpot.",
                                  "example": "My Property Group",
                                  "required": true
                            }
                      },
                      "required": [
                            "label",
                            "name"
                      ],
                      "description": "Object with properties"
                }
          },
          "required": [
                "objectType",
                "body"
          ]
    }
  },
  {
    method: 'POST',
    endpointTemplate: '/crm/v3/objects/invoices/batch/read',
    description: 'Read a batch of invoices by internal ID, or unique property values. REQUIRES body parameter with object IDs and properties to retrieve. Example: {body: {inputs: [{"id": "123"}, {"id": "456"}], properties: ["firstname", "lastname", "email"], propertiesWithHistory: []}}',
    inputSchema: {
          "type": "object",
          "properties": {
                "archived": {
                      "type": "boolean",
                      "description": "Whether to return only results that have been archived."
                },
                "body": {
                      "type": "object",
                      "properties": {
                            "propertiesWithHistory": {
                                  "type": "array",
                                  "items": {
                                        "type": "string",
                                        "description": "string parameter"
                                  },
                                  "description": "Key-value pairs for setting properties for the new object and their histories.",
                                  "required": true
                            },
                            "idProperty": {
                                  "type": "string",
                                  "description": "When using a custom unique value property to retrieve records, the name of the property. Do not include this parameter if retrieving by record ID."
                            },
                            "inputs": {
                                  "type": "array",
                                  "items": {
                                        "type": "object",
                                        "properties": {
                                              "id": {
                                                    "type": "string",
                                                    "description": "string parameter",
                                                    "required": true
                                              }
                                        },
                                        "required": [
                                              "id"
                                        ],
                                        "description": "Object with properties"
                                  },
                                  "description": "Array of items",
                                  "required": true
                            },
                            "properties": {
                                  "type": "array",
                                  "items": {
                                        "type": "string",
                                        "description": "string parameter"
                                  },
                                  "description": "Key-value pairs for setting properties for the new object.",
                                  "required": true
                            }
                      },
                      "required": [
                            "inputs",
                            "properties",
                            "propertiesWithHistory"
                      ],
                      "description": "Specifies the input for reading a batch of CRM objects, including arrays of object IDs, requested property names (with optional history), and an optional unique identifying property."
                }
          },
          "required": [
                "body"
          ]
    }
  },
  {
    method: 'GET',
    endpointTemplate: '/crm/v3/objects/invoices/{invoiceId}',
    description: 'Read',
    inputSchema: {
          "type": "object",
          "properties": {
                "invoiceId": {
                      "type": "string",
                      "description": "Path parameter invoiceId"
                },
                "properties": {
                      "type": "array",
                      "description": "A comma separated list of the properties to be returned in the response. If any of the specified properties are not present on the requested object(s), they will be ignored."
                },
                "propertiesWithHistory": {
                      "type": "array",
                      "description": "A comma separated list of the properties to be returned along with their history of previous values. If any of the specified properties are not present on the requested object(s), they will be ignored."
                },
                "associations": {
                      "type": "array",
                      "description": "A comma separated list of object types to retrieve associated IDs for. If any of the specified associations do not exist, they will be ignored."
                },
                "archived": {
                      "type": "boolean",
                      "description": "Whether to return only results that have been archived."
                },
                "idProperty": {
                      "type": "string",
                      "description": "The name of a property whose values are unique for this object"
                }
          },
          "required": [
                "invoiceId"
          ]
    }
  },
  {
    method: 'DELETE',
    endpointTemplate: '/crm/v3/objects/invoices/{invoiceId}',
    description: 'Archive',
    inputSchema: {
          "type": "object",
          "properties": {
                "invoiceId": {
                      "type": "string",
                      "description": "Path parameter invoiceId"
                }
          },
          "required": [
                "invoiceId"
          ]
    }
  },
  {
    method: 'PATCH',
    endpointTemplate: '/crm/v3/objects/invoices/{invoiceId}',
    description: 'Update',
    inputSchema: {
          "type": "object",
          "properties": {
                "invoiceId": {
                      "type": "string",
                      "description": "Path parameter invoiceId"
                },
                "idProperty": {
                      "type": "string",
                      "description": "The name of a property whose values are unique for this object"
                },
                "body": {
                      "type": "object",
                      "properties": {
                            "properties": {
                                  "type": "object",
                                  "description": "Key value pairs representing the properties of the object.",
                                  "example": "{\"property_date\":\"1572480000000\",\"property_radio\":\"option_1\",\"property_number\":\"17\",\"property_string\":\"value\",\"property_checkbox\":\"false\",\"property_dropdown\":\"choice_b\",\"property_multiple_checkboxes\":\"chocolate;strawberry\"}",
                                  "required": true
                            }
                      },
                      "required": [
                            "properties"
                      ],
                      "description": "Represents the input required to create or update a CRM object, containing an object with property names and their corresponding values."
                }
          },
          "required": [
                "invoiceId",
                "body"
          ]
    }
  },
  {
    method: 'POST',
    endpointTemplate: '/crm/v3/objects/invoices/batch/archive',
    description: 'Archive a batch of invoices by ID. REQUIRES body parameter with object IDs to archive. Example: {body: {inputs: [{"id": "123"}, {"id": "456"}]}}',
    inputSchema: {
          "type": "object",
          "properties": {
                "body": {
                      "type": "object",
                      "properties": {
                            "inputs": {
                                  "type": "array",
                                  "items": {
                                        "type": "object",
                                        "properties": {
                                              "id": {
                                                    "type": "string",
                                                    "description": "string parameter",
                                                    "required": true
                                              }
                                        },
                                        "required": [
                                              "id"
                                        ],
                                        "description": "Object with properties"
                                  },
                                  "description": "Array of items",
                                  "required": true
                            }
                      },
                      "required": [
                            "inputs"
                      ],
                      "description": "Object with properties"
                }
          },
          "required": [
                "body"
          ]
    }
  },
  {
    method: 'POST',
    endpointTemplate: '/crm/v3/objects/invoices/batch/create',
    description: 'Create a batch of invoices. REQUIRES body parameter with objects to create. Example: {body: {inputs: [{"properties": {"firstname": "John", "lastname": "Doe", "email": "john@example.com"}}]}}',
    inputSchema: {
          "type": "object",
          "properties": {
                "body": {
                      "type": "object",
                      "properties": {
                            "inputs": {
                                  "type": "array",
                                  "items": {
                                        "type": "object",
                                        "properties": {
                                              "associations": {
                                                    "type": "array",
                                                    "items": {
                                                          "type": "object",
                                                          "properties": {
                                                                "types": {
                                                                      "type": "array",
                                                                      "items": {
                                                                            "type": "object",
                                                                            "properties": {
                                                                                  "associationCategory": {
                                                                                        "type": "object",
                                                                                        "description": "Complex schema (recursion limit reached)",
                                                                                        "required": true
                                                                                  },
                                                                                  "associationTypeId": {
                                                                                        "type": "object",
                                                                                        "description": "Complex schema (recursion limit reached)",
                                                                                        "required": true
                                                                                  }
                                                                            },
                                                                            "required": [
                                                                                  "associationCategory",
                                                                                  "associationTypeId"
                                                                            ],
                                                                            "description": "Defines the type, direction, and details of the relationship between two CRM objects."
                                                                      },
                                                                      "description": "Array of items",
                                                                      "required": true
                                                                },
                                                                "to": {
                                                                      "type": "object",
                                                                      "properties": {
                                                                            "id": {
                                                                                  "type": "string",
                                                                                  "description": "string parameter",
                                                                                  "required": true
                                                                            }
                                                                      },
                                                                      "required": true,
                                                                      "description": "Object with properties"
                                                                }
                                                          },
                                                          "required": [
                                                                "to",
                                                                "types"
                                                          ],
                                                          "description": "Object with properties"
                                                    },
                                                    "description": "Array of items"
                                              },
                                              "objectWriteTraceId": {
                                                    "type": "string",
                                                    "description": "string parameter"
                                              },
                                              "properties": {
                                                    "type": "object",
                                                    "description": "object parameter",
                                                    "required": true
                                              }
                                        },
                                        "required": [
                                              "properties"
                                        ],
                                        "description": "Object with properties"
                                  },
                                  "description": "Array of items",
                                  "required": true
                            }
                      },
                      "required": [
                            "inputs"
                      ],
                      "description": "Object with properties"
                }
          },
          "required": [
                "body"
          ]
    }
  },
  {
    method: 'POST',
    endpointTemplate: '/crm/v3/objects/invoices/batch/update',
    description: 'Update a batch of invoices by internal ID, or unique property values. REQUIRES body parameter with objects to update. Example: {body: {inputs: [{"id": "123", "properties": {"firstname": "John Updated"}}]}}',
    inputSchema: {
          "type": "object",
          "properties": {
                "body": {
                      "type": "object",
                      "properties": {
                            "inputs": {
                                  "type": "array",
                                  "items": {
                                        "type": "object",
                                        "properties": {
                                              "idProperty": {
                                                    "type": "string",
                                                    "description": "The name of a property whose values are unique for this object",
                                                    "example": "my_unique_property_name"
                                              },
                                              "objectWriteTraceId": {
                                                    "type": "string",
                                                    "description": "A unique identifier for tracing the request."
                                              },
                                              "id": {
                                                    "type": "string",
                                                    "description": "The id to be updated. This can be the object id, or the unique property value of the idProperty property",
                                                    "required": true
                                              },
                                              "properties": {
                                                    "type": "object",
                                                    "description": "Key-value pairs representing the properties of the object.",
                                                    "required": true
                                              }
                                        },
                                        "required": [
                                              "id",
                                              "properties"
                                        ],
                                        "description": "Contains an array of CRM object records to be processed in a batch operation, each defined by their ID and properties."
                                  },
                                  "description": "Array of items",
                                  "required": true
                            }
                      },
                      "required": [
                            "inputs"
                      ],
                      "description": "Object with properties"
                }
          },
          "required": [
                "body"
          ]
    }
  },
  {
    method: 'GET',
    endpointTemplate: '/crm/v3/objects/invoices',
    description: 'List',
    inputSchema: {
          "type": "object",
          "properties": {
                "limit": {
                      "type": "integer",
                      "description": "The maximum number of results to display per page."
                },
                "after": {
                      "type": "string",
                      "description": "The paging cursor token of the last successfully read resource will be returned as the `paging.next.after` JSON property of a paged response containing more results."
                },
                "properties": {
                      "type": "array",
                      "description": "A comma separated list of the properties to be returned in the response. If any of the specified properties are not present on the requested object(s), they will be ignored."
                },
                "propertiesWithHistory": {
                      "type": "array",
                      "description": "A comma separated list of the properties to be returned along with their history of previous values. If any of the specified properties are not present on the requested object(s), they will be ignored. Usage of this parameter will reduce the maximum number of objects that can be read by a single request."
                },
                "associations": {
                      "type": "array",
                      "description": "A comma separated list of object types to retrieve associated IDs for. If any of the specified associations do not exist, they will be ignored."
                },
                "archived": {
                      "type": "boolean",
                      "description": "Whether to return only results that have been archived."
                }
          },
          "required": []
    }
  },
  {
    method: 'POST',
    endpointTemplate: '/crm/v3/objects/invoices',
    description: 'Create. REQUIRES body parameter with request data. Check the inputSchema for required body structure.',
    inputSchema: {
          "type": "object",
          "properties": {
                "body": {
                      "type": "object",
                      "properties": {
                            "associations": {
                                  "type": "array",
                                  "items": {
                                        "type": "object",
                                        "properties": {
                                              "types": {
                                                    "type": "array",
                                                    "items": {
                                                          "type": "object",
                                                          "properties": {
                                                                "associationCategory": {
                                                                      "type": "string",
                                                                      "description": "The category of the association, such as \"HUBSPOT_DEFINED\".",
                                                                      "enum": [
                                                                            "HUBSPOT_DEFINED",
                                                                            "USER_DEFINED",
                                                                            "INTEGRATOR_DEFINED"
                                                                      ],
                                                                      "required": true
                                                                },
                                                                "associationTypeId": {
                                                                      "type": "integer",
                                                                      "description": "The ID representing the specific type of association.",
                                                                      "required": true
                                                                }
                                                          },
                                                          "required": [
                                                                "associationCategory",
                                                                "associationTypeId"
                                                          ],
                                                          "description": "Defines the type, direction, and details of the relationship between two CRM objects."
                                                    },
                                                    "description": "Array of items",
                                                    "required": true
                                              },
                                              "to": {
                                                    "type": "object",
                                                    "properties": {
                                                          "id": {
                                                                "type": "string",
                                                                "description": "string parameter",
                                                                "required": true
                                                          }
                                                    },
                                                    "required": true,
                                                    "description": "Object with properties"
                                              }
                                        },
                                        "required": [
                                              "to",
                                              "types"
                                        ],
                                        "description": "Object with properties"
                                  },
                                  "description": "Array of items"
                            },
                            "properties": {
                                  "type": "object",
                                  "description": "Key-value pairs for setting properties for the new object.",
                                  "required": true
                            }
                      },
                      "required": [
                            "properties"
                      ],
                      "description": "Is the input object used to create a new CRM object, containing the properties to be set and optional associations to link the new record with other CRM objects."
                }
          },
          "required": [
                "body"
          ]
    }
  },
  {
    method: 'POST',
    endpointTemplate: '/crm/v3/objects/invoices/batch/upsert',
    description: 'Create or update a batch of invoices by unique property values. REQUIRES body parameter with request data. Check the inputSchema for required body structure.',
    inputSchema: {
          "type": "object",
          "properties": {
                "body": {
                      "type": "object",
                      "properties": {
                            "inputs": {
                                  "type": "array",
                                  "items": {
                                        "type": "object",
                                        "properties": {
                                              "idProperty": {
                                                    "type": "string",
                                                    "description": "The name of a property whose values are unique for this object"
                                              },
                                              "objectWriteTraceId": {
                                                    "type": "string",
                                                    "description": "An identifier for tracing the creation request."
                                              },
                                              "id": {
                                                    "type": "string",
                                                    "description": "The unique ID of the object.",
                                                    "required": true
                                              },
                                              "properties": {
                                                    "type": "object",
                                                    "description": "Key value pairs representing the properties of the object.",
                                                    "required": true
                                              }
                                        },
                                        "required": [
                                              "id",
                                              "properties"
                                        ],
                                        "description": "Represents an object used in batch upsert operations, containing an object’s unique identifier, its properties, and optionally the unique property name and a write trace ID."
                                  },
                                  "description": "Array of items",
                                  "required": true
                            }
                      },
                      "required": [
                            "inputs"
                      ],
                      "description": "Object with properties"
                }
          },
          "required": [
                "body"
          ]
    }
  },
  {
    method: 'POST',
    endpointTemplate: '/crm/v3/objects/invoices/search',
    description: 'POST /crm/v3/objects/invoices/search. REQUIRES body parameter with search criteria. Example: {body: {filterGroups: [{filters: [{propertyName: "email", operator: "EQ", value: "john@example.com"}]}], properties: ["firstname", "lastname", "email"]}}',
    inputSchema: {
          "type": "object",
          "properties": {
                "body": {
                      "type": "object",
                      "properties": {
                            "query": {
                                  "type": "string",
                                  "description": "The search query string, up to 3000 characters."
                            },
                            "limit": {
                                  "type": "integer",
                                  "description": "The maximum results to return, up to 200 objects."
                            },
                            "after": {
                                  "type": "string",
                                  "description": "A paging cursor token for retrieving subsequent pages."
                            },
                            "sorts": {
                                  "type": "array",
                                  "items": {
                                        "type": "string",
                                        "description": "string parameter"
                                  },
                                  "description": "Specifies sorting order based on object properties."
                            },
                            "properties": {
                                  "type": "array",
                                  "items": {
                                        "type": "string",
                                        "description": "string parameter"
                                  },
                                  "description": "A list of property names to include in the response."
                            },
                            "filterGroups": {
                                  "type": "array",
                                  "items": {
                                        "type": "object",
                                        "properties": {
                                              "filters": {
                                                    "type": "array",
                                                    "items": {
                                                          "type": "object",
                                                          "properties": {
                                                                "highValue": {
                                                                      "type": "string",
                                                                      "description": "The upper boundary value when using ranged-based filters."
                                                                },
                                                                "propertyName": {
                                                                      "type": "string",
                                                                      "description": "The name of the property to apply the filter to.",
                                                                      "required": true
                                                                },
                                                                "values": {
                                                                      "type": "array",
                                                                      "items": {
                                                                            "type": "string",
                                                                            "description": "string parameter"
                                                                      },
                                                                      "description": "The values to match against the property."
                                                                },
                                                                "value": {
                                                                      "type": "string",
                                                                      "description": "The value to match against the property."
                                                                },
                                                                "operator": {
                                                                      "type": "string",
                                                                      "description": "null",
                                                                      "enum": [
                                                                            "EQ",
                                                                            "NEQ",
                                                                            "LT",
                                                                            "LTE",
                                                                            "GT",
                                                                            "GTE",
                                                                            "BETWEEN",
                                                                            "IN",
                                                                            "NOT_IN",
                                                                            "HAS_PROPERTY",
                                                                            "NOT_HAS_PROPERTY",
                                                                            "CONTAINS_TOKEN",
                                                                            "NOT_CONTAINS_TOKEN"
                                                                      ],
                                                                      "required": true
                                                                }
                                                          },
                                                          "required": [
                                                                "operator",
                                                                "propertyName"
                                                          ],
                                                          "description": "Defines a single condition for searching CRM objects, specifying the property to filter on, the operator to use (such as equals, greater than, or contains), and the value(s) to compare against. "
                                                    },
                                                    "description": "Array of items",
                                                    "required": true
                                              }
                                        },
                                        "required": [
                                              "filters"
                                        ],
                                        "description": "Object with properties"
                                  },
                                  "description": "Up to 6 groups of filters defining additional query criteria."
                            }
                      },
                      "required": [],
                      "description": "Describes a search request"
                }
          },
          "required": [
                "body"
          ]
    }
  },
  {
    method: 'GET',
    endpointTemplate: '/crm/v3/object-library/enablement',
    description: 'Read All',
    inputSchema: {
          "type": "object",
          "properties": {},
          "required": []
    }
  },
  {
    method: 'GET',
    endpointTemplate: '/crm/v3/object-library/enablement/{objectTypeId}',
    description: 'Read',
    inputSchema: {
          "type": "object",
          "properties": {
                "objectTypeId": {
                      "type": "string",
                      "description": "Path parameter objectTypeId"
                }
          },
          "required": [
                "objectTypeId"
          ]
    }
  }
];

// Build final tools array with metadata
interface HubSpotTool {
  name: string;
  description: string;
  inputSchema: any;
  meta: {
    method: string;
    endpointTemplate: string;
  };
}

const hubspotTools: HubSpotTool[] = toolsRaw.map((tool) => ({
  name: generateToolName(tool.method, tool.endpointTemplate),
  description: tool.description,
  inputSchema: tool.inputSchema,
  meta: {
    method: tool.method,
    endpointTemplate: tool.endpointTemplate
  }
}));

// Generate deterministic tool names from method and endpoint template
function generateToolName(method: string, endpointTemplate: string): string {
  // Remove API base URL if present
  const cleanEndpoint = endpointTemplate.replace(HUBSPOT_API_BASE_URL, '');
 
  // For long names, use abbreviated format
  const parts = cleanEndpoint.split('/').filter(p => p && p !== 'crm');
  const version = parts.find(p => p.match(/v\d+/)) || 'v3';
  const pathSegments = parts.filter(p => !p.match(/v\d+/) && !p.startsWith('{'));
 
  // Create a mapping for common long patterns
  const shortMappings: Record<string, string> = {
    'associations': 'assoc',
    'definitions': 'def', 
    'configurations': 'config',
    'batch': 'b',
    'objects': 'obj',
    'properties': 'props',
    'schemas': 'schema',
    'enablement': 'enable',
    'library': 'lib',
    'default': 'def'
  };
 
  // Shorten segments
  const shortSegments = pathSegments.map(segment => {
    // Apply mappings
    if (shortMappings[segment]) {
      return shortMappings[segment];
    }
    
    // Truncate long segments  
    if (segment.length > 8) {
      return segment.substring(0, 6);
    }
    
    return segment;
  }).slice(0, 4); // Limit to 4 segments max
 
  // Build short name
  let shortName = `${method.toLowerCase()}_${version}_${shortSegments.join('_')}`;
 
  // Add uniqueness suffix if needed
  if (shortName.length > 60) {
    const hash = Math.abs(cleanEndpoint.split('').reduce((a, b) => {
      a = ((a << 5) - a) + b.charCodeAt(0);
      return a & a;
    }, 0));
    shortName = `${method.toLowerCase()}_${version}_${shortSegments[0] || 'api'}_${hash.toString(36)}`;
  }
 
  // Final length check
  if (shortName.length > 63) {
    shortName = shortName.substring(0, 60) + '_' + Math.random().toString(36).substring(2, 5);
  }
 
  return shortName;
}

// Function to substitute path parameters in endpoint template
function substituteEndpoint(
  template: string,
  params: Record<string, any>
): string {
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

// Create MCP server
const server = new Server(
  {
    name: 'hubspot-mcp-extended',
    version: '1.0.0'
  },
  {
    capabilities: {
      tools: {}
    }
  }
);

// List tools handler
server.setRequestHandler(ListToolsRequestSchema, async () => {
  return {
    tools: hubspotTools.map((tool) => ({
      name: tool.name,
      description: tool.description,
      inputSchema: tool.inputSchema
    }))
  };
});

// Call tool handler
server.setRequestHandler(CallToolRequestSchema, async (request) => {
  const { name, arguments: args } = request.params;

  // Find tool by name
  const tool = hubspotTools.find((t) => t.name === name);
  if (!tool) {
    throw new Error(`Unknown tool: ${name}`);
  }

  if (!ACCESS_TOKEN) {
    throw new Error('HUBSPOT_ACCESS_TOKEN is required for API calls');
  }

  try {
    // Use metadata to build the request
    const { method, endpointTemplate } = tool.meta;
    const endpoint = substituteEndpoint(
      endpointTemplate,
      args as Record<string, any>
    );
    const fullUrl = `${HUBSPOT_API_BASE_URL}${endpoint}`;

    // Prepare request config
    const config: any = {
      method: method.toLowerCase(),
      url: fullUrl,
      headers: {
        Authorization: `Bearer ${ACCESS_TOKEN}`,
        'Content-Type': 'application/json'
      }
    };

    // Add body for POST/PATCH/PUT requests
    if (['POST', 'PATCH', 'PUT'].includes(method) && (args as any).body) {
      config.data = (args as any).body;
    }

    // Add query parameters (except path params and body)
    const queryParams: Record<string, any> = {};
    Object.keys(args as Record<string, any>).forEach((key) => {
      // Skip path parameters that were already substituted and body
      if (!endpointTemplate.includes(`{${key}}`) && key !== 'body') {
        queryParams[key] = (args as Record<string, any>)[key];
      }
    });
    if (Object.keys(queryParams).length > 0) {
      config.params = queryParams;
    }

    // Make the API request
    const response = await axios(config);
    return {
      content: [
        {
          type: 'text',
          text: JSON.stringify(response.data, null, 2)
        }
      ]
    };
  } catch (error: any) {
    const errorMessage =
      error.response?.data?.message || error.message || 'Unknown error';
    const errorDetails = error.response?.data || {};
    return {
      content: [
        {
          type: 'text',
          text: JSON.stringify(
            {
              error: errorMessage,
              details: errorDetails,
              status: error.response?.status
            },
            null,
            2
          )
        }
      ],
      isError: true
    };
  }
});

// Start the server
async function main() {
  const transport = new StdioServerTransport();
  await server.connect(transport);
  console.error('HubSpot MCP Server running on stdio');
}

if (require.main === module) {
  main().catch((error) => {
    console.error('Failed to start server:', error);
    process.exit(1);
  });
}

// Export for validation script
export { toolsRaw, hubspotTools };
