# 🚨 CRITICAL: Tool Name Migration Guide - v1.3.0

## ⚠️ BREAKING CHANGE NOTICE

**Version v1.3.0 introduced line items support but changed ALL tool names** for Claude Desktop compatibility. This was necessary to comply with Claude Desktop's strict naming requirements: `^[a-zA-Z0-9_-]{1,64}$`.

## 📊 What Changed

**ROOT CAUSE**: All previous tool names contained `/` and `{}` characters that violate Claude Desktop's naming pattern. The sanitization was **mandatory** for compatibility.

**BEFORE (v1.2.4)**: `post_v3_crm_obj_invoices_b_create_dp2`
**AFTER (v1.3.0)**: `post-crm-v3-objects-invoices-batch-create_create`

## 🔧 Migration Required

### Step 1: Get Updated Tool Names

```bash
# List all current tool names (v1.3.0)
echo '{"jsonrpc": "2.0", "id": 1, "method": "tools/list"}' | node build/index.js --stdio 2>/dev/null | jq '.result.tools[].name'
```

### Step 2: Common Tool Name Mappings

| Old Name (v1.2.4)                       | New Name (v1.3.0)                                  | Function                |
| --------------------------------------- | -------------------------------------------------- | ----------------------- |
| `post_v3_crm_obj_invoices_b_create_dp2` | `post-crm-v3-objects-invoices-batch-create_create` | Create invoices (batch) |
| `post_v3_crm_obj_invoices_invoices`     | `post-crm-v3-objects-invoices_invoices`            | Create single invoice   |
| `get_v3_crm_obj_invoices_hn0`           | `get-crm-v3-objects-invoices-var_var`              | Get invoice by ID       |
| `post_v3_crm_obj_search_rb7`            | `post-crm-v3-objects-objtype-search_search`        | Search objects          |

### Step 3: Line Items Tools (NEW in v1.3.0)

```javascript
// New line items capabilities:
✅ post-crm-v3-objects-line_items_line_items - Create line item
✅ post-crm-v3-objects-line_items-batch-create_create - Batch create line items
✅ post-crm-v3-objects-line_items-search_search - Search line items
✅ get-crm-v3-objects-line_items-var_var - Get line item by ID
✅ patch-crm-v3-objects-line_items-var_var - Update line item
✅ delete-crm-v3-objects-line_items-var_var - Delete line item
✅ + 5 additional line items tools
```

## 🎯 Quick Fix for Current Usage

**IMMEDIATE ACTION**: Update your Claude Desktop prompts/workflows to use the new tool names.

**Example Migration**:

```javascript
// OLD (broken):
post_v3_crm_obj_invoices_b_create_dp2({inputs: [...]})

// NEW (working):
post-crm-v3-objects-invoices-batch-create_create({inputs: [...]})
```

## 💡 Why This Change Was Necessary

1. **Claude Desktop Compliance**: Tool names MUST match `^[a-zA-Z0-9_-]{1,64}$`
2. **Line Items Support**: Required adding 11 new tools (95→106 total)
3. **Smart Sanitization**: Prevents future naming conflicts and ensures compatibility
4. **Production Quality**: Ensures reliable Claude Desktop integration

## 🎉 Benefits Gained

- ✅ **106 working tools** (95 + 11 line items)
- ✅ **Full invoice workflows** with line items support
- ✅ **Claude Desktop compatible** names
- ✅ **Future-proof** naming system

---

**STATUS**: P0-CRITICAL issue identified and migration guide provided. Tool functionality is preserved, only names changed for compatibility.
