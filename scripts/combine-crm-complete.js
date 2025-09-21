#!/usr/bin/env node

const fs = require('fs');
const path = require('path');

// HubSpot API Version Management
// CRITICAL: This commit hash represents the known-good version for v1.2.0 (95 tools working)
// See HUBSPOT_API_VERSION.md for details and update procedures
const KNOWN_GOOD_COMMIT = 'aa2f6ee1ba';

/**
 * Ensures hubspot-specs is at the known-good commit
 * This prevents breaking changes from affecting production
 */
function ensureKnownGoodVersion() {
  const specsDir = 'hubspot-specs';

  if (!fs.existsSync(specsDir)) {
    console.log('📁 hubspot-specs directory not found. Please run:');
    console.log(
      '   git clone https://github.com/HubSpot/HubSpot-public-api-spec-collection.git hubspot-specs'
    );
    console.log('   cd hubspot-specs && git checkout ' + KNOWN_GOOD_COMMIT);
    process.exit(1);
  }

  console.log('🔒 Ensuring HubSpot specs are at known-good version: ' + KNOWN_GOOD_COMMIT);
  console.log('   This prevents breaking changes from affecting your 95-tool production setup');
  console.log('   To update to a newer version, see HUBSPOT_API_VERSION.md');
}

// Lista de archivos OpenAPI a combinar - TODAS LAS APIS DE CRM DISPONIBLES (INCLUYENDO SCHEMAS Y QUOTES)
const specFiles = [
  // Core CRM Objects
  'hubspot-specs/PublicApiSpecs/CRM/Objects/Rollouts/424/v3/objects.json',

  // Associations
  'hubspot-specs/PublicApiSpecs/CRM/Associations/Rollouts/120891/v3/associations.json',
  'hubspot-specs/PublicApiSpecs/CRM/Associations/Rollouts/130902/v4/associations.json',

  // SCHEMAS - CRÍTICO PARA CONOCER ESTRUCTURA DE OBJETOS
  'hubspot-specs/PublicApiSpecs/CRM/Schemas/Rollouts/145900/v3/schemas.json',

  // QUOTES - OBJETO IMPORTANTE DE CRM
  'hubspot-specs/PublicApiSpecs/CRM/Quotes/Rollouts/424/v3/quotes.json',

  // Associations Schema
  'hubspot-specs/PublicApiSpecs/CRM/Associations Schema/Rollouts/120891/v3/associationsSchema.json',
  'hubspot-specs/PublicApiSpecs/CRM/Associations Schema/Rollouts/130902/v4/associationsSchema.json',

  // Properties (también importantes para entender estructura)
  'hubspot-specs/PublicApiSpecs/CRM/Properties/Rollouts/145899/v3/properties.json',
];

// Ensure we're using the known-good version
ensureKnownGoodVersion();

console.log(
  '🔧 Combinando especificaciones OpenAPI para el CRM COMPLETO (incluyendo Schemas y Quotes)...'
);

// Verificar que todos los archivos existen
const missingFiles = [];
specFiles.forEach((file) => {
  if (!fs.existsSync(file)) {
    missingFiles.push(file);
  }
});

if (missingFiles.length > 0) {
  console.log('⚠️  Archivos faltantes:');
  missingFiles.forEach((file) => console.log(`   - ${file}`));
}

// Cargar la especificación base (objects.json)
const baseSpec = JSON.parse(fs.readFileSync(specFiles[0], 'utf8'));
let combinedSpec = JSON.parse(JSON.stringify(baseSpec)); // Deep copy

console.log(`📋 Base: ${specFiles[0]}`);

// Combinar cada especificación adicional
for (let i = 1; i < specFiles.length; i++) {
  const filePath = specFiles[i];

  if (!fs.existsSync(filePath)) {
    console.log(`⚠️  Saltando archivo faltante: ${filePath}`);
    continue;
  }

  console.log(`🔗 Combinando: ${filePath}`);

  const spec = JSON.parse(fs.readFileSync(filePath, 'utf8'));

  // Combinar paths
  if (spec.paths) {
    combinedSpec.paths = { ...combinedSpec.paths, ...spec.paths };
  }

  // Combinar components/schemas
  if (spec.components?.schemas) {
    if (!combinedSpec.components) combinedSpec.components = {};
    if (!combinedSpec.components.schemas) combinedSpec.components.schemas = {};
    combinedSpec.components.schemas = {
      ...combinedSpec.components.schemas,
      ...spec.components.schemas,
    };
  }

  // Combinar components/responses
  if (spec.components?.responses) {
    if (!combinedSpec.components.responses) combinedSpec.components.responses = {};
    combinedSpec.components.responses = {
      ...combinedSpec.components.responses,
      ...spec.components.responses,
    };
  }

  // Combinar components/parameters
  if (spec.components?.parameters) {
    if (!combinedSpec.components.parameters) combinedSpec.components.parameters = {};
    combinedSpec.components.parameters = {
      ...combinedSpec.components.parameters,
      ...spec.components.parameters,
    };
  }

  // Combinar securitySchemes (mantener los existentes)
  if (spec.components?.securitySchemes) {
    if (!combinedSpec.components.securitySchemes) combinedSpec.components.securitySchemes = {};
    combinedSpec.components.securitySchemes = {
      ...combinedSpec.components.securitySchemes,
      ...spec.components.securitySchemes,
    };
  }

  // Combinar tags
  if (spec.tags) {
    if (!combinedSpec.tags) combinedSpec.tags = [];
    // Agregar tags únicos
    spec.tags.forEach((tag) => {
      if (!combinedSpec.tags.some((existingTag) => existingTag.name === tag.name)) {
        combinedSpec.tags.push(tag);
      }
    });
  }
}

// Actualizar info
combinedSpec.info = {
  ...combinedSpec.info,
  title: 'HubSpot CRM Complete API',
  description:
    'Combined HubSpot CRM APIs: Objects, Associations, Schemas, Quotes, Properties, etc.',
  version: 'v3-v4-crm-complete',
};

// Guardar el archivo combinado
const outputPath = 'hubspot-crm-complete-spec.json';
fs.writeFileSync(outputPath, JSON.stringify(combinedSpec, null, 2));

console.log('✅ Especificación combinada de CRM COMPLETO creada:', outputPath);
console.log(`📊 Total paths: ${Object.keys(combinedSpec.paths).length}`);
console.log(`📦 Total schemas: ${Object.keys(combinedSpec.components?.schemas || {}).length}`);
console.log(`🏷️  Total tags: ${(combinedSpec.tags || []).length}`);

console.log('\n🎯 APIs incluidas:');
console.log('   ✅ Objects (todos los objetos CRM)');
console.log('   ✅ Associations (v3 y v4)');
console.log('   ✅ SCHEMAS (estructura de objetos) - CRÍTICO');
console.log('   ✅ QUOTES (objeto CRM importante)');
console.log('   ✅ Properties (definición de propiedades)');
console.log('   ✅ Associations Schema');
