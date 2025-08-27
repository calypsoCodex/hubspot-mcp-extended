#!/usr/bin/env node

const fs = require('fs');
const path = require('path');

console.log('🔧 Fixing long tool names in MCP...');

const filePath = process.argv[2];
if (!filePath) {
  console.error('Error: Please provide the path to the index.ts file.');
  process.exit(1);
}
let content = fs.readFileSync(filePath, 'utf8');

// Mapeo de nombres largos a nombres cortos
const nameReplacements = [
  // Associations v4 batch operations
  [
    'post-_crm_v4_associations__fromObjectType___toObjectType__batch_archive_archive',
    'v4_assoc_batch_archive',
  ],
  [
    'post-_crm_v4_associations__fromObjectType___toObjectType__batch_create_create',
    'v4_assoc_batch_create',
  ],
  [
    'post-_crm_v4_associations__fromObjectType___toObjectType__batch_labels_archive_archiveLabels',
    'v4_assoc_batch_labels_archive',
  ],
  [
    'post-_crm_v4_associations__fromObjectType___toObjectType__batch_read_getPage',
    'v4_assoc_batch_read',
  ],
  [
    'post-_crm_v4_associations__fromObjectType___toObjectType__batch_associate_default_createDefault',
    'v4_assoc_batch_create_default',
  ],
  ['post-_crm_v4_associations_usage_high-usage-report__userId__request', 'v4_assoc_usage_report'],

  // Associations v4 individual operations
  [
    'put-_crm_v4_objects__objectType___objectId__associations__toObjectType___toObjectId__create',
    'v4_create_association',
  ],
  [
    'delete-_crm_v4_objects__objectType___objectId__associations__toObjectType___toObjectId__archive',
    'v4_delete_association',
  ],
  [
    'get-_crm_v4_objects__objectType___objectId__associations__toObjectType__getPage',
    'v4_get_associations',
  ],
  [
    'put-_crm_v4_objects__fromObjectType___fromObjectId__associations_default__toObjectType___toObjectId__createDefault',
    'v4_create_default_association',
  ],

  // Associations v3 batch operations
  [
    'post-_crm_v3_associations__fromObjectType___toObjectType__batch_create_create',
    'v3_assoc_batch_create',
  ],
  [
    'post-_crm_v3_associations__fromObjectType___toObjectType__batch_read_read',
    'v3_assoc_batch_read',
  ],
  [
    'post-_crm_v3_associations__fromObjectType___toObjectType__batch_archive_archive',
    'v3_assoc_batch_archive',
  ],

  // Associations definitions/configurations
  [
    'post-_crm_v4_associations_definitions_configurations__fromObjectType___toObjectType__batch_create_batchCreate',
    'v4_assoc_def_batch_create',
  ],
  [
    'post-_crm_v4_associations_definitions_configurations__fromObjectType___toObjectType__batch_purge_batchRemove',
    'v4_assoc_def_batch_purge',
  ],
  [
    'post-_crm_v4_associations_definitions_configurations__fromObjectType___toObjectType__batch_read_getPage',
    'v4_assoc_def_batch_read',
  ],
  [
    'post-_crm_v4_associations_definitions_configurations__fromObjectType___toObjectType__batch_update_batchUpdate',
    'v4_assoc_def_batch_update',
  ],
  [
    'put-_crm_v4_associations_definitions_configurations__fromObjectType___toObjectType___associationTypeId__create',
    'v4_assoc_def_create',
  ],
  [
    'delete-_crm_v4_associations_definitions_configurations__fromObjectType___toObjectType___associationTypeId__archive',
    'v4_assoc_def_delete',
  ],
  [
    'get-_crm_v4_associations_definitions_configurations__fromObjectType___toObjectType___associationTypeId__getById',
    'v4_assoc_def_get',
  ],
  [
    'patch-_crm_v4_associations_definitions_configurations__fromObjectType___toObjectType___associationTypeId__update',
    'v4_assoc_def_update',
  ],
  [
    'get-_crm_v4_associations_definitions_configurations__fromObjectType___toObjectType__getPage',
    'v4_assoc_def_list',
  ],

  // Schema operations
  [
    'get-_crm_v3_associations_types__fromObjectType___toObjectType__getAssociationTypes',
    'v3_assoc_types',
  ],
  [
    'get-_crm_v4_associations_definitions__fromObjectType___toObjectType__getAssociationTypes',
    'v4_assoc_types',
  ],

  // Schema and property definitions that were missed
  [
    'post-_crm-object-schemas_v3_schemas__objectType__associations_createAssociation',
    'v3_schema_assoc_create',
  ],
  [
    'delete-_crm-object-schemas_v3_schemas__objectType__associations__associationIdentifier__archiveAssociation',
    'v3_schema_assoc_delete',
  ],
  [
    'get-_crm_v3_associations__fromObjectType___toObjectType__types_getAll',
    'v3_assoc_types_get_all',
  ],
  [
    'get-_crm_v4_associations_definitions_configurations__fromObjectType___toObjectType__getAllBetweenTwoObjectTypes',
    'v4_assoc_def_config_get_all',
  ],
  [
    'get-_crm_v4_associations__fromObjectType___toObjectType__labels_getAll',
    'v4_assoc_labels_get_all',
  ],
  [
    'put-_crm_v4_associations__fromObjectType___toObjectType__labels_update',
    'v4_assoc_labels_update',
  ],
  [
    'post-_crm_v4_associations__fromObjectType___toObjectType__labels_create',
    'v4_assoc_labels_create',
  ],
  [
    'delete-_crm_v4_associations__fromObjectType___toObjectType__labels__associationTypeId__remove',
    'v4_assoc_labels_delete',
  ],
  [
    'delete-_crm_v3_properties__objectType__groups__groupName__archive',
    'v3_properties_groups_archive',
  ],
];

let replacedCount = 0;

nameReplacements.forEach(([longName, shortName]) => {
  // Replace both the tool key and the name property
  const keyPattern = new RegExp(
    `\\["${longName.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')}", \\{`,
    'g'
  );
  const namePattern = new RegExp(`name: "${longName.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')}"`, 'g');

  const beforeKey = content.match(keyPattern)?.length || 0;
  const beforeName = content.match(namePattern)?.length || 0;

  content = content.replace(keyPattern, `["${shortName}", {`);
  content = content.replace(namePattern, `name: "${shortName}"`);

  const afterKey =
    content.match(new RegExp(`\\["${shortName.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')}", \\{`, 'g'))
      ?.length || 0;
  const afterName =
    content.match(new RegExp(`name: "${shortName.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')}"`, 'g'))
      ?.length || 0;

  if (beforeKey > 0 || beforeName > 0) {
    console.log(`✅ ${longName} → ${shortName} (${beforeKey + beforeName} replacements)`);
    replacedCount += beforeKey + beforeName;
  }
});

// Write back the modified content
fs.writeFileSync(filePath, content);

console.log(`\n🎯 Total de nombres corregidos: ${replacedCount}`);
console.log('✅ Nombres de herramientas MCP optimizados para Claude Desktop');
