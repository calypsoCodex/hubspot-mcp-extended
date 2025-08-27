const fs = require('fs');

// --- CONFIGURATION ---
const INPUT_SPEC_PATH = 'hubspot-crm-extended-spec.json';
const CORRECTIONS_PATH = 'corrections.json';
const OUTPUT_SPEC_PATH = 'hubspot-crm-extended-refined-final-spec.json';
// ---------------------

function refineSpec() {
  console.log(`🚀 Iniciando refinamiento final desde: ${INPUT_SPEC_PATH}`);
  console.log(`   Usando el Golden Record: ${CORRECTIONS_PATH}`);

  let spec, corrections;
  try {
    spec = JSON.parse(fs.readFileSync(INPUT_SPEC_PATH, 'utf8'));
    corrections = JSON.parse(fs.readFileSync(CORRECTIONS_PATH, 'utf8'));
  } catch (error) {
    console.error(`❌ Error al cargar archivos de entrada: ${error.message}`);
    return;
  }

  let changesCount = { descriptions: 0, operationIds: 0, notFound: 0 };
  const allOperationIds = new Set();

  // Recolectar todos los operationId del spec
  for (const path in spec.paths) {
    for (const method in spec.paths[path]) {
      if (spec.paths[path][method].operationId) {
        allOperationIds.add(spec.paths[path][method].operationId);
      }
    }
  }

  // Aplicar correcciones desde el mapa
  for (const path in spec.paths) {
    for (const method in spec.paths[path]) {
      const endpoint = spec.paths[path][method];
      if (!endpoint.operationId) continue;

      const originalOpId = endpoint.operationId;
      let correctedSummary = corrections[originalOpId];

      if (correctedSummary) {
        // Reemplazar placeholders como {objectType}
        const placeholders = path.match(/{(\w+)}/g);
        if (placeholders) {
          placeholders.forEach((p) => {
            const key = p.slice(1, -1);
            // Esta es una forma segura de reemplazar para evitar conflictos con regex
            const regex = new RegExp(`{${key}}`, 'g');
            correctedSummary = correctedSummary.replace(regex, `{${key}}`);
          });
        }

        if (endpoint.summary !== correctedSummary) {
          endpoint.summary = correctedSummary;
          changesCount.descriptions++;
        }
      } else {
        console.warn(
          `⚠️  Advertencia: No se encontró corrección para Operation ID: ${originalOpId}`
        );
        changesCount.notFound++;
      }

      // Corregir sufijos duplicados
      const opIdParts = originalOpId.split('_');
      if (
        opIdParts.length > 1 &&
        opIdParts[opIdParts.length - 1] === opIdParts[opIdParts.length - 2]
      ) {
        opIdParts.pop();
        const newOpId = opIdParts.join('_');
        endpoint.operationId = newOpId;
        changesCount.operationIds++;
      }
    }
  }

  try {
    fs.writeFileSync(OUTPUT_SPEC_PATH, JSON.stringify(spec, null, 2));
    console.log(`\n✅ ¡Éxito! Especificación final guardada en: ${OUTPUT_SPEC_PATH}`);
    console.log(`   - Descripciones corregidas: ${changesCount.descriptions}`);
    console.log(`   - Operation IDs corregidos: ${changesCount.operationIds}`);
    if (changesCount.notFound > 0) {
      console.log(`   - Herramientas sin corrección directa: ${changesCount.notFound}`);
    }
  } catch (error) {
    console.error(`❌ Error al guardar la especificación final: ${error.message}`);
  }
}

refineSpec();
