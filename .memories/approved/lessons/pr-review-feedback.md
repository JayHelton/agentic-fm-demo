---
id: lessons.pr-review-feedback
type: pr_review_feedback
status: approved
scope: repo
repo: agentic-fm-demo
confidence: medium
owner: platform
last_reviewed: 2026-07-04
---

# PR Review Feedback (distilled)

Durable lessons distilled from reviewer comments. Raw comments land in
`.memories/inbox/pr-feedback/`; only reviewed, recurring themes are promoted here.

## Keep the API app dataset-injectable
Reviewers repeatedly asked that new endpoints be added to `createApp(dataset)`
and tested against an injected dataset, not by reading disk in tests. Do not add
route handlers that read files directly.

## Reuse `@demo/shared` formatting in the UI
Frontend PRs that re-implemented number formatting were asked to use
`formatCount` / `formatShare` from `@demo/shared` instead. Keep presentation
formatting shared where the semantics match.

## Preserve the ETL fixtures fallback
A PR that dropped the try/catch fallback in `loadResource` broke API cold-start
and CI. Reviewers require the offline fixtures fallback to remain.
