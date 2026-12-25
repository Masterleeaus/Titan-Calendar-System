# Infinite Horizon — Founding Edition deployment

The initial application is a static Vite build. No application server, database server, AI key or paid API is required. User records remain in browser storage. HTTPS is required for secure browser APIs.

## Release gate
Use Node 22. Run `npm ci` when a committed lockfile exists; otherwise `npm install --no-audit --no-fund` (provisional, not reproducible). Run `npm test` and `npm run build`. Do not deploy if either fails. The Production build workflow uploads `infinite-horizon-dist` on success.

## DirectAdmin hosting
Create a dedicated domain/subdomain with TLS in DirectAdmin. Download the successful build artifact, extract it locally, and upload the contents of `dist/` (not the enclosing folder) to the dedicated site's document root. Preserve any existing site and back up its files before replacement. Do not upload source, node_modules or credentials. Vite defaults to root hosting; subdirectory hosting requires a separately configured base.

## Acceptance
Open the HTTPS URL on desktop and mobile. Verify the native date and reflection, month navigation, event create/edit/delete, reload persistence, daily review save and reload, and absence of browser console errors. Check the founding dawn transition and the UTC label on timed appointments. Verify that no personal records are transmitted. Do not advertise offline installation until the service worker is implemented and tested.

## Rollback
Keep the previous static artifact and restore it if smoke tests fail. Do not clear user browser storage; schema compatibility must be checked before rolling back database changes.
