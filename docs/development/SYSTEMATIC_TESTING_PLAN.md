# Plan de Testing Sistemático - 95 HubSpot MCP Tools

## ✅ Estado Actual: LISTO PARA TESTING

- **95 tools** funcionalmente correctos
- **Nombres únicos** bajo 64 caracteres
- **Esquemas válidos** con requestBody parsing
- **Claude Desktop compatible**

## 🧪 Metodología de Testing Sistemático

### Fase 1: Verificación de Claude Desktop (5-10 min)

1. **Verificar configuración Claude Desktop**:

```bash
cat "/Users/jp/Library/Application Support/Claude/claude_desktop_config.json"
```

2. **Confirmar path correcto**:

```json
{
  "hubspot": {
    "command": "node",
    "args": ["/Users/jp/Workspace/hubspot-mcp-extended/build/index.js", "--stdio"]
  }
}
```

3. **Restart Claude Desktop** completamente

### Fase 2: Testing por Categorías (20-30 min)

#### 2.1 **Operaciones de Lectura (GET)** - ~40 tools

- **Contact operations**: Leer contactos individuales y en lote
- **Company operations**: Obtener información de empresas
- **Deal operations**: Consultar oportunidades de ventas
- **Property operations**: Listar propiedades disponibles

**Flujo de testing**:

```
"List all available contact properties in HubSpot"
→ "Get contact with ID [usar ID real] showing firstname and lastname properties"
→ "Read batch data for contact IDs [usar IDs reales] with email, firstname, lastname"
```

#### 2.2 **Operaciones de Búsqueda (POST search)** - ~15 tools

**Flujo realista**:

```
"Search for contacts with email containing '@gmail.com', show first 5 results"
→ "Search companies by industry 'Technology', show name and domain"
→ "Search deals with amount greater than 1000"
```

#### 2.3 **Operaciones de Creación (POST create)** - ~10 tools

**Flujo de testing**:

```
"Create a test contact with firstname 'Test', lastname 'Contact', email 'test@example.com'"
→ "Create a test company with name 'Test Company', industry 'Technology'"
```

#### 2.4 **Operaciones de Actualización (PATCH/PUT)** - ~15 tools

```
"Update contact ID [usar ID del test anterior] to change firstname to 'Updated'"
→ "Update company ID [usar ID] to add phone number '+34123456789'"
```

#### 2.5 **Operaciones de Asociaciones** - ~10 tools

```
"Get associations for contact ID [ID] to companies"
→ "Create association between contact [ID] and company [ID]"
```

#### 2.6 **Operaciones Avanzadas (Batch/Schema)** - ~5 tools

```
"Get CRM object schema for contacts"
→ "Batch create 2 test contacts with different properties"
```

### Fase 3: Verificación de Funcionalidad Mejorada

#### 3.1 **RequestBody Parsing** (Verificar Issue #32 resuelto)

- **Todas las operaciones POST/PUT/PATCH** deben funcionar sin errores "request body expected"
- **Descriptions** deben incluir ejemplos claros de body parameters
- **Schemas** deben ser específicos, no genéricos `{type: 'object'}`

#### 3.2 **Naming Compatibility**

- **Todos los nombres** aparecen correctamente en Claude Desktop
- **No duplicados** visibles en la lista de herramientas
- **Nombres descriptivos** pero concisos

### Fase 4: Testing de Edge Cases (10 min)

#### 4.1 **Manejo de Errores**

```
"Get contact with invalid ID '999999999'"
→ Debe devolver error descriptivo, no fallar silenciosamente
```

#### 4.2 **Parámetros Opcionales**

```
"Search contacts with advanced filtering using multiple criteria"
```

#### 4.3 **Operaciones en Lote Grande**

```
"Read batch data for 10+ contact IDs simultaneously"
```

## 📊 Criterios de Éxito

### ✅ Funcionalidad Básica

- [ ] **95 tools** visibles en Claude Desktop
- [ ] **Operaciones GET** funcionan con IDs reales
- [ ] **Operaciones POST** aceptan body parameters sin errores
- [ ] **Responses** contienen datos válidos de HubSpot

### ✅ Issue #32 Resolution Validation

- [ ] **POST search** operations work with complex filter criteria
- [ ] **POST batch** operations accept proper input arrays
- [ ] **POST create** operations accept properties objects
- [ ] **PUT/PATCH update** operations modify objects successfully
- [ ] **No "request body expected" errors** para ninguna operación

### ✅ Claude Desktop Integration

- [ ] **Tool names** aparecen correctamente (no cortados)
- [ ] **Descriptions** son útiles y contienen ejemplos
- [ ] **Error messages** son informativos
- [ ] **Response formatting** es legible

### ✅ Performance & Reliability

- [ ] **Response times** < 5 seconds para operaciones simples
- [ ] **Batch operations** manejan múltiples IDs sin timeout
- [ ] **Error handling** graceful para casos edge
- [ ] **Token authentication** funciona consistentemente

## 🔧 Troubleshooting Durante Testing

### Si herramientas no aparecen:

1. Verificar path en Claude Desktop config
2. Restart Claude Desktop completamente
3. Verificar build está actualizado: `npm run build`

### Si operaciones POST fallan:

1. Verificar description incluye "REQUIRES body parameter"
2. Comprobar ejemplos en description son válidos
3. Verificar schema no es genérico `{type: 'object'}`

### Si responses son extraños:

1. Verificar HUBSPOT_ACCESS_TOKEN está configurado
2. Probar herramienta directamente:

```bash
echo '{"jsonrpc": "2.0", "id": 1, "method": "tools/call", "params": {"name": "get_v3_crm_obj_1a2", "arguments": {"objectType": "contacts", "objectId": "ID_REAL"}}}' | node build/index.js --stdio
```

## 📈 Métricas de Éxito Final

| Categoria                  | Tools | Target Success Rate |
| -------------------------- | ----- | ------------------- |
| **GET operations**         | ~40   | 95%+                |
| **POST search/batch**      | ~20   | 90%+                |
| **POST/PUT create/update** | ~15   | 85%+                |
| **Associations**           | ~10   | 80%+                |
| **Advanced/Schema**        | ~10   | 75%+                |

**Overall Success Target**: >85% de las 95 herramientas funcionando correctamente

## 🚀 Resultado Esperado

Al final del testing sistemático:

- **Confianza completa** en que las 95 tools funcionan
- **Issue #32 completamente resuelto** y validado
- **Versión lista para deploy** a main branch
- **Documentación actualizada** con ejemplos reales de uso

---

**Tiempo total estimado**: 45-60 minutos de testing estructurado  
**Prerequisito**: HUBSPOT_ACCESS_TOKEN configurado con permisos apropiados
