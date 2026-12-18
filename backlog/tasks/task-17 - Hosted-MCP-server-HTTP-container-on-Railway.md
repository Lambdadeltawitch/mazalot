---
id: TASK-17
title: Hosted MCP server (HTTP + container on Railway)
status: Deferred
assignee: []
created_date: '2026-12-17T18:28:59Z'
updated_date: '2026-12-18T07:10:00Z'
labels:
  - mcp
  - deferred
dependencies:
  - TASK-5
priority: medium
ordinal: 17000
trigger: 'after:2027-03-18'
trigger_note: 'event:Tzurot''s tool loop (tzurot TASK-1347) can run a tool in dev — convert to task:tzurot:TASK-1347 done when that task exists in the tzurot store (absent on origin, checked 2026-12-18)'
---

## Description

<!-- SECTION:DESCRIPTION:BEGIN -->
The hosted variant of the MCP server (TASK-5 is the local stdio server): HTTP mode plus a container, meant to run as its own private Railway service, offering natal, transits and the reports (TASK-6, TASK-7) as tools. Deferred; trigger: after:2027-03-18 dated review backstop (fleet-checked), event note: Tzurot's tool loop (tzurot TASK-1347) can run a tool in dev — convert to task:tzurot:TASK-1347 done when that task exists in the tzurot store (absent on origin, checked 2026-12-18) — until then no client can call it (Deck checked origin/develop 12-17: no tool-calling code), and Chats already runs the command-line scripts. Carries the licence criteria that apply to a served service: Tzurot talks to the server only as a separate program and never imports Mazalot code (Tzurot is MIT); if people other than the owner can use the served tools, the service offers them the source of the running version (AGPL section 13). Constraints carry over from TASK-5: birth data as arguments only, never stored or logged; errors never echo birth data; single worker or a lock (pyswisseph thread safety unverified); structured facts, not interpretation.
<!-- SECTION:DESCRIPTION:END -->
