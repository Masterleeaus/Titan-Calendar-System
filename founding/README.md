# Founding Preview deployment

For the previously verified HTML-only symbolic fallback, deploy `index.html` alone to a dedicated HTTPS document root at the pinned commit below. Current main needs the complete PWA release including local artwork, manifest, icons, modules and generated service worker; use the complete visual package documented in [DEPLOYMENT.md](DEPLOYMENT.md). The full React application is independent.

## DirectAdmin handoff
1. Create or select the owner-approved dedicated site/subdomain and enable its TLS certificate.
2. Confirm the document root and back up any existing index. Never overwrite another site's root.
3. Download the committed page to a temporary file and inspect it before moving it into place. Use a pinned release commit for reproducibility.
4. Open the public HTTPS URL on desktop and mobile; verify title, native month (28 cells), civil date, dawn label, navigation, no console errors, and no premature Day One. Test refresh. Record URL, release SHA and observed status in #75.
5. If a deployment fails, restore the previous index or use an already authorised HTTPS host/path. Retain the preview until the full build has passed independent acceptance.

Example from the dedicated document root only:

```sh
curl -fL https://raw.githubusercontent.com/Masterleeaus/Titan-Calendar-System/2ff01e1bba1c5af23bc50d3a33196f6837bac3a1/founding/index.html -o index.preview.html
```

This example pins the reviewed commit with successful production and chronology CI runs. Inspect the download; only then rename to index.html after backing up any existing file. Do not substitute a visual-edition SHA in the HTML-only command; use its verified complete package instead. Record the deployed SHA and public URL in #75.

Founding target: 26 December 2026 Melbourne civil dawn; publish ASAP, before 04:15 AEDT where possible. Dawn is approximate. This preview is not the complete application. Do not claim public availability until verified.

## Verified functional release candidate
Production build and chronology tests passed at 2ff01e1bba1c5af23bc50d3a33196f6837bac3a1. Download the `infinite-horizon-dist` artifact from https://github.com/Masterleeaus/Titan-Calendar-System/actions/runs/51813918052 . Deploy the compiled contents to a separate approved HTTPS origin (root-relative asset paths must not be assumed to support `/app/`). Keep the founding page independent. Verify both origins in a browser before linking them. Do not deploy source files or overwrite an unrelated document root.

## Permanent server-pull connection and owner recovery
For the HTML-only pull helper, the `deploy-founding` branch is the only release input. Do not promote a visual edition to this HTML-only helper. Restrict branch updates to authorised maintainers and review the exact commit and CI before promotion. The local helper is installed from a pinned commit and is not automatically replaced by repository changes. Run as a dedicated DirectAdmin hosting user, never root. The helper only publishes the static HTML to its configured document root; it does not execute repository code.

Use the reviewed helper at commit `f5cb4dc7c2b331827b074513ac4fa4fd152887bb` (includes pause support). To pause updates before restoring a previous release, as the hosting user:

```sh
state="$HOME/.local/state/infinite-horizon-founding"
touch "$state/paused"
````
Wait for any current deployment to finish (acquire the existing deployment lock before restoring). Inspect `previous.html` and `previous-sha` in that directory. Restore the previous file using an atomic rename within the dedicated document root while holding the lock. Keep the pause marker until an approved replacement has been promoted and the public URL verified. Remove the marker only when ready to resume updates. Existing helper installations must be explicitly upgraded to the pause-aware version before relying on this control.

A successful cron invocation or recorded SHA is not proof of public accessibility. Verify the actual HTTPS URL and browser rendering; record the deployed SHA and result in #75. Do not store credentials in the repository or chat. For private repositories or additional applications, configure separately scoped read-only credentials and dedicated destinations rather than broad server access.
