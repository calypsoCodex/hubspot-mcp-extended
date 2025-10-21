# Contributing to HubSpot MCP Extended

We welcome contributions to HubSpot MCP Extended! This guide will help you get started with contributing to the project.

**Maintainer**: Juan Pablo Sanchez (Calypso Codex)

## About This Project

This is an independent MCP server implementation built directly from HubSpot's public OpenAPI specifications, providing 106 comprehensive tools for CRM automation. The project is dual-licensed under MIT (for open source use) and a Commercial License (for enterprises requiring support and warranties).

## Prerequisites

Before contributing, ensure you have the following installed:

- **Node.js** (v20 or later) and **npm**
- **Docker** and **Docker Compose** (optional - only for full deployment testing)
- **Git** for version control
- A **HubSpot Developer Account** for testing
- **TypeScript** knowledge (preferred)
- **Claude Desktop** or compatible MCP client for testing

## Development Setup

1. **Fork and Clone**

   ```bash
   git clone https://github.com/YOUR_USERNAME/hubspot-mcp-extended.git
   cd hubspot-mcp-extended
   ```

2. **Install Dependencies**

   ```bash
   npm install
   ```

3. **Environment Configuration**

   ```bash
   cp .env.example .env
   # Edit .env with your HubSpot API credentials
   ```

4. **Quick Development Setup**

   ```bash
   # Fast setup without Docker (recommended for development)
   ./deploy-local.sh
   ```

   **OR** traditional approach:

   ```bash
   npm run build
   ```

## Security Setup (Pre-commit Hooks)

To ensure code security and prevent accidental commits of sensitive information, we use pre-commit hooks with gitleaks:

### Install Pre-commit

```bash
# Install pre-commit (choose one method):

# Option 1: Using pip
pip install pre-commit

# Option 2: Using Homebrew (macOS)
brew install pre-commit

# Option 3: Using Conda
conda install -c conda-forge pre-commit
```

### Setup Pre-commit Hooks

After cloning the repository and installing pre-commit:

```bash
# Install the git hook scripts
pre-commit install

# (Optional) Run against all files to test
pre-commit run --all-files
```

### What the Pre-commit Hook Does

Our `.pre-commit-config.yaml` is configured to:

- **Gitleaks**: Scans for hardcoded secrets, API keys, tokens, and credentials
- **Code Quality**: Checks trailing whitespace, file endings, YAML syntax
- **Large Files**: Prevents committing files larger than 1MB
- **Merge Conflicts**: Detects unresolved merge conflict markers

### If Gitleaks Finds Secrets

If gitleaks detects potential secrets:

1. **Review the findings** - Check if it's a real secret or false positive
2. **Remove real secrets** - Never commit actual credentials
3. **Use environment variables** - Store secrets in .env files (git-ignored)
4. **Use placeholders** - Replace with examples like `your-api-key-here`
5. **Update .gitleaks.toml** - If needed, add legitimate exceptions

### Bypassing Pre-commit (Emergency Only)

```bash
# Only use in emergencies - NOT recommended
git commit --no-verify -m "emergency fix"
```

**Important**: Always investigate and fix security issues rather than bypassing checks.

## NPM Scripts

The project includes several useful scripts:

- `npm run build` - Build TypeScript to JavaScript
- `npm run dev` - Run in development mode with auto-reload
- `npm test` - Run unit tests
- `npm run test:watch` - Run tests in watch mode
- `npm run test:integration` - Run integration tests
- `npm run lint` - Run ESLint to check code quality
- `npm run lint:fix` - Fix ESLint issues automatically
- `npm run format` - Format code with Prettier
- `npm run format:check` - Check if code is properly formatted
- `npm run type-check` - Check TypeScript types
- `npm start` - Start the MCP server

## Code Quality Standards

### Linting Rules

We use ESLint with TypeScript support. Key rules:

- Use TypeScript strict mode
- Prefer `const` over `let` when possible
- No unused variables or imports
- Consistent naming conventions (camelCase for variables, PascalCase for classes)
- Proper error handling with try/catch blocks
- No hardcoded secrets or API keys (enforced by pre-commit hooks)

### Formatting Rules

We use Prettier for code formatting:

- 2 spaces for indentation
- Single quotes for strings
- Trailing commas where valid
- Semicolons required
- Line width: 80 characters
- Tab width: 2

## Testing Guidelines

### Unit Tests

- Write tests for all new functions and classes
- Use Jest as the testing framework
- Aim for >80% code coverage
- Mock external dependencies (HubSpot API calls)
- Test both success and error scenarios

### Integration Tests

- Test complete workflows end-to-end
- Use test HubSpot accounts
- Verify MCP protocol compliance
- Test Docker containerization

### Running Tests

```bash
# Run all tests
npm test

# Run tests with coverage
npm run test:coverage

# Run specific test file
npm test -- --testPathPattern=src/tools/contacts

# Run tests in watch mode
npm run test:watch
```

## Commit Message Guidelines

We follow the [Conventional Commits](https://conventionalcommits.org/) specification:

### Format

```
<type>[optional scope]: <description>

[optional body]

[optional footer(s)]
```

### Types

- `feat`: New feature
- `fix`: Bug fix
- `docs`: Documentation changes
- `style`: Code style changes (formatting, etc.)
- `refactor`: Code refactoring
- `test`: Adding or updating tests
- `chore`: Maintenance tasks
- `ci`: CI/CD changes
- `perf`: Performance improvements
- `security`: Security improvements

### Examples

```bash
feat(contacts): add bulk contact update functionality
fix(api): handle rate limiting correctly
docs(readme): update installation instructions
test(deals): add integration tests for deal creation
chore(deps): update dependencies to latest versions
security(pre-commit): add gitleaks secret scanning
```

## Pull Request Process

### Before Submitting

- [ ] Create a feature branch from main
- [ ] Write descriptive commit messages following our guidelines
- [ ] Add tests for new functionality
- [ ] Update documentation if needed
- [ ] Run the full test suite (`npm test`)
- [ ] Check code quality (`npm run lint`)
- [ ] Format your code (`npm run format`)
- [ ] Verify TypeScript compilation (`npm run build`)
- [ ] Test with Docker (`docker compose up --build`)
- [ ] Ensure pre-commit hooks pass (`pre-commit run --all-files`)

### PR Checklist

When opening a pull request, ensure:

- [ ] Clear title and description explaining the changes
- [ ] Link to related issues (use "Fixes #123" or "Closes #123")
- [ ] Screenshots/recordings for UI changes (if applicable)
- [ ] Breaking changes are clearly documented
- [ ] Security implications are considered and documented
- [ ] Performance impact is minimal or justified
- [ ] Backward compatibility is maintained unless breaking change is necessary

### PR Template

```markdown
## Description

Brief description of changes

## Type of Change

- [ ] Bug fix
- [ ] New feature
- [ ] Breaking change
- [ ] Documentation update
- [ ] Performance improvement
- [ ] Security enhancement

## Testing

- [ ] Unit tests pass
- [ ] Integration tests pass
- [ ] Manual testing completed
- [ ] Docker build successful
- [ ] Pre-commit hooks pass

## Checklist

- [ ] Code follows style guidelines
- [ ] Self-review completed
- [ ] Tests added/updated
- [ ] Documentation updated
- [ ] No hardcoded secrets
- [ ] Gitleaks scan passes
```

## Development Workflow

1. **Create an Issue** - Discuss the change before starting work
2. **Fork the Repository** - Work in your own fork
3. **Create a Feature Branch** - Use descriptive names
4. **Setup Pre-commit** - Install and configure security hooks
5. **Make Changes** - Follow coding standards
6. **Test Thoroughly** - Run all tests and add new ones
7. **Submit PR** - Follow our PR template
8. **Address Feedback** - Collaborate on improvements
9. **Merge** - Maintainers will merge approved PRs

## Code Review Guidelines

As a reviewer, check for:

- **Functionality** - Does it work as intended?
- **Security** - No exposed secrets or vulnerabilities
- **Performance** - Efficient and scalable code
- **Maintainability** - Clean, readable, well-documented
- **Testing** - Adequate test coverage
- **Compatibility** - Works with existing features
- **Pre-commit Compliance** - Security hooks are properly configured

## Getting Help

- **GitHub Issues** - For bug reports and feature requests
- **GitHub Discussions** - For questions and community discussion
- **Security Issues** - Use [GitHub Security Advisories](https://github.com/calypsoCodex/hubspot-mcp-extended/security/advisories)
- **Documentation** - Check the `/docs` directory
- **Commercial License Inquiries** - See [LICENSING.md](LICENSING.md) for contact information

## Tool Regeneration

### When to Regenerate Tools

If HubSpot updates their APIs or you need to add new endpoints, follow these steps to regenerate the complete tool set:

1. **Update HubSpot Specifications**

   ```bash
   rm -rf hubspot-specs
   git clone https://github.com/HubSpot/HubSpot-public-api-spec-collection.git hubspot-specs
   ```

2. **Run Generation Pipeline**

   ```bash
   # Step 1: Combine base specifications
   node scripts/combine-crm-complete.js

   # Step 2: Add extended specifications (includes line items)
   node scripts/combine-crm-extended.js

   # Step 3: Generate tools from combined spec (enhanced version)
   node scripts/generate-tools-from-spec-enhanced.js

   # Step 4: Fix long tool names for Claude Desktop compatibility
   node scripts/fix-long-tool-names.js
   ```

3. **Verify and Test**

   ```bash
   npm run build
   npm run test
   ./deploy.sh --allow-non-main
   ```

4. **Update Documentation**

   ```bash
   # Regenerate tool manifest
   node scripts/generate-tool-manifest.js
   ```

### Current Tool Count

The project currently exposes **106 HubSpot tools** (including comprehensive support for contacts, companies, deals, tickets, quotes, invoices, and line items). If your regeneration produces a different number:

1. Check if HubSpot has added/removed API endpoints
2. Verify all specification files are properly included
3. Ensure line items endpoints are included (added in v1.3.0)
4. Update `deploy.sh` expectations if the count legitimately changed
5. Update all documentation to reflect the new count (README.md, package.json, CHANGELOG.md)

### Testing Tool Changes

After regeneration, always run the complete test suite:

```bash
# Schema and name validation
node test-schemas.js

# Tool call functionality
node test-real-tool-call.js

# URL construction logic
node test-url-construction.js

# Full deployment test
./deploy.sh --allow-non-main
```

## License

By contributing, you agree that your contributions will be licensed under the MIT License. The project is dual-licensed:

- **MIT License** - For open source community use
- **Commercial License** - Optional for enterprises (does not affect your contributions)

See [LICENSING.md](LICENSING.md) for details. Your contributions remain MIT-licensed and available to all users.

---

Thank you for contributing to HubSpot MCP Extended! 🚀

**Questions?** Open a [GitHub Discussion](https://github.com/calypsoCodex/hubspot-mcp-extended/discussions) or check our [documentation](docs/).
