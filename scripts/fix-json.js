const fs = require('fs');
const path = require('path');

const filePath = path.join(__dirname, 'corrections.json');

try {
  // Leer el archivo con el posible error
  let fileContent = fs.readFileSync(filePath, 'utf8');

  // Eliminar comas al final de la última propiedad antes del '}'
  fileContent = fileContent.replace(/,\s*(\n\s*})/g, '$1');

  // Intentar parsear para validar
  JSON.parse(fileContent);

  // Si no hay error, sobreescribir el archivo
  fs.writeFileSync(filePath, fileContent, 'utf8');
  console.log('✅ Archivo corrections.json corregido y validado.');
} catch (error) {
  console.error('❌ Error al corregir el JSON:', error.message);
}
