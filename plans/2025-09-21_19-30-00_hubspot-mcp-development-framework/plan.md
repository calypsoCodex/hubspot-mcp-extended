# HubSpot MCP Extended - Development Framework & Version Management

## Overview

This framework establishes systematic development practices for HubSpot MCP Extended v1.2.0+, ensuring production stability while enabling controlled evolution. The focus is maintaining the current 95-tool, 100% functionality baseline while adding new capabilities safely.

## Core Principles

1. **Production First** - v1.2.0 is the "golden version" - never break it
2. **Controlled Evolution** - All changes follow documented processes
3. **Risk Mitigation** - External dependencies (HubSpot APIs) are monitored and versioned
4. **Quality Gates** - Every change must pass defined checkpoints
5. **Rollback Ready** - Always maintain ability to revert changes

## Issue Classification System

### 🚨 P0-CRITICAL (Immediate Action Required)

- **Definition**: Issues that can break production without warning
- **Examples**: API dependency risks, security vulnerabilities, deploy failures
- **Branch**: `hotfix/issue-XX-short-description`
- **Version**: Patch increment (v1.2.x)
- **Process**: Direct to main after testing, emergency deployment allowed
- **SLA**: 24-48 hours maximum resolution time

### 🐛 P1-BUGS (High Priority)

- **Definition**: Functional issues affecting existing features
- **Examples**: Tool failures, incorrect responses, Claude Desktop compatibility issues
- **Branch**: `bugfix/issue-XX-short-description`
- **Version**: Patch increment (v1.2.x)
- **Process**: Standard PR process with full testing
- **SLA**: 1-2 weeks resolution time

### 💡 P2-FEATURES (Medium Priority)

- **Definition**: New functionality that enhances the system
- **Examples**: New HubSpot endpoints, additional MCP tools, new integrations
- **Branch**: `feature/issue-XX-short-description`
- **Version**: Minor increment (v1.x.0)
- **Process**: Full development cycle with testing and documentation
- **SLA**: 2-4 weeks development time

### 🔧 P3-IMPROVEMENTS (Low Priority)

- **Definition**: Technical debt, documentation, developer experience
- **Examples**: Code refactoring, better logging, documentation updates, CI/CD improvements
- **Branch**: `improvement/issue-XX-short-description`
- **Version**: Minor increment (v1.x.0) or patch if documentation-only
- **Process**: Standard development cycle
- **SLA**: 1-3 months, fit into available time

## Version Management Strategy

### Semantic Versioning Rules

```
MAJOR.MINOR.PATCH (e.g., v1.2.3)

MAJOR: Breaking changes to tool names, interfaces, or behavior
       - Only when absolutely unavoidable
       - Requires migration guide
       - Example: v2.0.0

MINOR: New features, new tools, backward-compatible additions
       - New HubSpot API endpoints
       - Additional MCP tools
       - Example: v1.3.0 (adds 5 new tools → 100 total)

PATCH: Bug fixes, security updates, documentation
       - No new functionality
       - Maintains exactly 95 tools
       - Example: v1.2.1 (fixes tool parameter validation)
```

### Release Checklist Template

```markdown
## Pre-Release Validation

- [ ] All 95 tools functional via `deploy.sh`
- [ ] CI/CD pipeline passes completely
- [ ] Tool count verified: exactly 95 tools
- [ ] Claude Desktop compatibility confirmed
- [ ] Docker build successful
- [ ] Documentation updated (if applicable)

## Version Increment Decision

- [ ] PATCH: Only bug fixes/docs → v1.2.x
- [ ] MINOR: New features/tools → v1.x.0
- [ ] MAJOR: Breaking changes → v2.0.0 (avoid unless critical)

## Post-Release Actions

- [ ] Git tag created: `git tag v1.x.x`
- [ ] CHANGELOG.md updated with technical details
- [ ] Issue closed with version reference
- [ ] Deployment verified in production environment
```

## Branching Strategy

### Branch Naming Convention

```bash
# Critical fixes (merge to main directly after testing)
hotfix/issue-35-api-dependency-versioning

# Bug fixes (standard PR process)
bugfix/issue-XX-tool-parameter-validation

# New features (full development cycle)
feature/issue-XX-new-hubspot-endpoints

# Improvements (standard development cycle)
improvement/issue-XX-better-error-logging

# Documentation only
docs/issue-XX-update-api-reference
```

### Merge Requirements

1. **All branches** → Pull Request to `main`
2. **Required Checks**: CI/CD, CodeQL, Secret Scan (existing workflows)
3. **Quality Gates**: Manual validation checklist (see below)
4. **Review**: At least one approved review for non-hotfix branches
5. **Squash Merge**: Maintain clean commit history

## Quality Gates Framework

### Pre-Merge Validation (All Changes)

```bash
# 1. Build Validation
npm run build
# Expected: Clean build with no errors

# 2. Tool Count Verification
./deploy.sh --allow-non-main
# Expected: Exactly 95 tools detected and working

# 3. Test Suite
npm test
# Expected: All existing tests pass

# 4. Docker Validation
docker build -t hubspot-mcp-extended .
# Expected: Successful image build
```

### Additional Gates by Priority

- **P0-CRITICAL**: Emergency deployment allowed after basic validation
- **P1-BUGS**: Full validation + manual testing of fix
- **P2-FEATURES**: Full validation + feature testing + documentation
- **P3-IMPROVEMENTS**: Full validation + regression testing

## API Dependency Risk Management

### Current Risk Assessment

🚨 **CRITICAL VULNERABILITY**: Project depends on latest HubSpot specs without version control

- Source: `https://github.com/HubSpot/HubSpot-public-api-spec-collection.git`
- Risk: APIs can change without notice, breaking 95-tool functionality
- Impact: Production instability, CI/CD failures, deploy script errors

### Mitigation Strategy (Phased Implementation)

#### Phase 1: Immediate Protection (Week 1) - Issue #35

```bash
# Document current known-good state
cd hubspot-specs && git log --oneline -1  # Record commit hash

# Pin scripts to specific commit
# Modify scripts/combine-crm-*.js to use:
git clone https://github.com/HubSpot/HubSpot-public-api-spec-collection.git hubspot-specs
cd hubspot-specs && git checkout <KNOWN-GOOD-COMMIT-HASH>
```

#### Phase 2: Monitoring Setup (Weeks 2-3)

Create GitHub Action for weekly monitoring:

```yaml
# .github/workflows/hubspot-api-monitor.yml
name: HubSpot API Monitor
on:
  schedule:
    - cron: '0 9 * * 1' # Every Monday 9 AM
  workflow_dispatch:

jobs:
  check-api-changes:
    runs-on: ubuntu-latest
    steps:
      - name: Check for HubSpot repo changes
        run: |
          # Compare current pinned version vs latest
          # Create issue if changes detected
          # Alert via GitHub notification
```

#### Phase 3: Controlled Updates (Month 2)

Automated testing pipeline for new API versions:

```bash
# scripts/test-new-hubspot-version.sh
1. Download latest HubSpot specs
2. Generate tools with new specs
3. Compare tool count and functionality
4. Report differences and compatibility
5. Provide rollback option if issues found
```

#### Phase 4: Full Automation (Month 3)

- Automated PR creation for API updates
- Comprehensive testing before merge
- Rollback procedures if deployment fails
- Dashboard showing API health status

## Development Workflow Examples

### Example 1: Critical Issue (P0)

```bash
# Issue #35: API Dependency Risk
git checkout main
git pull origin main
git checkout -b hotfix/issue-35-api-dependency-versioning

# Make changes to fix the critical issue
git add . && git commit -m "fix: pin HubSpot specs to known-good commit

- Pin scripts to commit abc123def from HubSpot specs
- Prevents breaking changes from affecting production
- Resolves critical API dependency risk

Resolves #35"

git push origin hotfix/issue-35-api-dependency-versioning

# Create PR → Deploy after approval → Tag as v1.2.1
```

### Example 2: New Feature (P2)

```bash
# Issue #36: Add HubSpot Tickets API
git checkout main
git pull origin main
git checkout -b feature/issue-36-hubspot-tickets-api

# Develop new feature
# Add new tools for tickets endpoints
# Update documentation
# Write tests

git push origin feature/issue-36-hubspot-tickets-api

# Create PR → Full review cycle → Tag as v1.3.0 (now 100+ tools)
```

### Example 3: Documentation Improvement (P3)

```bash
# Issue #37: Better API Documentation
git checkout -b improvement/issue-37-api-documentation

# Update README.md, add examples
# Improve code comments
# Create troubleshooting guide

git push origin improvement/issue-37-api-documentation

# Create PR → Review → Tag as v1.2.2 (documentation only)
```

## Emergency Procedures

### Production Rollback

```bash
# If current version breaks production
git checkout v1.2.0  # Last known-good version
./deploy.sh          # Redeploy golden version
git tag v1.2.x-emergency-rollback  # Mark emergency state

# Investigate issue on separate branch
git checkout -b hotfix/emergency-investigation
```

### Rapid Response (P0 Issues)

1. **Immediate**: Stop all non-critical development
2. **Assess**: Determine impact scope and root cause
3. **Fix**: Minimum viable fix on hotfix branch
4. **Test**: Quick validation, but thorough enough for production
5. **Deploy**: Emergency deployment allowed
6. **Document**: Full post-mortem after resolution

## Success Metrics

### Technical Health

- **Tool Functionality**: Maintain 95/95 tools working (100%)
- **CI/CD Success Rate**: >95% green builds
- **Deploy Success Rate**: >98% successful deployments
- **API Compatibility**: Zero unplanned breaking changes

### Development Velocity

- **P0 Resolution Time**: <48 hours average
- **P1 Resolution Time**: <2 weeks average
- **Feature Delivery**: 1-2 minor releases per month
- **Documentation Coverage**: All new features documented

### Risk Management

- **API Change Detection**: <7 days notification time
- **Rollback Time**: <30 minutes to previous version
- **Security Vulnerability Time**: <24 hours for critical issues

## Tools and Resources

### Required Documentation Reading

- [HubSpot API Documentation](https://developers.hubspot.com/docs/api/overview)
- [MCP Specification](https://spec.modelcontextprotocol.io/)
- [Claude Desktop MCP Guide](https://docs.anthropic.com/claude/docs/using-mcp)

### Development Environment Setup

- Node.js >=20.0.0
- Docker for containerized testing
- jq for JSON processing in scripts
- Git with conventional commit messages

### Quality Assurance Commands

```bash
# Full validation suite
npm run build && npm test && ./deploy.sh --allow-non-main

# Tool auditing
node scripts/audit-tools.js

# Security scanning (if implemented)
npm audit && docker scan hubspot-mcp-extended

# Performance testing
time ./deploy.sh --allow-non-main
```

## Next Steps Implementation

This framework provides the foundation for systematic development. Implementation should proceed in this order:

1. **Resolve Issue #35** (P0-CRITICAL): API dependency versioning
2. **Create GitHub issue templates** for each priority level
3. **Implement monitoring workflows** for API changes
4. **Establish regular maintenance schedule** for dependency updates
5. **Train team members** on new development processes

The goal is to maintain the excellence of v1.2.0 while enabling confident, controlled growth of the HubSpot MCP Extended platform.
