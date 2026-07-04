---
id: inbox.proposed-lesson.frontend-loading-state
type: proposed_lesson
status: inbox
scope: repo
repo: agentic-fm-demo
confidence: low
owner: unassigned
last_reviewed: 2026-07-04
---

# (CANDIDATE) Frontend should always render a loading + error state

> This is an EXAMPLE candidate memory living in `inbox/`. It is NOT approved and
> must not be treated as truth. A reviewer decides whether to distill it into
> `.memories/approved/lessons/` in a pull request, then delete/deprecate this file.

## Observation
An agent run added a data fetch in `apps/frontend/src/App.tsx` without a loading
or error branch, so the dashboard flashed empty and swallowed API errors.

## Proposed durable lesson
Every component that fetches from the API must model three states
(loading / error / ready) explicitly.

## Should this be promoted?
- [ ] No
- [ ] Yes, to lessons/agent-mistakes
- [ ] Yes, to lessons/pr-review-feedback
- [ ] Yes, to repos/agentic-fm-demo/repo-conventions
