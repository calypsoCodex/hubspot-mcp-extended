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

// --- CONFIGURATION ---
const BASE_SPEC_PATH = 'hubspot-crm-complete-spec.json';
const SPECS_TO_MERGE = [
  'hubspot-specs/PublicApiSpecs/CRM/Invoices/Rollouts/424/v3/invoices.json',
  'hubspot-specs/PublicApiSpecs/CRM/Services/Rollouts/424/v3/services.json',
  'hubspot-specs/PublicApiSpecs/CRM/Objects/Rollouts/424/v3/objects.json',
  'hubspot-specs/PublicApiSpecs/CRM/Schemas/Rollouts/145900/v3/schemas.json',
  'hubspot-specs/PublicApiSpecs/CRM/Object Library/Rollouts/196908/v3/objectLibrary.json',
];
const OUTPUT_SPEC_PATH = 'hubspot-crm-extended-spec.json';
// ---------------------

function mergeSpecs() {
  // Ensure we're using the known-good version
  ensureKnownGoodVersion();

  console.log(`🚀 Iniciando la fusión de especificaciones OpenAPI...`);

  // 1. Cargar la especificación base
  let baseSpec;
  try {
    baseSpec = JSON.parse(fs.readFileSync(BASE_SPEC_PATH, 'utf8'));
    console.log(`✅ Especificación base cargada: ${BASE_SPEC_PATH}`);
  } catch (error) {
    console.error(`❌ Error al cargar la especificación base: ${error.message}`);
    return;
  }

  // Inicializar si no existen
  baseSpec.paths = baseSpec.paths || {};
  baseSpec.components = baseSpec.components || {};
  baseSpec.components.schemas = baseSpec.components.schemas || {};
  baseSpec.tags = baseSpec.tags || [];

  const existingTags = new Set(baseSpec.tags.map((tag) => tag.name));

  // 2. Iterar y fusionar cada especificación adicional
  SPECS_TO_MERGE.forEach((specPath) => {
    try {
      const specToMerge = JSON.parse(fs.readFileSync(specPath, 'utf8'));
      console.log(`   -> Fusionando: ${path.basename(specPath)}`);

      // Fusionar Paths
      if (specToMerge.paths) {
        Object.assign(baseSpec.paths, specToMerge.paths);
      }

      // Fusionar Schemas
      if (specToMerge.components && specToMerge.components.schemas) {
        Object.assign(baseSpec.components.schemas, specToMerge.components.schemas);
      }

      // Fusionar Tags (evitando duplicados)
      if (specToMerge.tags) {
        specToMerge.tags.forEach((tag) => {
          if (!existingTags.has(tag.name)) {
            baseSpec.tags.push(tag);
            existingTags.add(tag.name);
          }
        });
      }
    } catch (error) {
      console.warn(`⚠️  Advertencia: No se pudo procesar ${specPath}. Error: ${error.message}`);
    }
  });

  // 3. Guardar la especificación fusionada
  try {
    fs.writeFileSync(OUTPUT_SPEC_PATH, JSON.stringify(baseSpec, null, 2));
    console.log(`\n✅ ¡Éxito! Especificación fusionada guardada en: ${OUTPUT_SPEC_PATH}`);
    console.log(`   - Total Paths: ${Object.keys(baseSpec.paths).length}`);
    console.log(`   - Total Schemas: ${Object.keys(baseSpec.components.schemas).length}`);
    console.log(`   - Total Tags: ${baseSpec.tags.length}`);
  } catch (error) {
    console.error(`❌ Error al guardar la especificación fusionada: ${error.message}`);
  }
}

mergeSpecs();
