# ADR 001 — Dominant scheduling foundation

Status: provisionally selected, integration gated by baseline verification.

Consolidated agent findings and direct package manifest inspection: FullCalendar 7.2.0 (MIT, pnpm, lint/build/test CI); DayFlow 3.1.2 (pnpm, Vitest, dedicated Jalali demo); Schedule-X (Vite/Rollup, Vitest/Cypress); React Spectrum 2.21.0-beta.0 (accessibility and internationalized date candidate); React Big Calendar 1.20.0 (MIT, Jest/Playwright).

Select FullCalendar Standard as dominant scheduling dependency, not a complete app or native chronology authority. Use DayFlow selectively for alternative-calendar UI patterns and React Aria for accessibility and calendar adapters. Schedule-X is fallback. Do not merge entire competing libraries. Native Titan engine owns signed chronology, reference coordinate, progression/reflection and observance neutrality.

Gate: verify stable package version, licenses of each dependency, reproducible build, event CRUD, recurrence, timezones, accessibility, diverse outcomes and native calendar grid feasibility. If FullCalendar cannot support native grids, retain it for conventional views only. No donor runtime tests executed yet. Links: https://github.com/fullcalendar/fullcalendar ; https://github.com/dayflow-js/calendar ; https://github.com/adobe/react-spectrum ; https://github.com/schedule-x/schedule-x ; https://github.com/bigcalendar/react-big-calendar . Related issues #14–#17, #21, #24, #27, #28.
