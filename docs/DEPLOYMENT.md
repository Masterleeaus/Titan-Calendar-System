# Infinite Horizon — Founding Edition deployment

The initial application is a static Vite build. No application server, database server, AI key or paid API is required. User records remain in browser storage. HTTPS is required for secure browser APIs.

## Release gate
Use Node 22. Run `npm ci --no-audit --no-fund` against the committed lockfile. Run `npm test`, `npm run test:integration`, `npm run build` (includes TypeScript checking), and `node scripts/verify-dist.mjs`. Do not deploy if any gate fails. The Production build workflow uploads `infinite-horizon-dist` on success. Keep the generated `third-party-notices.json` with the compiled artifact; it contains verbatim license and notice files from locked packages represented in the emitted runtime modules. Review any separately vendored components and project/artwork distribution rights before public release.

## DirectAdmin hosting
Create a dedicated domain/subdomain with TLS in DirectAdmin. Download the successful build artifact, extract it locally, and verify it from the source checkout with `node scripts/dist-checksums.mjs verify /path/to/extracted/dist`. Upload the contents of `dist/` (not the enclosing folder) to the dedicated site's document root. Retain the SHA256SUMS file and compare the exact deployed files against the trusted release artifact where you can access the uploaded directory. The manifest checks byte integrity and detects extra regular files, not authenticity or signatures. Preserve any existing site and back up its files before replacement. Do not upload source, node_modules or credentials. Vite defaults to root hosting; subdirectory hosting requires a separately configured base.

## Acceptance
Open the HTTPS URL on desktop and mobile. Verify the native date and reflection, month navigation, event create/edit/delete, reload persistence, daily review save and reload, and absence of browser console errors. Check the founding dawn transition and the UTC label on timed appointments. Verify that no personal records are transmitted. Test installation where supported, first online load, offline reload after the shell is ready, and a subsequent version upgrade without mixing old and new assets. The service worker and optional on-device AI have automated checks, but current-release browser installation, offline behavior and actual model availability still require device acceptance. Keep the symbolic/visual founding edition on a separate origin from the React app; do not silently replace one with the other.

## Rollback
Keep the previous static artifact and restore it if smoke tests fail. Do not clear user browser storage; schema compatibility must be checked before rolling back database changes.
