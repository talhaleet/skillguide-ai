# Contributing to SkillGuide AI

## Branching Strategy
- `main`: Stable, verified releases.
- `develop`: Active integration branch.
- `feature/<name>`: New features (branched from `develop`).
- `fix/<name>`: Bug fixes.

## Commit Convention
Use Conventional Commits:
- `feat:` New feature
- `fix:` Bug fix
- `docs:` Documentation and HCI artefacts
- `refactor:` Code restructuring without behaviour change
- `test:` Automated tests
- `chore:` Maintenance and tooling

## Security & Quality Checklist
1. Never commit `.env` files, API keys, or database credentials.
2. Run backend tests before merging: `cd backend && .\.venv\Scripts\python.exe -m pytest -v`.
3. Run frontend type-check & build: `cd frontend && npm run build`.
4. Keep business logic in `backend/app/services/`, never in React components or FastAPI route handlers.
5. Never fabricate user research or usability evaluation data.
