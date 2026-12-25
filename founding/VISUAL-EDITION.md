# Celestial visual edition

This edition keeps the existing founding page, chronology and local planner storage intact. The hero and five feature illustrations are optional, self-hosted WebP files. The page remains functional with CSS gradient fallbacks when the image files are absent. No CDN, tracking, paid AI, or new runtime dependencies.

Deploy the reviewed `founding/index.html` and extract the artwork archive in the same approved document root so that the following relative paths exist:

- horizon-art/hero.webp
- horizon-art/calendar.webp
- horizon-art/reflection.webp
- horizon-art/goals.webp
- horizon-art/journey.webp
- horizon-art/media.webp

Store the original optimized artwork under `founding/horizon-art/` in GitHub. Initial transfer of the generated artwork from the local workspace requires a one-time file upload. Subsequent releases use a single repository revision. Run the manual **Founding visual release** GitHub Actions workflow after committing the artwork and completing the development phase. It tests the application, verifies every required WebP and produces one `infinite-horizon-founding-release` artifact with HTML and artwork. Alternatively run `node scripts/package-founding.mjs` from a clean repository checkout; it refuses to package missing or invalid artwork. Deploy only the contents of `dist-founding/` to the public document root, not the full source repository. The existing production application build remains a separate artifact. Do not replace or clear local browser records. Keep the existing automatic pull helper paused until the release branch is explicitly promoted, as it currently copies only index.html.

Acceptance: check the hero and five artwork requests, responsive navigation at 320/768/1440 pixels, keyboard focus, year wheel and date selection, timeline at -364/0/+364, reduced motion, private planner save and reload, and no unexpected requests or console errors. Confirm the dawn label remains correct.

## Installable edition and optional local AI
The complete package now includes its own manifest, 192/512 PNG icons, install guidance, versioned service worker and browser-native on-device assistant. Serve from the approved HTTPS root. Install via browser support (on iOS use Safari's Add to Home Screen where available). After initial successful loading, the shell and artwork are cached; local storage can still be evicted by the OS/browser. Do not install the separate root-scoped React app at the same origin simultaneously: it uses its own worker and data store. Both products use the same opt-in local assistant module; neither sends AI requests to Titan servers. The English-text Prompt API adapter depends on browser/device support and may require a model download; it uses only explicit user text, never auto-applies suggestions. Other local open-weight models and provider integrations remain follow-up work. Browser install/offline and actual model inference require device acceptance testing.\n