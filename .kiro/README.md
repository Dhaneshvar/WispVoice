# WispVoice Kiro workspace

This directory is intentionally committed at the repository root so the project can be evaluated as a Kiro-assisted build.

## Workspace map

- `steering/` contains the durable product and architecture guidance used when extending the project.
- `specs/wispvoice/` contains the product specification and acceptance criteria for the current prototype.
- `hooks/` describes the repeatable automation patterns used during implementation.

## Skeleton Crew: two applications

WispVoice is deliberately split into two independently runnable applications:

1. `Frontend/` — React + TypeScript + Vite accessibility workspace served on port 8080.
2. `Backend/` — Flask + Python API and optional native GhostCursor controller.

The browser app can run with local fallback behavior. The backend adds AI sentence assistance, drawing identification, and Twilio caregiver notifications. `ghost_cursor.py` is optional when desktop-wide native cursor control is needed.

Never place API keys in this directory. Local secrets belong in `Backend/.env`, which is ignored by Git.
