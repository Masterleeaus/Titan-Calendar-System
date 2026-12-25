# Founding Preview deployment

Deploy `index.html` alone to a new, dedicated HTTPS document root. No build, database, external assets or API required. The full React application is independent.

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

This example pins the reviewed commit with successful production and chronology CI runs. Inspect the download; only then rename to index.html after backing up any existing file. For later releases, replace the SHA with the exact reviewed commit. Record the deployed SHA and public URL in #75.

Founding target: 26 December 2026 Melbourne civil dawn; publish ASAP, before 04:15 AEDT where possible. Dawn is approximate. This preview is not the complete application. Do not claim public availability until verified.

## Verified functional release candidate
Production build and chronology tests passed at 2ff01e1bba1c5af23bc50d3a33196f6837bac3a1. Download the `infinite-horizon-dist` artifact from https://github.com/Masterleeaus/Titan-Calendar-System/actions/runs/51813918052 . Deploy the compiled contents to a separate approved HTTPS origin (root-relative asset paths must not be assumed to support `/app/`). Keep the founding page independent. Verify both origins in a browser before linking them. Do not deploy source files or overwrite an unrelated document root.
