# Contributing to Tolk-Flow

Thank you for your interest in contributing to Tolk-Flow! This document provides guidelines for contributing to the project.

## Code of Conduct

- Be respectful and inclusive
- Welcome newcomers and help them get started
- Focus on what is best for the community
- Show empathy towards other community members

## How to Contribute

### Reporting Bugs

1. Check if the bug has already been reported in Issues
2. If not, create a new issue with:
   - Clear, descriptive title
   - Steps to reproduce
   - Expected vs actual behavior
   - Your environment (OS, Node version, etc.)
   - Screenshots if applicable

### Suggesting Features

1. Check if the feature has been suggested
2. Open an issue with:
   - Clear description of the feature
   - Use cases and benefits
   - Possible implementation approach

### Pull Requests

1. Fork the repository
2. Create a feature branch: `git checkout -b feature/amazing-feature`
3. Make your changes
4. Write/update tests if applicable
5. Update documentation
6. Commit with clear messages: `git commit -m 'Add amazing feature'`
7. Push to your fork: `git push origin feature/amazing-feature`
8. Open a Pull Request

### Development Setup

```bash
# Clone your fork
git clone https://github.com/your-username/tolk-flow.git
cd tolk-flow

# Install dependencies
npm install

# Build contracts
npm run build:contracts

# Build SDK
npm run build

# Run tests
npm test
```

### Code Style

- Follow TypeScript best practices
- Use meaningful variable and function names
- Comment complex logic
- Keep functions small and focused
- Format code with Prettier before committing

### Testing

- Write tests for new features
- Ensure all tests pass before submitting PR
- Test on both testnet and mainnet when applicable

### Documentation

- Update README.md if needed
- Document new features in docs/
- Add JSDoc comments to public APIs
- Include examples for new functionality

## Project Structure

```
tolk-flow/
├── contracts/      # Tolk smart contracts
├── src/           # TypeScript SDK
├── tests/         # Test suites
├── examples/      # Example applications
└── docs/          # Documentation
```

## Questions?

Feel free to ask questions in:
- GitHub Discussions
- Issues (with "question" label)
- Telegram community

Thank you for contributing! 🚀
