# Tool Manifest - HubSpot MCP Extended

**Fuente**: Generado automáticamente desde el servidor MCP
**Fecha**: 2025-09-19
**Total de herramientas**: 95

## Resumen por Categorías

- **Objects**: 63 herramientas
- **Associations**: 19 herramientas
- **Properties**: 13 herramientas
- **Schemas**: 0 herramientas
- **Quotes**: 0 herramientas
- **Invoices**: 0 herramientas
- **Services**: 0 herramientas
- **Library**: 0 herramientas
- **Other**: 0 herramientas

## Lista Completa de Herramientas

| #   | Nombre de Herramienta             | Descripción                                                          |
| --- | --------------------------------- | -------------------------------------------------------------------- |
| 1   | `post_v3_obj_b_read`              | Read a batch of objects by internal ID, or unique property values    |
| 2   | `get_v3_obj`                      | Read                                                                 |
| 3   | `delete_v3_obj`                   | Archive                                                              |
| 4   | `patch_v3_obj`                    | Update                                                               |
| 5   | `post_v3_obj_merge`               | Merge two objects with same type                                     |
| 6   | `post_v3_obj_b_archive`           | Archive a batch of objects by ID                                     |
| 7   | `put_v3_obj_assoc`                | Associate an object with another object                              |
| 8   | `delete_v3_obj_assoc`             | Remove an association between two objects                            |
| 9   | `get_v3_obj_assoc`                | List associations of an object by type                               |
| 10  | `post_v3_obj_b_create`            | Create a batch of objects                                            |
| 11  | `post_v3_obj_b_update`            | Update a batch of objects by internal ID, or unique property values  |
| 12  | `post_v3_obj_gdpr-del`            | GDPR DELETE                                                          |
| 13  | `post_v3_obj_b_upsert`            | Create or update a batch of objects by unique property values        |
| 14  | `get_v3_obj_1`                    | List                                                                 |
| 15  | `post_v3_obj`                     | Create                                                               |
| 16  | `post_v3_obj_search`              | (API v3) POST /crm/v3/objects/{objectType}/search                    |
| 17  | `post_v3_assoc_b_create`          | Create a batch of associations                                       |
| 18  | `post_v3_assoc_b_read`            | Read a batch of associations                                         |
| 19  | `post_v3_assoc_b_archive`         | Archive a batch of associations                                      |
| 20  | `post_v4_obj_b_upsert`            | Create or update a batch of objects by unique property values        |
| 21  | `post_v4_obj_gdpr-del`            | GDPR DELETE                                                          |
| 22  | `post_v4_assoc_def_config_b`      | Delete                                                               |
| 23  | `post_v4_obj_b_read`              | Read a batch of objects by internal ID, or unique property values    |
| 24  | `get_v4_obj`                      | Read                                                                 |
| 25  | `delete_v4_obj`                   | Archive                                                              |
| 26  | `patch_v4_obj`                    | Update                                                               |
| 27  | `post_v4_obj_merge`               | Merge two objects with same type                                     |
| 28  | `post_v4_assoc_b_create`          | Create                                                               |
| 29  | `post_v4_assoc_b_archive`         | Delete                                                               |
| 30  | `post_v4_assoc_usage_high-usa`    | Report                                                               |
| 31  | `post_v4_assoc_b_labels_archive`  | Delete Specific Labels                                               |
| 32  | `post_v4_assoc_b_read`            | Read                                                                 |
| 33  | `put_v4_obj_assoc_def`            | Create Default                                                       |
| 34  | `get_v4_obj_1`                    | List                                                                 |
| 35  | `post_v4_obj`                     | Create                                                               |
| 36  | `post_v4_obj_b_update`            | Update a batch of objects by internal ID, or unique property values  |
| 37  | `post_v4_assoc_b_associat_def`    | Create Default Associations                                          |
| 38  | `post_v4_obj_b_create`            | Create a batch of objects                                            |
| 39  | `post_v4_assoc_def_config_b_1`    | Create                                                               |
| 40  | `post_v4_obj_b_archive`           | Archive a batch of objects by ID                                     |
| 41  | `delete_v4_assoc_labels`          | Delete                                                               |
| 42  | `get_v4_assoc_def_config_all`     | Read All                                                             |
| 43  | `put_v4_obj_assoc`                | Create                                                               |
| 44  | `delete_v4_obj_assoc`             | Delete                                                               |
| 45  | `get_v4_assoc_def_config`         | Read                                                                 |
| 46  | `get_v4_obj_assoc`                | List                                                                 |
| 47  | `get_v4_assoc_labels`             | Read                                                                 |
| 48  | `put_v4_assoc_labels`             | Update                                                               |
| 49  | `post_v4_assoc_labels`            | Create                                                               |
| 50  | `post_v4_assoc_def_config_b_2`    | Update                                                               |
| 51  | `get_v3_crm-obje_schema`          | Get all schemas                                                      |
| 52  | `post_v3_crm-obje_schema`         | Create a new schema                                                  |
| 53  | `get_v3_crm-obje_schema_1`        | Get an existing schema                                               |
| 54  | `delete_v3_crm-obje_schema`       | Delete a schema                                                      |
| 55  | `patch_v3_crm-obje_schema`        | Update a schema                                                      |
| 56  | `post_v3_crm-obje_schema_assoc`   | Create an association                                                |
| 57  | `delete_v3_crm-obje_schema_assoc` | Remove an association                                                |
| 58  | `post_v3_obj_quotes_b_read`       | Read a batch of quotes by internal ID, or unique property values     |
| 59  | `get_v3_obj_quotes`               | Read                                                                 |
| 60  | `delete_v3_obj_quotes`            | Archive                                                              |
| 61  | `patch_v3_obj_quotes`             | Update                                                               |
| 62  | `post_v3_obj_quotes_b_archive`    | Archive a batch of quotes by ID                                      |
| 63  | `post_v3_obj_quotes_b_create`     | Create a batch of quotes                                             |
| 64  | `post_v3_obj_quotes_b_update`     | Update a batch of quotes by internal ID, or unique property values   |
| 65  | `get_v3_obj_quotes_1`             | List                                                                 |
| 66  | `post_v3_obj_quotes`              | Create                                                               |
| 67  | `post_v3_obj_quotes_b_upsert`     | Create or update a batch of quotes by unique property values         |
| 68  | `post_v3_obj_quotes_search`       | (API v3) POST /crm/v3/objects/quotes/search                          |
| 69  | `get_v3_assoc_types`              | List association types                                               |
| 70  | `post_v3_props_b_archive`         | Archive a batch of properties                                        |
| 71  | `get_v3_props_groups`             | Read a property group                                                |
| 72  | `delete_v3_props_groups`          | Archive a property group                                             |
| 73  | `patch_v3_props_groups`           | Update a property group                                              |
| 74  | `get_v3_props`                    | Read a property                                                      |
| 75  | `delete_v3_props`                 | Archive a property                                                   |
| 76  | `patch_v3_props`                  | Update a property                                                    |
| 77  | `post_v3_props_b_read`            | Read a batch of properties                                           |
| 78  | `post_v3_props_b_create`          | Create a batch of properties                                         |
| 79  | `get_v3_props_1`                  | Read all properties                                                  |
| 80  | `post_v3_props`                   | Create a property                                                    |
| 81  | `get_v3_props_groups_1`           | Read all property groups                                             |
| 82  | `post_v3_props_groups`            | Create a property group                                              |
| 83  | `post_v3_obj_invoices_b_read`     | Read a batch of invoices by internal ID, or unique property values   |
| 84  | `get_v3_obj_invoices`             | Read                                                                 |
| 85  | `delete_v3_obj_invoices`          | Archive                                                              |
| 86  | `patch_v3_obj_invoices`           | Update                                                               |
| 87  | `post_v3_obj_invoices_b_archive`  | Archive a batch of invoices by ID                                    |
| 88  | `post_v3_obj_invoices_b_create`   | Create a batch of invoices                                           |
| 89  | `post_v3_obj_invoices_b_update`   | Update a batch of invoices by internal ID, or unique property values |
| 90  | `get_v3_obj_invoices_1`           | List                                                                 |
| 91  | `post_v3_obj_invoices`            | Create                                                               |
| 92  | `post_v3_obj_invoices_b_upsert`   | Create or update a batch of invoices by unique property values       |
| 93  | `post_v3_obj_invoices_search`     | (API v3) POST /crm/v3/objects/invoices/search                        |
| 94  | `get_v3_obj-lib_enable`           | Read All                                                             |
| 95  | `get_v3_obj-lib_enable_1`         | Read                                                                 |

## Herramientas por Categoría

### 🏢 Objects (63 herramientas)

Operaciones CRUD para objetos CRM como contactos, empresas, deals, etc.

- **post_v3_obj_b_read**: Read a batch of objects by internal ID, or unique property values
- **get_v3_obj**: Read
- **delete_v3_obj**: Archive
- **patch_v3_obj**: Update
- **post_v3_obj_merge**: Merge two objects with same type
- **post_v3_obj_b_archive**: Archive a batch of objects by ID
- **put_v3_obj_assoc**: Associate an object with another object
- **delete_v3_obj_assoc**: Remove an association between two objects
- **get_v3_obj_assoc**: List associations of an object by type
- **post_v3_obj_b_create**: Create a batch of objects
- **post_v3_obj_b_update**: Update a batch of objects by internal ID, or unique property values
- **post_v3_obj_gdpr-del**: GDPR DELETE
- **post_v3_obj_b_upsert**: Create or update a batch of objects by unique property values
- **get_v3_obj_1**: List
- **post_v3_obj**: Create
- **post_v3_obj_search**: (API v3) POST /crm/v3/objects/{objectType}/search
- **post_v4_obj_b_upsert**: Create or update a batch of objects by unique property values
- **post_v4_obj_gdpr-del**: GDPR DELETE
- **post_v4_obj_b_read**: Read a batch of objects by internal ID, or unique property values
- **get_v4_obj**: Read
- **delete_v4_obj**: Archive
- **patch_v4_obj**: Update
- **post_v4_obj_merge**: Merge two objects with same type
- **put_v4_obj_assoc_def**: Create Default
- **get_v4_obj_1**: List
- **post_v4_obj**: Create
- **post_v4_obj_b_update**: Update a batch of objects by internal ID, or unique property values
- **post_v4_obj_b_create**: Create a batch of objects
- **post_v4_obj_b_archive**: Archive a batch of objects by ID
- **put_v4_obj_assoc**: Create
- **delete_v4_obj_assoc**: Delete
- **get_v4_obj_assoc**: List
- **get_v3_crm-obje_schema**: Get all schemas
- **post_v3_crm-obje_schema**: Create a new schema
- **get_v3_crm-obje_schema_1**: Get an existing schema
- **delete_v3_crm-obje_schema**: Delete a schema
- **patch_v3_crm-obje_schema**: Update a schema
- **post_v3_crm-obje_schema_assoc**: Create an association
- **delete_v3_crm-obje_schema_assoc**: Remove an association
- **post_v3_obj_quotes_b_read**: Read a batch of quotes by internal ID, or unique property values
- **get_v3_obj_quotes**: Read
- **delete_v3_obj_quotes**: Archive
- **patch_v3_obj_quotes**: Update
- **post_v3_obj_quotes_b_archive**: Archive a batch of quotes by ID
- **post_v3_obj_quotes_b_create**: Create a batch of quotes
- **post_v3_obj_quotes_b_update**: Update a batch of quotes by internal ID, or unique property values
- **get_v3_obj_quotes_1**: List
- **post_v3_obj_quotes**: Create
- **post_v3_obj_quotes_b_upsert**: Create or update a batch of quotes by unique property values
- **post_v3_obj_quotes_search**: (API v3) POST /crm/v3/objects/quotes/search
- **post_v3_obj_invoices_b_read**: Read a batch of invoices by internal ID, or unique property values
- **get_v3_obj_invoices**: Read
- **delete_v3_obj_invoices**: Archive
- **patch_v3_obj_invoices**: Update
- **post_v3_obj_invoices_b_archive**: Archive a batch of invoices by ID
- **post_v3_obj_invoices_b_create**: Create a batch of invoices
- **post_v3_obj_invoices_b_update**: Update a batch of invoices by internal ID, or unique property values
- **get_v3_obj_invoices_1**: List
- **post_v3_obj_invoices**: Create
- **post_v3_obj_invoices_b_upsert**: Create or update a batch of invoices by unique property values
- **post_v3_obj_invoices_search**: (API v3) POST /crm/v3/objects/invoices/search
- **get_v3_obj-lib_enable**: Read All
- **get_v3_obj-lib_enable_1**: Read

### 🔗 Associations (19 herramientas)

Gestión de asociaciones entre objetos CRM.

- **post_v3_assoc_b_create**: Create a batch of associations
- **post_v3_assoc_b_read**: Read a batch of associations
- **post_v3_assoc_b_archive**: Archive a batch of associations
- **post_v4_assoc_def_config_b**: Delete
- **post_v4_assoc_b_create**: Create
- **post_v4_assoc_b_archive**: Delete
- **post_v4_assoc_usage_high-usa**: Report
- **post_v4_assoc_b_labels_archive**: Delete Specific Labels
- **post_v4_assoc_b_read**: Read
- **post_v4_assoc_b_associat_def**: Create Default Associations
- **post_v4_assoc_def_config_b_1**: Create
- **delete_v4_assoc_labels**: Delete
- **get_v4_assoc_def_config_all**: Read All
- **get_v4_assoc_def_config**: Read
- **get_v4_assoc_labels**: Read
- **put_v4_assoc_labels**: Update
- **post_v4_assoc_labels**: Create
- **post_v4_assoc_def_config_b_2**: Update
- **get_v3_assoc_types**: List association types

### ⚙️ Properties (13 herramientas)

Gestión de propiedades de objetos CRM.

- **post_v3_props_b_archive**: Archive a batch of properties
- **get_v3_props_groups**: Read a property group
- **delete_v3_props_groups**: Archive a property group
- **patch_v3_props_groups**: Update a property group
- **get_v3_props**: Read a property
- **delete_v3_props**: Archive a property
- **patch_v3_props**: Update a property
- **post_v3_props_b_read**: Read a batch of properties
- **post_v3_props_b_create**: Create a batch of properties
- **get_v3_props_1**: Read all properties
- **post_v3_props**: Create a property
- **get_v3_props_groups_1**: Read all property groups
- **post_v3_props_groups**: Create a property group

### 📋 Schemas (0 herramientas)

Definición y gestión de esquemas de objetos.

### 💰 Quotes (0 herramientas)

Gestión de presupuestos y cotizaciones.

### 🧾 Invoices (0 herramientas)

Gestión de facturas.

### 🛠️ Services (0 herramientas)

Servicios adicionales de HubSpot.

### 📚 Library (0 herramientas)

Herramientas de biblioteca de objetos y habilitación.

### 🔧 Other (0 herramientas)

Otras herramientas y funcionalidades.

---

**Total de herramientas generadas**: 95

---

_Este manifest fue generado automáticamente el 9/19/2025, 8:21:21 PM usando `scripts/generate-tool-manifest.js`_
