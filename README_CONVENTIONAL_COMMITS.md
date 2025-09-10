# Conventional Commits Setup

This repository is configured to enforce [Conventional Commits](https://www.conventionalcommits.org/) specification.

## What are Conventional Commits?

Conventional Commits is a specification for adding human and machine readable meaning to commit messages. The commit message should be structured as follows:

```
<type>[optional scope]: <description>

[optional body]

[optional footer(s)]
```

## Allowed Types

- **feat**: A new feature
- **fix**: A bug fix
- **docs**: Documentation only changes
- **style**: Changes that do not affect the meaning of the code (white-space, formatting, missing semi-colons, etc)
- **refactor**: A code change that neither fixes a bug nor adds a feature
- **perf**: A code change that improves performance
- **test**: Adding missing tests or correcting existing tests
- **chore**: Changes to the build process or auxiliary tools and libraries
- **ci**: Changes to CI configuration files and scripts
- **build**: Changes that affect the build system or external dependencies
- **revert**: Reverts a previous commit

## Examples of Valid Commit Messages

```
feat: add user authentication
fix: resolve database connection issue
docs: update API documentation
style: format code with prettier
refactor: extract user service logic
perf: optimize database queries
test: add unit tests for user service
chore: update dependencies
ci: add GitHub Actions workflow
build: update webpack configuration
```

## How to Use

### Method 1: Interactive Commit (Recommended)

Use the interactive commitizen tool to generate properly formatted commit messages:

```bash
pnpm run commit
```

This will prompt you with questions to generate a conventional commit message.

### Method 2: Manual Commit

You can write commit messages manually, but they must follow the conventional commits format:

```bash
git commit -m "feat: add new feature description"
```

## Validation

Commit messages are automatically validated when you commit. If your commit message doesn't follow the conventional commits format, the commit will be rejected with an error message explaining what's wrong.

## Configuration Files

- `commitlint.config.js` - Commitlint configuration
- `.husky/commit-msg` - Git hook that runs commitlint
- `package.json` - Contains commitizen configuration

## Benefits

- **Automated Changelog Generation**: Tools can automatically generate changelogs from commit messages
- **Semantic Versioning**: Automatically determine version bumps based on commit types
- **Better Collaboration**: Clear, consistent commit messages improve team communication
- **Easier Debugging**: Well-structured commit history makes it easier to track down issues 