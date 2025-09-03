# Contributing to HubSpot MCP Extended

We welcome contributions to HubSpot MCP Extended! This guide will help you get started with contributing to the project.

## Prerequisites

Before contributing, ensure you have the following installed:

- **Node.js** (v18 or later) and **npm**
- **Docker** and **Docker Compose** (for containerized development)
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

4. **Build the Project**
   ```bash
   npm run build
   ```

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
- No hardcoded secrets or API keys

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
```

## Pull Request Process

### Before Submitting

- [ ] **Create a feature branch** from `main`
- [ ] **Write descriptive commit messages** following our guidelines
- [ ] **Add tests** for new functionality
- [ ] **Update documentation** if needed
- [ ] **Run the full test suite** (`npm test`)
- [ ] **Check code quality** (`npm run lint`)
- [ ] **Format your code** (`npm run format`)
- [ ] **Verify TypeScript compilation** (`npm run build`)
- [ ] **Test with Docker** (`docker compose up --build`)

### PR Checklist

When opening a pull request, ensure:

- [ ] **Clear title and description** explaining the changes
- [ ] **Link to related issues** (use "Fixes #123" or "Closes #123")
- [ ] **Screenshots/recordings** for UI changes (if applicable)
- [ ] **Breaking changes** are clearly documented
- [ ] **Security implications** are considered and documented
- [ ] **Performance impact** is minimal or justified
- [ ] **Backward compatibility** is maintained unless breaking change is necessary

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

## Checklist
- [ ] Code follows style guidelines
- [ ] Self-review completed
- [ ] Tests added/updated
- [ ] Documentation updated
- [ ] No hardcoded secrets
```

## Development Workflow

1. **Create an Issue** - Discuss the change before starting work
2. **Fork the Repository** - Work in your own fork
3. **Create a Feature Branch** - Use descriptive names
4. **Make Changes** - Follow coding standards
5. **Test Thoroughly** - Run all tests and add new ones
6. **Submit PR** - Follow our PR template
7. **Address Feedback** - Collaborate on improvements
8. **Merge** - Maintainers will merge approved PRs

## Code Review Guidelines

As a reviewer, check for:

- **Functionality** - Does it work as intended?
- **Security** - No exposed secrets or vulnerabilities
- **Performance** - Efficient and scalable code
- **Maintainability** - Clean, readable, well-documented
- **Testing** - Adequate test coverage
- **Compatibility** - Works with existing features

## Getting Help

- **GitHub Issues** - For bug reports and feature requests
- **GitHub Discussions** - For questions and community discussion
- **Security Issues** - Email security@calypso.top
- **Documentation** - Check the `/docs` directory

## License

By contributing, you agree that your contributions will be licensed under the MIT License.

---

Thank you for contributing to HubSpot MCP Extended! 🚀
