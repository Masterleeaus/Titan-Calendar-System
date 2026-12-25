# Implementation dependency map

Current open backlog: 21 issues. Dependencies are implementation prerequisites, not mandatory serial execution; independent modules can proceed concurrently. P1/P2 do not block offline MVP. No issue is complete until verified.

| Issue | Scope | Prerequisites |
|---|---|---|
| #6 | P0 — Native Infinite Horizon calendar grid and accessible converter | #40, #70 |
| #10 | P0 — Offline-first PWA shell | #40, #34 |
| #13 | P1 — Cross-calendar adapters and cultural neutrality | #70, #41 |
| #29 | P0 — Bidirectional reflection, journal and reinforcement | #34, #70 |
| #31 | P0 — Today cockpit and daily planning/reflection | #6, #10, #29, #32, #33, #41, #73 |
| #32 | P0 — Goal hierarchy and commitment ledger | #34, #73 |
| #33 | P0 — Capacity-aware planning and conflict checks | #32, #41 |
| #34 | P0 — Local-first personal data schema, privacy and governance | #40 |
| #35 | P1 — Glanceable widgets and notification controls | #31 |
| #36 | P2 — Adaptive rhythms and preventative planning | #29, #32, #33 |
| #37 | P1 — Optional daily briefing and actionable knowledge | #38, #31, #73 |
| #38 | P1 — Evidence gate and longitudinal claim tracking | #40 |
| #39 | P2 — Permitted briefing source adapters | #37, #38 |
| #40 | P0 — Application foundation, dependency validation and CI | None |
| #41 | P0 — FullCalendar scheduling and recurrence interoperability | #40, #34, #70 |
| #54 | P1 — Optional AI preference and cycle assistance | #34, #73 |
| #55 | P0 — Release acceptance and product validation | #31, #40, #70 |
| #63 | P1 — Astronomical observation overlays and evidence policy | #70 |
| #70 | P0 — Canonical signed chronology, phase mathematics and conformance | #40 |
| #71 | P1 — Solar boundaries and deterministic daylight optimisation | #41, #73 |
| #73 | P0 — Inclusive personalisation and adaptive diversity | #34, #10 |

Foundation audit: root package.json currently exposes node --test only; React/Vite/FullCalendar/Dexie integration and CI cannot be inferred from that file. Verify actual source and test runs before closing #40 or #70. Existing signed chronology prototype must be preserved.
