# Workflow para Deploy a Main Branch

## ✅ Pre-requisitos Verificados
- [x] 95 tools con nombres únicos < 64 chars
- [x] Esquemas válidos y funcionales  
- [x] Deploy local exitoso
- [x] Issue #32 (RequestBody parsing) resuelto

## 🧪 Paso 1: Testing Sistemático Completo
```bash
# Ejecutar testing sistemático según SYSTEMATIC_TESTING_PLAN.md
# Confirmar >85% de success rate en todas las categorías
```

## 📝 Paso 2: Commit de la Versión Final
```bash
# Commit los cambios finales
git add src/index.ts scripts/apply-short-names.js SYSTEMATIC_TESTING_PLAN.md
git commit -m "fix(tools): implement intelligent naming algorithm with uniqueness guarantee

- Applied smart abbreviation mappings for Claude Desktop compatibility
- Added hash-based uniqueness guarantee for tool names  
- All 95 tools now have unique names under 64 characters
- Resolves naming conflicts from enhanced schema generation
- Maintains requestBody parsing improvements from Issue #32

Generated with [Memex](https://memex.tech)
Co-Authored-By: Memex <noreply@memex.tech>"
```

## 🔄 Paso 3: Merge a Main
```bash  
# Switch a main y merge
git checkout main
git pull origin main  # Ensure latest
git merge fix/requestbody-parsing-enhancement

# Verificar que merge es limpio
git status
```

## ✅ Paso 4: Validación Final en Main
```bash
# Build y test desde main
npm run build
bash deploy-local.sh  # Debe mostrar ✅ PASSED

# Verificar conteo exacto de tools
echo '{"jsonrpc": "2.0", "id": 1, "method": "tools/list"}' | node build/index.js --stdio 2>/dev/null | jq '.result.tools | length'
# Esperado: 95
```

## 🚀 Paso 5: Push a Repositorio Remoto
```bash
# Push main branch con la versión validada
git push origin main

# Opcional: Create release tag
git tag -a v1.2.0 -m "Release v1.2.0: Complete RequestBody parsing fix + intelligent naming

- 95 fully functional HubSpot MCP tools
- All POST/PUT/PATCH operations working with proper schemas  
- Claude Desktop compatible naming (unique, <64 chars)
- Enhanced descriptions with body parameter examples
- Resolves Issue #32 completely"

git push origin v1.2.0
```

## 📋 Paso 6: Actualizar Documentación
```bash
# Actualizar referencias de tool count en archivos clave
grep -r "71\|78\|85" README.md CHANGELOG.md docs/ || echo "Tool counts already updated"

# Si hay referencias obsoletas, actualizarlas a 95
```

## 🔍 Paso 7: Verificación Post-Deploy

### GitHub Actions Status
- Verificar que workflows pasan en main branch
- Confirmar que no hay errores de build o linting

### Docker Build Validation  
```bash
# Opcional: Verificar que Docker build funciona
./deploy.sh --allow-non-main
# Debe detectar exactamente 95 tools
```

### Documentation Sync
- Confirmar que README.md refleja tool count correcto
- Verificar que CHANGELOG.md tiene entrada para esta release
- Actualizar cualquier referencia en docs/ si es necesario

## 🎯 Criterios de Éxito para Deploy

### ✅ Funcional
- [ ] Build exitoso en main branch
- [ ] 95 tools detectados consistentemente  
- [ ] Deploy local pasa todas las validaciones
- [ ] No regressions en funcionalidad existente

### ✅ Técnico  
- [ ] Commit history limpio y descriptivo
- [ ] No conflictos de merge
- [ ] GitHub Actions workflows pasan
- [ ] Docker build exitoso (opcional)

### ✅ Documentación
- [ ] README.md actualizado con tool count correcto
- [ ] CHANGELOG.md contiene entrada de release  
- [ ] Project rules actualizadas si es necesario
- [ ] Testing plan documentado para futuras referencias

## 🚨 Rollback Plan (Si algo falla)

### Si problemas en main:
```bash
# Revert merge commit  
git revert -m 1 <merge-commit-hash>
git push origin main
```

### Si problemas con Claude Desktop:
1. Verificar path configuration apunta a main branch build
2. Restart Claude Desktop completamente
3. Verificar HUBSPOT_ACCESS_TOKEN está configurado

### Si regressions funcionales:
1. Identificar herramientas específicas que fallan
2. Aplicar fixes quirúrgicos en nuevos commits
3. No hacer rollback completo a menos que sea crítico

## 📊 Post-Deploy Monitoring  

### Primera Semana
- Monitorear issues de usuarios
- Verificar que ejemplos en documentation funcionan
- Confirmar que no hay reports de tools faltantes

### Métricas de Éxito
- **Zero critical issues** reportados
- **Tool functionality** mantenida al 95%+  
- **Claude Desktop integration** estable
- **Community adoption** de las nuevas capacidades

---

## 🎉 Resultado Final Esperado

Después de completar este workflow:

1. **Main branch** contiene versión estable y completa
2. **95 HubSpot tools** completamente funcionales  
3. **Issue #32** oficialmente cerrado y resuelto
4. **Claude Desktop** compatibility al 100%
5. **Documentación** actualizada y sincronizada
6. **Release v1.2.0** tagged y disponible para la comunidad

**Esta sería la versión "golden" del HubSpot MCP Extended - lista para producción y uso generalizado.**