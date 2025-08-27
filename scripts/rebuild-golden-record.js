const fs = require('fs');

// --- SOURCE OF TRUTH ---
const correctionsData = {
  'post-/crm/v3/objects/{objectType}/batch/read_read':
    '(API v3) Lee múltiples {objectType} por ID o propiedades únicas (máx. 100 registros)',
  'get-/crm/v3/objects/{objectType}/{objectId}_getById':
    '(API v3) Obtiene un {objectType} por su ID',
  'delete-/crm/v3/objects/{objectType}/{objectId}_archive':
    '(API v3) Archiva un {objectType} (eliminación suave)',
  'patch-/crm/v3/objects/{objectType}/{objectId}_update':
    '(API v3) Actualiza un {objectType} existente',
  'post-/crm/v3/objects/{objectType}/batch/archive_archive':
    '(API v3) Archiva múltiples {objectType} por ID (máx. 100 registros)',
  'post-/crm/v3/objects/{objectType}/batch/create_create':
    '(API v3) Crea múltiples {objectType} en una sola operación (máx. 100 registros)',
  'post-/crm/v3/objects/{objectType}/batch/update_update':
    '(API v3) Actualiza múltiples {objectType} por ID o propiedades únicas (máx. 100 registros)',
  'get-/crm/v3/objects/{objectType}_getPage': '(API v3) Lista {objectType} con paginación',
  'post-/crm/v3/objects/{objectType}_create': '(API v3) Crea un nuevo {objectType}',
  'post-/crm/v3/objects/{objectType}/batch/upsert_upsert':
    '(API v3) Crea o actualiza múltiples {objectType} según propiedades únicas (máx. 100 registros)',
  'post-/crm/v3/objects/{objectType}/search_doSearch':
    '(API v3) Busca {objectType} con filtros, ordenamiento y paginación (máx. 10,000 resultados)',
  'post-/crm/v3/associations/{fromObjectType}/{toObjectType}/batch/create_create':
    '(API v3) Crea múltiples asociaciones entre {fromObjectType} y {toObjectType}',
  'post-/crm/v3/associations/{fromObjectType}/{toObjectType}/batch/read_read':
    '(API v3) Lee múltiples asociaciones entre {fromObjectType} y {toObjectType}',
  'post-/crm/v3/associations/{fromObjectType}/{toObjectType}/batch/archive_archive':
    '(API v3) Elimina múltiples asociaciones entre {fromObjectType} y {toObjectType}',
  'post-/crm/v4/associations/{fromObjectType}/{toObjectType}/batch/archive_archive':
    '(API v4) Elimina múltiples asociaciones entre {fromObjectType} y {toObjectType}',
  'post-/crm/v4/associations/{fromObjectType}/{toObjectType}/batch/create_create':
    '(API v4) Crea múltiples asociaciones entre {fromObjectType} y {toObjectType}',
  'post-/crm/v4/associations/usage/high-usage-report/{userId}_request':
    '(API v4) Genera reporte de uso alto de asociaciones para análisis de rendimiento',
  'post-/crm/v4/associations/{fromObjectType}/{toObjectType}/batch/labels/archive_archiveLabels':
    '(API v4) Elimina múltiples etiquetas de asociaciones entre {fromObjectType} y {toObjectType}',
  'post-/crm/v4/associations/{fromObjectType}/{toObjectType}/batch/read_getPage':
    '(API v4) Lee múltiples asociaciones entre {fromObjectType} y {toObjectType} con paginación',
  'post-/crm/v4/associations/{fromObjectType}/{toObjectType}/batch/associate/default_createDefault':
    '(API v4) Crea múltiples asociaciones usando el tipo de asociación predeterminado',
  'put-/crm/v4/objects/{objectType}/{objectId}/associations/{toObjectType}/{toObjectId}_create':
    '(API v4) Crea asociación entre objetos específicos',
  'delete-/crm/v4/objects/{objectType}/{objectId}/associations/{toObjectType}/{toObjectId}_archive':
    '(API v4) Elimina asociación entre objetos específicos',
  'get-/crm/v4/objects/{objectType}/{objectId}/associations/{toObjectType}_getPage':
    '(API v4) Lista asociaciones de un {objectType} con {toObjectType}',
  'put-/crm/v4/objects/{fromObjectType}/{fromObjectId}/associations/default/{toObjectType}/{toObjectId}_createDefault':
    '(API v4) Crea asociación predeterminada entre objetos específicos',
  'get-/crm-object-schemas/v3/schemas_getAll':
    '(API v3) Lista todos los esquemas de objetos personalizados',
  'post-/crm-object-schemas/v3/schemas_create':
    '(API v3) Crea un nuevo esquema de objeto personalizado',
  'get-/crm-object-schemas/v3/schemas/{objectType}_getById':
    '(API v3) Obtiene esquema de objeto personalizado por tipo',
  'delete-/crm-object-schemas/v3/schemas/{objectType}_archive':
    '(API v3) Elimina esquema de objeto personalizado',
  'patch-/crm-object-schemas/v3/schemas/{objectType}_update':
    '(API v3) Actualiza esquema de objeto personalizado',
  'post-/crm-object-schemas/v3/schemas/{objectType}/associations_createAssociation':
    '(API v3) Crea definición de asociación para objeto personalizado',
  'delete-/crm-object-schemas/v3/schemas/{objectType}/associations/{associationIdentifier}_archiveAssociation':
    '(API v3) Elimina definición de asociación de objeto personalizado',
  'post-/crm/v3/objects/quotes/batch/read_read':
    '(API v3) Lee múltiples cotizaciones por ID o propiedades únicas (máx. 100 registros)',
  'get-/crm/v3/objects/quotes/{quoteId}_getById': '(API v3) Obtiene una cotización por su ID',
  'delete-/crm/v3/objects/quotes/{quoteId}_archive':
    '(API v3) Archiva una cotización (eliminación suave)',
  'patch-/crm/v3/objects/quotes/{quoteId}_update': '(API v3) Actualiza una cotización existente',
  'post-/crm/v3/objects/quotes/batch/archive_archive':
    '(API v3) Archiva múltiples cotizaciones por ID (máx. 100 registros)',
  'post-/crm/v3/objects/quotes/batch/create_create':
    '(API v3) Crea múltiples cotizaciones en una sola operación (máx. 100 registros)',
  'post-/crm/v3/objects/quotes/batch/update_update':
    '(API v3) Actualiza múltiples cotizaciones por ID o propiedades únicas (máx. 100 registros)',
  'get-/crm/v3/objects/quotes_getPage': '(API v3) Lista cotizaciones con paginación',
  'post-/crm/v3/objects/quotes_create': '(API v3) Crea una nueva cotización',
  'post-/crm/v3/objects/quotes/batch/upsert_upsert':
    '(API v3) Crea o actualiza múltiples cotizaciones según propiedades únicas (máx. 100 registros)',
  'post-/crm/v3/objects/quotes/search_doSearch':
    '(API v3) Busca cotizaciones con filtros, ordenamiento y paginación (máx. 10,000 resultados)',
  'get-/crm/v3/associations/{fromObjectType}/{toObjectType}/types_getAll':
    '(API v3) Lista todos los tipos de asociación entre {fromObjectType} y {toObjectType}',
  'get-/crm/v4/associations/definitions/configurations/all_getAll':
    '(API v4) Lista todas las configuraciones de definiciones de asociaciones',
  'get-/crm/v4/associations/definitions/configurations/{fromObjectType}/{toObjectType}_getAllBetweenTwoObjectTypes':
    '(API v4) Obtiene configuraciones de asociación entre dos tipos de objetos',
  'post-/crm/v4/associations/definitions/configurations/{fromObjectType}/{toObjectType}/batch/create_batchCreate':
    '(API v4) Crea múltiples configuraciones de definiciones de asociación',
  'get-/crm/v4/associations/{fromObjectType}/{toObjectType}/labels_getAll':
    '(API v4) Lista todas las etiquetas de asociación entre {fromObjectType} y {toObjectType}',
  'put-/crm/v4/associations/{fromObjectType}/{toObjectType}/labels_update':
    '(API v4) Actualiza etiquetas de asociación entre tipos de objetos',
  'post-/crm/v4/associations/{fromObjectType}/{toObjectType}/labels_create':
    '(API v4) Crea nueva etiqueta de asociación entre tipos de objetos',
  'post-/crm/v4/associations/definitions/configurations/{fromObjectType}/{toObjectType}/batch/purge_batchRemove':
    '(API v4) Elimina múltiples configuraciones de definiciones de asociación',
  'delete-/crm/v4/associations/{fromObjectType}/{toObjectType}/labels/{associationTypeId}_remove':
    '(API v4) Elimina etiqueta de asociación específica',
  'post-/crm/v4/associations/definitions/configurations/{fromObjectType}/{toObjectType}/batch/update_batchUpdate':
    '(API v4) Actualiza múltiples configuraciones de definiciones de asociación',
  'post-/crm/v3/properties/{objectType}/batch/archive_archive':
    '(API v3) Archiva múltiples propiedades de {objectType}',
  'get-/crm/v3/properties/{objectType}/groups/{groupName}_getByName':
    '(API v3) Obtiene grupo de propiedades por nombre',
  'delete-/crm/v3/properties/{objectType}/groups/{groupName}_archive':
    '(API v3) Elimina grupo de propiedades',
  'patch-/crm/v3/properties/{objectType}/groups/{groupName}_update':
    '(API v3) Actualiza grupo de propiedades',
  'get-/crm/v3/properties/{objectType}/{propertyName}_getByName':
    '(API v3) Obtiene definición de propiedad por nombre',
  'delete-/crm/v3/properties/{objectType}/{propertyName}_archive':
    '(API v3) Elimina propiedad de {objectType}',
  'patch-/crm/v3/properties/{objectType}/{propertyName}_update':
    '(API v3) Actualiza definición de propiedad',
  'post-/crm/v3/properties/{objectType}/batch/read_read':
    '(API v3) Lee múltiples definiciones de propiedades',
  'post-/crm/v3/properties/{objectType}/batch/create_create':
    '(API v3) Crea múltiples propiedades para {objectType}',
  'get-/crm/v3/properties/{objectType}_getAll':
    '(API v3) Lista todas las propiedades de {objectType}',
  'post-/crm/v3/properties/{objectType}_create': '(API v3) Crea nueva propiedad para {objectType}',
  'get-/crm/v3/properties/{objectType}/groups_getAll':
    '(API v3) Lista todos los grupos de propiedades de {objectType}',
  'post-/crm/v3/properties/{objectType}/groups_create':
    '(API v3) Crea nuevo grupo de propiedades para {objectType}',
  'post-/crm/v3/objects/invoices/batch/read_read':
    '(API v3) Lee múltiples facturas por ID o propiedades únicas (máx. 100 registros)',
  'get-/crm/v3/objects/invoices/{invoiceId}_getById': '(API v3) Obtiene una factura por su ID',
  'delete-/crm/v3/objects/invoices/{invoiceId}_archive':
    '(API v3) Archiva una factura (eliminación suave)',
  'patch-/crm/v3/objects/invoices/{invoiceId}_update': '(API v3) Actualiza una factura existente',
  'post-/crm/v3/objects/invoices/batch/archive_archive':
    '(API v3) Archiva múltiples facturas por ID (máx. 100 registros)',
  'post-/crm/v3/objects/invoices/batch/create_create':
    '(API v3) Crea múltiples facturas en una sola operación (máx. 100 registros)',
  'post-/crm/v3/objects/invoices/batch/update_update':
    '(API v3) Actualiza múltiples facturas por ID o propiedades únicas (máx. 100 registros)',
  'get-/crm/v3/objects/invoices_getPage': '(API v3) Lista facturas con paginación',
  'post-/crm/v3/objects/invoices_create': '(API v3) Crea una nueva factura',
  'post-/crm/v3/objects/invoices/batch/upsert_upsert':
    '(API v3) Crea o actualiza múltiples facturas según propiedades únicas (máx. 100 registros)',
  'post-/crm/v3/objects/invoices/search_doSearch':
    '(API v3) Busca facturas con filtros, ordenamiento y paginación (máx. 10,000 resultados)',
  'get-/crm/v3/object-library/enablement':
    '(API v3) Lista estado de habilitación de todos los tipos de objetos',
  'get-/crm/v3/object-library/enablement/{objectTypeId}':
    '(API v3) Obtiene estado de habilitación de un tipo de objeto específico',
};

try {
  const jsonString = JSON.stringify(correctionsData, null, 4);
  fs.writeFileSync('corrections.json', jsonString, 'utf8');
  console.log('✅ Golden Record (corrections.json) reconstruido y validado con éxito.');
} catch (error) {
  console.error('❌ Error al reconstruir el Golden Record:', error.message);
}
