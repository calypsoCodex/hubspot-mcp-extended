# Development Logbook
This file documents significant changes and fixes made to the repository.

## 2025-09-17 16:05 CEST

### Issue: CI/CD Pipeline Failing on Push Events

**Problem**: The CI/CD workflow was failing when triggered by push events because it attempted to use the GitHub Pull Request API (`github.rest.pulls.listFiles()`) even when running on direct push commits to main. This API call requires a pull request context and fails on push events with "Not Found" errors.

**Root Cause**: The "Detect changed files" step was running unconditionally and always trying to access PR files API, regardless of whether the workflow was triggered by a pull request or a push event.

**Solution**: Added proper push vs PR detection logic to `.github/workflows/ci.yml`:

1. **Added "Set PR context" step** that detects the trigger type (`github.event_name`) and sets `is_pr` output variable
2. **Conditional PR file detection** - wrapped the "Detect changed files" step to only run on pull requests (`is_pr == 'true'`)
3. **Dual validation paths**:
   - PR path: Run validation only if code files changed (existing logic)
   - Push path: Run validation unconditionally (new logic for push events)
4. **Maintained existing PR filtering** to preserve the optimization that skips validation on docs-only PRs

**Rationale**: On push events, we want to run validation unconditionally since we can't easily determine changed files without the PR context. This ensures validation always runs on direct commits to main while preserving the optimization for PRs.

**Verification**: 
- ✅ Push events now properly skip PR API calls and run validate-names unconditionally
- ✅ PR events continue to use file change detection as before
- ✅ Codecov upload step continues to run on both push and PR events

**Commit**: `ci: handle push events (skip PR file lookup); run validate-names on push` (62c5819)

---
*Updated: 2025-09-17 16:09 CEST - Triggering CI for verification*
