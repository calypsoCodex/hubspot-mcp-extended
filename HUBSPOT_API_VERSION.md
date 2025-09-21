# HubSpot API Specification Versioning

## Current Known-Good Version

**Status**: ✅ PRODUCTION READY (v1.2.0 Compatible)
**Commit**: `aa2f6ee1ba`
**Full Commit**: `aa2f6ee1ba - "Updating spec file = PublicApiSpecs/CMS/Hubdb/Rollouts/243927/v3/hubdb.json"`
**Repository**: https://github.com/HubSpot/HubSpot-public-api-spec-collection.git
**Date Verified**: 2025-09-21
**Tool Count**: 95 (all functional)

## Version History

### 2025-09-21 - aa2f6ee1ba (CURRENT)
- **Status**: ✅ ACTIVE - Production Ready
- **Tools Generated**: 95/95 working
- **Verification**: `npm run build && tool count = 95`
- **Notes**: This is the golden version for v1.2.0 - all functionality confirmed

## Update Process

When updating HubSpot API specifications:

1. **Test new version** in separate environment
2. **Compare tool count** and functionality  
3. **Update this document** with new commit hash
4. **Update scripts** to reference new commit
5. **Full regression testing** before production

## Emergency Rollback

To rollback to this known-good version:

```bash
cd hubspot-specs
git checkout aa2f6ee1ba
cd ..
npm run build
# Verify: tool count should be 95
```

## Security Note

This document is part of the P0-CRITICAL fix for Issue #35 - API Dependency Risk Management.
Never modify this file without proper testing and verification procedures.