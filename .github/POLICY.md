# Branch Protection and Development Policy

## Overview

This document outlines the branch protection policies and development guidelines for the HubSpot MCP Extended repository to ensure code quality, security, and collaborative development.

## Branch Protection Rules

### Main Branch Protection

The `main` branch requires manual configuration by repository administrators to ensure production code quality and security.

#### Required Configuration

Repository administrators should configure the following branch protection rules for the `main` branch:

1. **Require Pull Requests Before Merging**
   - Require pull request reviews before merging
   - Require review from code owners (if CODEOWNERS file is present)
   - Dismiss stale reviews when new commits are pushed

2. **Require Status Checks to Pass**
   - Require branches to be up to date before merging
   - Required status checks:
     - `Test & Lint` (CI workflow)
     - `Secret Scan` (gitleaks security scan)
     - `CodeQL` (code scanning)
     - `Security Audit` (npm audit)

3. **Restrict Direct Pushes**
   - Prevent direct pushes to `main` branch
   - Require all changes to go through pull requests
   - Include administrators in restrictions for consistency

4. **Additional Security Measures**
   - Require signed commits (recommended)
   - Require conversation resolution before merging
   - Automatically delete head branches after merge

#### How to Configure Branch Protection

**For Repository Administrators:**

1. Navigate to **Settings** → **Branches** in the GitHub repository
2. Click **Add branch ruleset** or **Add classic branch protection rule**
3. Set **Branch name pattern** to `main`
4. Enable the following options:
   - ✅ Require a pull request before merging
   - ✅ Require status checks to pass before merging
   - ✅ Require branches to be up to date before merging
   - ✅ Required status checks: CI, Secret Scan, CodeQL, Security Audit
   - ✅ Restrict pushes that create files larger than 100 MB
   - ✅ Include administrators
5. Save the branch protection rule

### Development Workflow

1. **Feature Development**
   - Create feature branches from `main`
   - Use descriptive branch names (e.g., `feature/add-contact-sync`, `fix/authentication-error`)
   - Ensure all CI checks pass before requesting review

2. **Pull Request Process**
   - Create pull requests targeting `main`
   - Provide clear description of changes
   - Ensure all automated checks pass:
     - ✅ Tests and linting
     - ✅ Secret scanning (no secrets detected)
     - ✅ CodeQL security analysis
     - ✅ Dependency security audit
   - Address reviewer feedback promptly

3. **Merge Requirements**
   - All required status checks must pass
   - At least one approval from code owners/maintainers
   - No unresolved conversations
   - Branch must be up to date with `main`

## Security Policies

### Secret Management

- No secrets, API keys, or sensitive data in the repository
- All secrets must be stored in environment variables or secure storage
- Gitleaks scan will automatically block merges if secrets are detected
- See [SECURITY.md](./SECURITY.md) for detailed security policies

### Dependency Management

- Dependabot automatically creates PRs for dependency updates
- Security updates should be prioritized and merged promptly
- All dependencies are audited during CI/CD pipeline

## Enforcement

These policies are enforced through:

- **Automated CI/CD pipeline** - All checks must pass
- **Branch protection rules** - Prevents direct pushes and enforces review process
- **Secret scanning** - Blocks commits containing secrets
- **Code quality checks** - Ensures consistent code standards

## Support

For questions about these policies or to request exceptions:

1. Create an issue in the repository
2. Contact the maintainers
3. Refer to [CONTRIBUTING.md](./CONTRIBUTING.md) for development guidelines

---

**Note for Administrators**: After merging this branch, please configure the branch protection rules as outlined above to enforce these policies automatically.
