# Infinite Horizon — Founding Edition

Personal temporal operating system: scheduling, goals, reflection, accountability, human rhythms and evidence-first daily intelligence. Native chronology is a fixed 364-day year (13×28), with 2026-12-26 = 01.01.01 at local dawn (initial implementation: Melbourne reference). Existing calendars remain interoperable; no observances embedded in native arithmetic; civil holidays are independent overlays. Core works offline without AI.

## Documentation
- [Charter](docs/CHARTER.md)
- [Specification](docs/SPECIFICATION.md)
- [Architecture](docs/ARCHITECTURE.md)
- [Product architecture](docs/PRODUCT-ARCHITECTURE.md)
- [World intelligence](docs/WORLD-INTELLIGENCE.md)
- [Decisions](docs/DECISIONS.md)
- [Roadmap](docs/ROADMAP.md)

Status: implementation and release verification tracked in GitHub issues.

## Design principles
One shared signed chronology; interoperable external calendars; no observances embedded in native arithmetic; civil holidays are independent overlays. Independent personal cycles and solar references never modify canonical dates. Deterministic engines run offline; optional AI proposes typed preference changes with approval and rollback. Preserve source semantics, minority needs, accessibility and reversible integrations. See the charter and specification for governance.

## Delivery
Founding preview first (#76), functional founding edition (#75), then P0 core including basic Individual Media, P1 advanced adapters and optional AI, P2 advanced adaptation. See [roadmap](docs/ROADMAP.md) for active issue ownership.

## Implementation coordination
[Active issue dependency map](docs/IMPLEMENTATION-DEPENDENCIES.md). Independent modules may proceed concurrently; release acceptance requires verified integration.

## Standalone founding preview
Publish `founding/index.html` to the dedicated HTTPS document root. This single file requires no build, dependencies, backend or AI. Verify the public URL and interactive calendar before declaring deployment complete.

## Functional Founding Edition deployment
Node 20+; run `npm install`, `npm test`, `npm run build`. Publish the contents of `dist/` to a dedicated HTTPS document root (not the source tree). No database or backend is required. Do not publish if tests/build fail. Browser data is local to the origin; export/backup capability remains outstanding. Melbourne civil dawn is an approximate reference; other locations and full holiday overlays remain pending. Use Current native day to refresh after dawn. This is an early founding release, not the complete Individual Media platform.
