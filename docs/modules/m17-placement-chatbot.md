# M17 — Placement Chatbot

Contextual placement assistance via retrieval/knowledge-base-backed chat.

## Example questions it answers
"Am I eligible?", "What companies are currently open?", "What skills do I need?", "How should
I prepare?", "What is the deadline?", "What topics should I study?", "What is missing from my
profile?", "How can I improve my resume?"

## Rules
- Must use trusted platform data through retrieval/knowledge-base (RAG) mechanisms.
- **Must not invent official deadlines or eligibility information** — if information is
  unavailable, say so rather than guessing.

## Constraints (CLAUDE.md)
- Chatbot delegates all generation to `apps/ai` — never constructs prompts inline; prompts are
  versioned files under `apps/ai/app/prompts/chatbot/v{n}.py`.
- Independent lifecycle (sessions/messages) — its own module.
- Truthfulness rule applies: no invented placement information.

## Module mapping
- Backend: `apps/api/src/modules/chatbot/` (sessions/messages)
- AI: `apps/ai/app/{api,services,prompts,schemas}/chatbot/`
- Frontend: `apps/web/features/chatbot/`

## Related modules
- Reads from most other modules via their service interfaces for grounding (jobs, eligibility,
  talent-profile, resumes) — never invents what it can't retrieve

## Full spec
`agents/PLACIVO_SRS_Report.md` § "Module M17 — Placement Chatbot"
