# Security Policy

## Supported Versions

We release patches for security vulnerabilities. Which versions are eligible for security updates:

| Version | Supported          |
| ------- | ------------------ |
| 1.x.x   | :white_check_mark: |
| < 1.0   | :x:                |

## Reporting a Vulnerability

We take security seriously. If you discover a security vulnerability in this project, please report it to us in one of the following ways:

### GitHub Security Advisories (Preferred)

1. Go to the [Security Advisories](https://github.com/calypsoCodex/hubspot-mcp-extended/security/advisories) page
2. Click "Report a vulnerability"
3. Fill out the vulnerability report form with:
   - A description of the vulnerability
   - Steps to reproduce the issue
   - Affected versions
   - Any potential workarounds

### Email Report

Alternatively, you can report security vulnerabilities by email to:

[security@calypso.top](mailto:security@calypso.top)

Please include the following information:

- Description of the vulnerability
- Steps to reproduce
- Affected versions
- Your contact information for follow-up

## Security Response Process

1. **Acknowledgment**: We will acknowledge receipt of your vulnerability report within 48 hours
2. **Assessment**: Our security team will assess the vulnerability within 5 business days
3. **Fix Development**: If confirmed, we will develop and test a fix
4. **Disclosure**: We will coordinate disclosure of the vulnerability with you
5. **Release**: Security fixes will be released as soon as possible

## Secret Management Policy

### Overview

This project enforces strict secret management practices to prevent accidental exposure of sensitive information. All contributors must follow these guidelines to maintain the security integrity of the codebase.

### Prohibited Actions

**NEVER commit the following to version control:**

- `.env` files containing actual credentials
- API keys, tokens, or access credentials
- Database connection strings with real passwords
- Private keys or certificates
- OAuth client secrets
- Any hardcoded sensitive configuration values

### Required Practices

#### 1. Environment Variables

- **Always use environment variables** for sensitive configuration
- Store secrets in `.env` files (automatically git-ignored)
- Use `.env.example` files with placeholder values
- Document required environment variables in README

```bash
# ✅ Correct - Use placeholder values in .env.example
HUBSPOT_ACCESS_TOKEN=your-hubspot-private-app-token-here
DATABASE_URL=your-database-connection-string-here

# ❌ Never commit actual values
# HUBSPOT_ACCESS_TOKEN=pat-na1-11111111-22222222-33333333
```

#### 2. Placeholder Examples

When providing examples in documentation or configuration files:

- Use descriptive placeholders: `your-api-key-here`
- Use example domains: `example.com`, `your-domain.com`
- Use obviously fake data: `username@example.com`
- Use masked patterns: `abc***xyz` for partial examples

#### 3. Secret Managers (Recommended)

For production deployments, use proper secret management:

- **AWS**: AWS Secrets Manager, AWS Systems Manager Parameter Store
- **Azure**: Azure Key Vault
- **Google Cloud**: Google Secret Manager
- **Docker**: Docker Secrets
- **Kubernetes**: Kubernetes Secrets
- **CI/CD**: GitHub Secrets, GitLab CI/CD Variables

#### 4. Local Development

```bash
# 1. Copy the example file
cp .env.example .env

# 2. Edit .env with your actual credentials (never commit this file)
vim .env

# 3. Ensure .env is in .gitignore (it should be already)
echo ".env" >> .gitignore
```

### Pre-commit Protection

This repository uses **gitleaks** via pre-commit hooks to automatically scan for secrets:

- **Automatic scanning**: Runs on every commit attempt
- **Blocks commits**: Prevents accidental secret commits
- **CI/CD integration**: Scans all pull requests
- **Custom patterns**: Configured for common secret types

#### If Gitleaks Detects a Secret

1. **Stop immediately** - Do not force-push or bypass
2. **Review the finding** - Check if it's a real secret
3. **Remove the secret** - Delete from all files and git history
4. **Use environment variables** - Replace with proper configuration
5. **Rotate credentials** - If real secrets were committed, rotate them immediately

#### Legitimate Exceptions

For legitimate exceptions (test fixtures, public examples):

1. Add to `.gitleaks.toml` configuration
2. Document why it's safe
3. Get security review approval

```toml
# .gitleaks.toml - Example exception
[[rules.allowlist]]
description = "Test fixture with fake API key"
regex = '''test-api-key-fake-do-not-use'''
path = '''tests/fixtures/'''
```

### Security Audit Checklist

Before submitting any code:

- [ ] No hardcoded secrets or credentials
- [ ] All sensitive data uses environment variables
- [ ] `.env` file is properly git-ignored
- [ ] Pre-commit hooks pass successfully
- [ ] Documentation uses placeholder examples
- [ ] No real API keys in test files
- [ ] Production secrets use proper secret managers

### Incident Response

If secrets are accidentally committed:

1. **Immediate action**: Rotate all exposed credentials
2. **Clean history**: Remove secrets from git history
3. **Security review**: Assess potential impact
4. **Documentation**: Update security procedures if needed
5. **Team notification**: Inform relevant stakeholders

### Education and Resources

- [OWASP Secret Management Cheat Sheet](https://cheatsheetseries.owasp.org/cheatsheets/Secrets_Management_CheatSheet.html)
- [GitHub Secret Scanning](https://docs.github.com/en/code-security/secret-scanning)
- [GitLeaks Documentation](https://github.com/gitleaks/gitleaks)
- [12-Factor App Configuration](https://12factor.net/config)

## Security Best Practices

When using this project:

- Keep your dependencies up to date
- Never commit API keys or sensitive data to version control
- Use environment variables for configuration
- Enable security scanning in your development workflow
- Regularly audit your HubSpot API permissions
- **Follow the Secret Management Policy above**
- Use pre-commit hooks with gitleaks
- Implement proper secret rotation practices

## Security Features

This project includes:

- Environment variable-based configuration
- No hardcoded API keys or secrets
- Input validation and sanitization
- Error handling to prevent information disclosure
- Security-focused Docker configuration
- **Pre-commit hooks with gitleaks for secret detection**
- **Automated CI/CD security scanning**
- **Comprehensive secret management policies**

## Contact

For general security questions or concerns, contact us at [security@calypso.top](mailto:security@calypso.top)

---

_This security policy is effective as of September 2025 and may be updated periodically._
