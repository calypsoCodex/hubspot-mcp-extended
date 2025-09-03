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

## Security Best Practices

When using this project:

- Keep your dependencies up to date
- Never commit API keys or sensitive data to version control
- Use environment variables for configuration
- Enable security scanning in your development workflow
- Regularly audit your HubSpot API permissions

## Security Features

This project includes:

- Environment variable-based configuration
- No hardcoded API keys or secrets
- Input validation and sanitization
- Error handling to prevent information disclosure
- Security-focused Docker configuration

## Contact

For general security questions or concerns, contact us at [security@calypso.top](mailto:security@calypso.top)

---

_This security policy is effective as of September 2025 and may be updated periodically._
