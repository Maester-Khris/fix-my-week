# ReBound

Fell behind? Rebound.

**Live demo:** https://ai-productivity-three.vercel.app

## What it is

ReBound is a goal-tracking app with an AI agent that helps you get back on track. When you miss sessions toward a goal, the agent reads your progress, finds people with similar goals, and proposes a new schedule with the reasons for each change. Nothing changes until you approve it.

Try the demo: tap **Try it**. No sign-up is needed. You get a demo goal with missed sessions, and you can walk through the agent's check-in and approve a new plan.

## Use cases

- Restarting a habit or study plan after a rough week.
- Seeing how people with similar goals adjusted their schedules.
- Reviewing an AI-suggested plan before anything changes.

## Community benefit

The intent is to make getting back on track less about guilt and more about a concrete next step that the user chooses. We have not measured whether it helps anyone yet.

## How it works

- The agent is a single LangGraph workflow with Postgres checkpoints, so a check-in can pause and resume.
- Peer matching compares goal embeddings with pgvector in Supabase Postgres. The peers are 50 fictional profiles that are seeded into the database. The demo history is seeded too.
- OpenAI models power the agent and the embeddings.
- The frontend is React, Vite, TypeScript and Tailwind on Vercel. The API is Python FastAPI on Railway.
- Row-level security is enabled in the database.
- The calendar has day, week and month views, and the check-in shows each agent step as it runs.

## Run locally

Frontend (runs on built-in mock data when no backend URL is set):

```bash
cd webapp
npm install
npm run dev
```

Backend: set your database connection string and your model provider key in the environment, then:

```bash
cd backend
pip install -r requirements.txt
uvicorn main:app --reload
```

Point the frontend at the backend with the API URL variable listed in `webapp/.env.example`.

## Status

**Works today**
- Try it demo flow with no sign-up.
- Agent check-in with step-by-step display and approve-to-apply.
- Peer matching over the 50 seeded fictional profiles.
- Calendar day, week and month views.

**Preview only** (saved in the browser, not on the server)
- Extra goals, rep and step trackers, reminders, profile, and integrations.

**Not built yet**
- Google sign-in and Google Calendar sync.
- SMS reminders.
- Free-text chat with the agent.
- Loading previous chats.

Planning backlog: [docs/product-backlog.md](docs/product-backlog.md).

## Hackathon

Built at Supabase Builder Day x Codex Community, Toronto, December 10, 2026.
