# FocusFlow AI - Proposed AI Integration

> No external AI provider integration is implemented. The Overview's current task scoring and recommendation widgets use deterministic mock data/client-side logic. Treat this as a future architecture, not a description of a working AI service.

## Use AI only where it adds value

Potentially useful AI work:

- Natural-language daily planning or a conversational coach that can interpret ambiguous user goals.
- Drafting task breakdowns or explaining a personalized recommendation using explicitly selected context.
- Optional language-based summaries of trends already computed by deterministic services.

Prefer deterministic backend logic for:

- Task CRUD, priority filters, due-date urgency, completion, and time estimates.
- Time-block validity, scheduling conflicts, capacity totals, and overload calculations.
- KPI formulas, historical aggregates, auth, authorization, validation, and all persisted mutations.

Do not invoke a model for simple sorting/math or treat model output as authoritative data.

## Proposed provider boundary

Implement a backend-only provider adapter behind an application service, for example:

```text
Authenticated route -> input/context validation -> Coach service
  -> provider-neutral adapter -> provider API
  -> schema/output validation -> response (suggestion only)
```

Keep provider-specific request formats out of controllers and frontend code. Select the provider/model by backend configuration; support timeouts, bounded retries only where safe, rate/usage limits, and provider-independent structured output. Do not add a provider SDK or endpoint until requirements and privacy controls are agreed.

Proposed future environment names (not currently read by the application): `AI_PROVIDER`, `AI_API_KEY`, `AI_MODEL`, and optionally `AI_REQUEST_TIMEOUT_MS`. Keep these server-only, validate at startup when AI is enabled, and never expose them via `VITE_*` variables, API responses, logs, or client bundles. Existing environment variables are documented separately in [PROJECT_CONTEXT.md](./PROJECT_CONTEXT.md).

## Context and output

- Authenticate first and retrieve data using the server-established user ID.
- Build context from the minimum necessary task summaries, schedule, goals, and already-computed aggregates. Exclude password/auth fields, unrelated account data, and other users' records.
- Include explicit date range, timezone, units, and a freshness/source description when relevant. Bound item counts and text lengths; omit sensitive free-text descriptions unless specifically needed and disclosed.
- Validate model responses against a strict schema and allowed actions. Return a suggestion and rationale, not arbitrary executable code, database instructions, or privileged identifiers.
- Require the user to confirm any proposed task/schedule change. Apply confirmed actions through ordinary validated domain services, rechecking ownership, constraints, and current state.

## Failure and fallback behavior

- Set bounded request timeouts; map provider unavailability to an explicit retryable service error (for example `503`), with a stable user-safe message and request correlation ID.
- Do not silently substitute generated-looking or success-shaped output. Clearly distinguish deterministic suggestions from AI-generated output.
- When AI is unavailable, the UI may offer a clearly labeled deterministic next-task rule or ask the user to retry; preserve access to task/planner functionality.
- Avoid automatic retries for non-idempotent operations; never let a provider timeout cause an uncertain mutation.
- Record operational error category/latency without storing prompts, secrets, or sensitive provider payloads by default.

## Privacy and security

- Obtain clear product consent and disclose which personal data is sent to which provider; document retention, region, and provider training/retention terms before rollout.
- Minimize, redact, and bound context; do not send credentials, JWTs, password hashes, secrets, or unrelated user content.
- Treat prompts and model output as untrusted input. Defend against prompt injection by separating instructions from data, limiting tools/actions, and validating every proposed action deterministically.
- Enforce tenant ownership before context assembly; test that cross-user identifiers cannot enter prompt context.
- Keep provider credentials on the server, rotate them through the deployment secret manager, and prevent credential-bearing URLs or payloads from entering logs.
- Provide user-visible fallback, graceful cancellation, and privacy-conscious retention/deletion policies for any conversation history.
