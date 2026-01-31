# Contributing to Quai Explorer

Thank you for your interest in contributing to Quai Explorer! This document provides guidelines for contributing to the project.

## Getting Started

1. Fork the repository
2. Clone your fork locally
3. Install dependencies: `npm install`
4. Copy `.env.example` to `.env.local` and configure your environment
5. Run the development server: `npm run dev`

## Development Workflow

### Before Making Changes

- Check existing issues and PRs to avoid duplicate work
- For large changes, open an issue first to discuss the approach

### Making Changes

1. Create a feature branch: `git checkout -b feature/your-feature-name`
2. Make your changes following the code style guidelines
3. Test your changes locally
4. Run linting: `npm run lint`
5. Run build to ensure it passes: `npm run build`

### Commit Guidelines

We follow conventional commits:

```
type(scope): description

feat(api): add new sync endpoint
fix(ui): resolve block display issue
docs(readme): update deployment steps
```

Types: `feat`, `fix`, `docs`, `style`, `refactor`, `test`, `chore`

### Submitting Changes

1. Push your branch to your fork
2. Open a Pull Request against `main`
3. Fill in the PR template with relevant details
4. Wait for review

## Code Style

- **TypeScript**: Use strict types, avoid `any`
- **React**: Functional components with hooks
- **Imports**: Group by stdlib, third-party, local
- **Error handling**: Use try/catch with specific errors
- **API calls**: Include timeouts and bounded retries

## Project Structure

```
app/
├── api/           # API routes (server-only)
├── (dashboard)/   # Dashboard pages
components/        # Reusable UI components
lib/
├── db/            # Supabase client and types
├── quaiscan/      # Quaiscan API client
supabase/
└── migrations/    # SQL migrations
```

## Testing

- Test API changes with the health endpoint: `/api/health`
- Verify database changes by running migrations in a test Supabase project
- Test the full demo flow before submitting UI changes

## Security

- Never commit secrets or API keys
- Server-only secrets must not be in client components
- Report security issues privately via GitHub Security tab

## Questions?

Open a GitHub issue for questions or discussions.
