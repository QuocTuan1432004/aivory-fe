# Git Commit Message Template

## Main Commit

```bash
git add .
git commit -m "feat: integrate backend API endpoints

- Add API service layer (lib/api.ts)
- Integrate auth endpoints (login, register)
- Integrate dictionary search API
- Integrate chat API
- Integrate grammar check API
- Remove Vercel AI dependency
- Add comprehensive documentation
- Configure environment variables
- Update .gitignore for env files

BREAKING CHANGE: Requires backend server running on port 8000"
```

## Alternative: Separate Commits

### 1. API Service

```bash
git add lib/api.ts
git commit -m "feat(api): add API service layer with auth, dictionary, grammar, and chat endpoints"
```

### 2. Auth Integration

```bash
git add components/auth-form.tsx
git commit -m "feat(auth): integrate backend login and register APIs"
```

### 3. Dictionary Integration

```bash
git add components/dictionary-search.tsx
git commit -m "feat(dictionary): integrate backend search API"
```

### 4. Chat Integration

```bash
git add components/chat-interface.tsx
git commit -m "feat(chat): integrate backend chat API and remove Vercel AI dependency"
```

### 5. Grammar Integration

```bash
git add components/grammar-checker.tsx
git commit -m "feat(grammar): integrate backend grammar check API and remove Vercel AI dependency"
```

### 6. Configuration

```bash
git add .env.local .env.example .gitignore
git commit -m "chore: add environment configuration and update gitignore"
```

### 7. Documentation

```bash
git add *.md
git commit -m "docs: add comprehensive API integration documentation"
```

## Commit Message Conventions

We follow [Conventional Commits](https://www.conventionalcommits.org/)

### Types

- `feat`: New feature
- `fix`: Bug fix
- `docs`: Documentation only
- `style`: Code style (formatting, no code change)
- `refactor`: Code refactoring
- `test`: Adding tests
- `chore`: Maintenance tasks

### Scopes

- `api`: API service layer
- `auth`: Authentication
- `dictionary`: Dictionary features
- `chat`: Chat features
- `grammar`: Grammar features
- `ui`: UI components
- `config`: Configuration

### Examples

```bash
feat(api): add dictionary search endpoint
fix(auth): resolve token expiration issue
docs: update README with API integration guide
refactor(chat): improve error handling
chore(deps): update dependencies
```

## Full Workflow

```bash
# 1. Check status
git status

# 2. Stage all changes
git add .

# 3. Commit with message
git commit -m "feat: integrate backend API endpoints"

# 4. Push to remote
git push origin main

# 5. Create pull request (if applicable)
```

## What's Changed

```diff
+ lib/api.ts                      # API service layer
+ .env.local                       # Environment config
+ .env.example                     # Config template
+ README.md                        # Main documentation
+ QUICK_START.md                   # Quick start guide
+ API_INTEGRATION.md               # Integration guide
+ API_TYPES.md                     # Types reference
+ INTEGRATION_SUMMARY.md           # Summary
+ COMPLETE.md                      # Completion checklist
+ GIT_COMMIT.md                    # This file

~ components/auth-form.tsx         # Integrated API
~ components/chat-interface.tsx    # Integrated API
~ components/grammar-checker.tsx   # Integrated API
~ components/dictionary-search.tsx # Integrated API
~ .gitignore                       # Added .env files
```

## Branch Strategy (Optional)

### Feature Branch

```bash
# Create feature branch
git checkout -b feature/api-integration

# Make changes and commit
git add .
git commit -m "feat: integrate backend APIs"

# Push feature branch
git push origin feature/api-integration

# Create PR to merge into main
```

### Main Branch (Direct)

```bash
# Work on main branch
git add .
git commit -m "feat: integrate backend APIs"
git push origin main
```

## Pre-commit Checklist

- [ ] All files added
- [ ] No sensitive data (tokens, passwords)
- [ ] .env.local NOT included (check .gitignore)
- [ ] Code compiles without errors
- [ ] Tests pass (if applicable)
- [ ] Documentation updated
- [ ] Commit message follows convention

## Post-commit

```bash
# Verify commit
git log --oneline -1

# Verify pushed to remote
git log origin/main --oneline -1

# Create GitHub release (optional)
# Go to GitHub → Releases → Create new release
# Tag: v1.0.0
# Title: "Backend API Integration"
# Description: Copy from INTEGRATION_SUMMARY.md
```

## Tags (Optional)

```bash
# Create tag for this release
git tag -a v1.0.0 -m "Backend API integration complete"

# Push tag
git push origin v1.0.0

# View tags
git tag -l
```

---

**Ready to commit!** 🚀
