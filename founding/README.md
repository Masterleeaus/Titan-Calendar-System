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
curl -fL https://raw.githubusercontent.com/Masterleeaus/Titan-Calendar-System/4905bc69525e8007e7ec9a9d2dfb8bd9b334f2b7/founding/index.html -o index.preview.html
```

Prefer the latest reviewed commit rather than this historical example (subsequent commits improve pre-dawn display). Inspect the download; only then rename to index.html after backing up any existing file. Do not use the historical example as the final release without reviewing subsequent fixes.

Founding target: 26 December 2026 Melbourne civil dawn; publish ASAP, before 04:15 AEDT where possible. Dawn is approximate. This preview is not the complete application. Do not claim public availability until verified.
