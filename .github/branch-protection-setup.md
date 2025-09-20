# Branch Protection Configuration

This document outlines the recommended branch protection rules for the HubSpot MCP Extended repository to enforce the quality gates defined in our CI/CD pipeline.

## Branch Protection Rules

### Main Branch (`main`)

**Purpose**: Production-ready code only

**Required Status Checks**:

- `CI/CD Pipeline / test (20.x)`
- `CI/CD Pipeline / test (22.x)`
- `CI/CD Pipeline / build`
- `CI/CD Pipeline / docker`
- `CodeQL / Analyze`
- `MCP Tool Requirements Validation / mcp-tool-requirements`
- `Test Deployment Methods (local) / deployment-methods-test`
- `Test Deployment Methods (docker) / deployment-methods-test`
- `Critical File Integrity Check / file-integrity-check`
- `Branch & Commit Validation / branch-validation`
- `Performance Monitoring / build-performance`
- `Performance Monitoring / mcp-performance`

**Settings**:

- ✅ Require a pull request before merging
- ✅ Require approvals: 1
- ✅ Dismiss stale PR approvals when new commits are pushed
- ✅ Require review from code owners
- ✅ Require status checks to pass before merging
- ✅ Require branches to be up to date before merging
- ✅ Require conversation resolution before merging
- ✅ Require signed commits (recommended)
- ✅ Include administrators
- ✅ Allow force pushes: **DISABLED**
- ✅ Allow deletions: **DISABLED**

### Develop Branch (`develop`)

**Purpose**: Integration and pre-production testing

**Required Status Checks**:

- `CI/CD Pipeline / test (20.x)`
- `CI/CD Pipeline / test (22.x)`
- `CI/CD Pipeline / build`
- `MCP Tool Requirements Validation / mcp-tool-requirements`
- `Branch & Commit Validation / branch-validation`

**Settings**:

- ✅ Require a pull request before merging
- ✅ Require approvals: 1
- ✅ Require status checks to pass before merging
- ✅ Require branches to be up to date before merging
- ✅ Include administrators
- ✅ Allow force pushes: **DISABLED**
- ✅ Allow deletions: **DISABLED**

## Quality Gates Summary

### Critical Requirements (Main Branch)

These quality gates MUST pass for any merge to `main`:

1. **Tool Count Validation**: Exactly 95 tools must be detected
2. **Claude Desktop Compatibility**: All tool names < 64 characters
3. **Tool Name Uniqueness**: No duplicate tool names allowed
4. **Deployment Validation**: Both local and Docker deployment methods work
5. **File Integrity**: Critical files (src/index.ts) are not corrupted
6. **Security Scanning**: No high/critical vulnerabilities
7. **Performance Thresholds**: Build and runtime performance within limits
8. **Documentation Consistency**: Tool counts and examples up to date

### Development Requirements (Develop Branch)

These quality gates MUST pass for any merge to `develop`:

1. **Basic Tool Validation**: 95 tools detected and valid
2. **Build Success**: TypeScript compilation and bundling works
3. **Test Suite**: Unit tests pass
4. **Branch Conventions**: Proper naming and commit messages

## Workflow Dependencies

The quality gates are implemented across multiple workflows that must complete successfully:

```mermaid
graph TD
    A[Pull Request Created] --> B[Branch Protection Validation]
    B --> C[CI/CD Pipeline]
    C --> D[MCP Deployment Validation]
    D --> E[Performance Monitoring]
    E --> F[Enhanced Quality Gates]
    F --> G[All Checks Pass]
    G --> H[Ready for Review]
    H --> I[Code Owner Approval]
    I --> J[Merge to Target Branch]
```

## Implementation Commands

To set up these branch protection rules via GitHub CLI:

```bash
# Main branch protection
gh api repos/:owner/:repo/branches/main/protection \
  --method PUT \
  --field required_status_checks='{"strict":true,"contexts":["CI/CD Pipeline / test (20.x)","CI/CD Pipeline / test (22.x)","CI/CD Pipeline / build","CI/CD Pipeline / docker","CodeQL / Analyze","MCP Tool Requirements Validation / mcp-tool-requirements","Test Deployment Methods (local) / deployment-methods-test","Test Deployment Methods (docker) / deployment-methods-test","Critical File Integrity Check / file-integrity-check","Branch & Commit Validation / branch-validation"]}' \
  --field enforce_admins=true \
  --field required_pull_request_reviews='{"required_approving_review_count":1,"dismiss_stale_reviews":true,"require_code_owner_reviews":true}' \
  --field restrictions=null

# Develop branch protection
gh api repos/:owner/:repo/branches/develop/protection \
  --method PUT \
  --field required_status_checks='{"strict":true,"contexts":["CI/CD Pipeline / test (20.x)","CI/CD Pipeline / test (22.x)","CI/CD Pipeline / build","MCP Tool Requirements Validation / mcp-tool-requirements","Branch & Commit Validation / branch-validation"]}' \
  --field enforce_admins=true \
  --field required_pull_request_reviews='{"required_approving_review_count":1,"dismiss_stale_reviews":false,"require_code_owner_reviews":false}' \
  --field restrictions=null
```

## Bypass Procedures

### Emergency Hotfixes

In critical situations, administrators may temporarily disable branch protection:

1. Document the reason and expected duration
2. Create an issue tracking the bypass
3. Re-enable protection immediately after fix
4. Conduct post-incident review

### Maintenance Windows

For repository maintenance that requires bypassing checks:

1. Schedule maintenance window
2. Notify team members
3. Document all changes made during bypass
4. Validate all quality gates manually
5. Re-enable protection

## Monitoring and Alerts

### Failed Quality Gates

- GitHub Actions will post detailed failure reports
- PR comments explain specific failures and remediation steps
- Slack notifications for repeated failures (if configured)

### Performance Degradation

- Automated alerts when performance thresholds are exceeded
- Weekly performance reports via GitHub Issues
- Trend analysis for build times and resource usage

### Security Vulnerabilities

- Immediate blocking of high/critical security issues
- Automated dependency update PRs
- Monthly security audit reports

## Troubleshooting Common Issues

### "Status checks failed" - Tool Count Wrong

**Problem**: Tool count is not exactly 95
**Solution**:

1. Regenerate tools: `npm run regenerate:all`
2. Verify src/index.ts is not corrupted
3. Run `node test-schemas.js` locally

### "Status checks failed" - Tool Name Too Long

**Problem**: Tool names exceed 64 characters
**Solution**:

1. Run `node scripts/fix-long-tool-names.js`
2. Verify with `npm run validate:names`

### "Status checks failed" - Docker Build

**Problem**: Docker build or validation fails
**Solution**:

1. Test locally: `./deploy.sh --allow-non-main`
2. Check Dockerfile syntax
3. Verify dependencies in package.json

### "Branch protection bypass needed"

**Problem**: Legitimate need to bypass protection temporarily
**Solution**:

1. Contact repository administrators
2. Document justification in issue
3. Follow emergency procedures above

## Maintenance

This branch protection configuration should be reviewed:

- **Monthly**: Status check relevance and performance
- **Quarterly**: Protection rules effectiveness
- **After major changes**: Workflow dependencies and requirements
- **Post-incident**: Any gaps revealed by issues

## Related Documentation

- [CI/CD Pipeline Documentation](./workflows/README.md)
- [Deployment Guide](../docs/deployment/README.md)
- [Contributing Guidelines](../CONTRIBUTING.md)
- [Security Policy](../SECURITY.md)
