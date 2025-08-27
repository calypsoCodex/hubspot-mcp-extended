# Build Issues & Fixes

## TypeScript Build Failures

### Issue: `Cannot find module '../lib/tsc.js'`

**Root Cause**: Incorrect symlinks in `node_modules/.bin/` pointing to wrong TypeScript paths.

**Symptoms**:

```
Error: Cannot find module '../lib/tsc.js'
Require stack:
- /path/to/node_modules/.bin/tsc
```

**Fix**:

```bash
# Quick fix - reinstall TypeScript
npm uninstall typescript
npm install typescript --save-dev

# Manual fix if needed
npm run build
```

**Prevention**:

- Use the automated setup script: `./scripts/setup.sh`
- Run `npm run typecheck` to verify TypeScript configuration

## Package Configuration Issues

### Issue: Inconsistent Naming

**Fixed Issues**:

- ✅ Package name: `hubspot-crm-complete-api` → `hubspot-mcp-extended`
- ✅ Version: `v3-v4-crm-complete` → `1.0.0`
- ✅ Description: Updated to reflect actual functionality
- ✅ Added proper keywords and metadata

### Issue: Missing Development Scripts

**Added Scripts**:

```json
{
  "dev": "npm run build && npm run start",
  "fix-bins": "../scripts/fix-typescript-bins.sh",
  "typecheck": "tsc --noEmit"
}
```

## Build Process Verification

### Test Build Success

```bash
npm run build
```

**Expected Output**:

```
> hubspot-mcp> hubsped@1.0.0 build
> tsc && chmod 755 build/index.js

# Build completes successfully
# Output files: build/index.js, build/index.d.ts, build/index.js.map
```

### Test Runtime

```bash
# With environment variables
npm run dev

# Or with runner script
.................t-mcp-runner.sh
```

## Common Build Environment Issues

### Node.js Version Compatibility

- **Minimum**: Node.js 20.0.0
- **Tested**: Node.js 23.7.0
- **Recommendation**: Use latest LTS version

### TypeScript Compiler Issues

- **Version**: TypeScript 5.8.3
- **Issue**: Binary symlinks may break after npm operations
- **Solution**: Run `npm run fix-bins` after dependency changes

## Troubleshooting Steps

1. **Clean Build**:

   ```bash
   rm -rf build/
   npm run build
   ```

2. **Fix TypeScript Binaries**:

   ```bash
   npm run fix-bins
   ```

3. **Reinstall Dependencies** (if needed):

   ```bash
   rm -rf node_modules/ package-lock.json
   npm install
   npm run fix-bins
   ```

4. **Verify Environment**:
   ```bash
   node --version  # Should be >= 20.0.0
   npm --version
   ```
