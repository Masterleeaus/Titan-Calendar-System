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
For the original dependency-free symbolic fallback, use the previously verified HTML-only release revision, not current main; see [Founding preview deployment](founding/DEPLOYMENT.md). The visual edition on main needs the complete PWA package including local artwork, manifest, icons, modules and generated service worker. From a clean checkout run `node scripts/package-founding.mjs`, then `cd dist-founding && sha256sum -c SHA256SUMS`. Hand off the complete packaged directory, not HTML alone. Do not use the HTML-only helper for the visual edition. Verify the public URL and interactive calendar after the owner-approved deployment.

## Functional Founding Edition deployment
Node 22; run `npm ci`, `npm test`, `npm run test:integration`, `npm run build` and `node scripts/verify-dist.mjs`. Publish the contents of `dist/` to a dedicated HTTPS document root (not the source tree). No database or backend is required. Do not publish if tests/build fail. Browser data is local to the origin; explicit local iCalendar and selected saved-record JSON exports are available. The React app can add records from its own appointment-only and daily-review-only v1 exports, without replacing saved records. For daily reviews, choose a different civil date than any date in the file, close retired app versions, and close previous-lesson panels in other tabs if you do not want restored due lessons appearing there. A changed saved date or retained legacy source blocks the entire import. Full backup/restore and browser download acceptance remain outstanding. Melbourne civil dawn is an approximate reference; additional location acceptance and full holiday overlays remain pending. Use Current native day to refresh after dawn. This is an early founding release, not the complete Individual Media platform.
