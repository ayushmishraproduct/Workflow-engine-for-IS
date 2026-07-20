# AI Bot Campaign Orchestration Prototype Reference

Jira Epic: ADM-879 — Productionize AI Bot Campaign Orchestration in Admin Portal

## What this reference pack contains

- `01-prototype-overview.png` — Nudge Console module landing page.
- `02-prompt-builder.png` — reusable prompt-block authoring with allow-listed variables and preview.
- `03-workflow-designer.png` — populated 15-node standard loan-funnel workflow, node palette, active state, and catch-all behavior.
- `04-campaign-control.png` — CSV/XLSX campaign upload experience.
- `05-analytics-reports.png` — call KPIs, workflow performance, and consolidated export.
- `06-design-inspiration-node-graph.jpeg` — visual reference for a compact connected-node editor.
- `07-design-inspiration-branching.jpeg` — visual reference for branching and variable-driven workflow authoring.
- `ai-bot-orchestration-prototype-source.zip` — sanitized prototype source; excludes `.env`, local databases, dependencies, build output, and Git metadata.
- `context.txt` — original functional brief and prototype scope.

## Prototype modules

1. Prompt Builder
   - Create and edit named prompt blocks.
   - Insert approved `{{variable}}` tokens.
   - Reject unsupported variables.
   - Preview and reuse prompt blocks inside call nodes.

2. Workflow Designer
   - Visual graph with Filter, Trigger, AND/OR Gate, Delay, Voice Call, WhatsApp, SMS, Email, and Assign Agent nodes.
   - Supports sequential and parallel flows.
   - Most-specific targeting wins; scoped flows may suppress the standard catch-all.
   - Demonstrates a 15-node standard loan journey across multiple application stages.

3. Campaign Control
   - Bulk lead import and manual execution entry points.
   - GILE/stage-based workflow matching.
   - Global call KPIs, workflow-level attempt reporting, and consolidated export.

## Local review instructions

Requirements: Node.js and npm.

```bash
npm install
cp .env.example .env
npm run db:migrate
npm run db:seed
npm run dev
```

Then open:

- `/prompts`
- `/workflows`
- `/campaigns`

## Important prototype limitations

- This is a demo build, not deployable production code.
- The local database is SQLite with seeded sample data.
- Manual call results, transcripts, and intents are simulated.
- There is no durable stage-event consumer, scheduler, queue worker, or dead-letter processing.
- Authentication, Admin Portal RBAC, approval/versioning, and configuration audit history are not implemented.
- XLSX upload is represented in the UI but only CSV is directly parsed in the prototype.
- Analytics definitions are prototype heuristics and require Product/Data sign-off.

The production scope and acceptance criteria are maintained in ADM-879.
