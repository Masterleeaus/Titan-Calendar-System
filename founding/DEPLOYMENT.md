# Founding preview deployment

For the original dependency-free symbolic fallback, publish only `founding/index.html` to a dedicated, owner-approved HTTPS document root. No package installation, database, AI or build is required. Do not overwrite another site's index.

These commands assume a checkout of the already verified HTML-only symbolic release, not current main; the latter requires the complete visual package described below. From that checkout, with the approved empty document root supplied in `DEST`:

```sh
: "${DEST:?Set DEST to the approved dedicated document root}"
test -d "$DEST" && test ! -e "$DEST/index.html" && cp -- founding/index.html "$DEST/index.html"
```

Run `node --test tests/founding-preview.test.mjs` before deployment if Node is available. The test simulates the rendered DOM; it does not substitute for browser verification.

## Visual edition handoff

The artwork-dependent edition requires the local `horizon-art/` files. From a clean checkout run `node scripts/package-founding.mjs`, then `cd dist-founding && sha256sum -c SHA256SUMS`. Hand off the complete packaged directory (HTML, six WebP assets and manifest), not HTML alone. The Founding visual release CI workflow packages these assets and uploads the verified artifact without deploying. Do not promote an incomplete package or use the HTML-only helper for the visual release.

## Acceptance

- Open the actual public HTTPS URL on mobile and desktop. Confirm valid TLS, HTTP 200, no console errors and no third-party network dependencies.
- Before Melbourne civil dawn on 26 December 2026, verify the page says awaiting founding dawn; after dawn verify 01.01.01 and the highlighted first day.
- Confirm 28 visible cells, readable text, keyboard navigation and accurate preview limitations.
- Record public URL, deployment commit, verification time and any failures in #75 and #76. Do not mark deployment complete without this evidence.

The full React application is a separate release track. Keep the preview available until the full replacement passes its acceptance gates.
