# Solo Traveller App Companion — Hackathon Project

## Team
5-person team | PRD locked by 11:00 | First build by lunch | Present at 3:30pm

## Structure
- `frontend/` — Next.js (TypeScript + Tailwind) app
- `backend/` — Express (TypeScript) API, including Claude API integration
- `docs/PRD.md` — Product Requirements Document (source of truth for scope)
- `docs/presentation.html` — pitch deck (HTML slides)

## Getting started

### Frontend
```bash
cd frontend
npm install
npm run dev
```

### Backend
```bash
cd backend
npm install
cp .env.example .env   # add your ANTHROPIC_API_KEY
npm run dev
```

## Workflow
- Branch per person/feature: `git checkout -b feature/<name>`
- Small, frequent commits. Pull before you push.
- Sync every 30–45 min to avoid drift from the PRD.
- Scope lives in `docs/PRD.md` — if it's not in there, it's not in scope for today.
