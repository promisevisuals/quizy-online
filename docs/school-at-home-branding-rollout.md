# School at Home branding rollout

## What changed

- The School at Home splash now uses the approved animated artwork, with a CSS loading bar that continues while the client hydrates and completes when the app is ready.
- The School PWA has versioned 180, 192, 512, and maskable 512 pixel icons. The app icon shows the house and open book without words; the splash retains the full logo and Promise Visuals credit.
- The high-resolution square source icon is kept at `design-assets/school-at-home-icon-master.png`; deployed icon files are under `public/icons/`.
- The School manifest keeps the existing `/` app identity, start URL, scope, name, and domain. Existing storage and backend connections are not reset.

## Existing installations

School at Home is installed as a PWA from its existing site. The Android project in this repository is the separate Quizy package, so this change does not modify or produce a School Android APK.

After the website update is deployed, the new splash and interface assets arrive on the next successful online app load. The existing service worker uses network-first requests and does not cache the new image paths. The manifest endpoint is not cached. No service-worker cache purge is needed.

The new icon URLs let browsers detect changed branding. Installed PWA icon refresh is controlled by the browser and Android launcher, so it may happen on a later launch and may prompt the user to review the app update. If a home-screen shortcut continues to show the previous icon, open the installed app online and accept any browser update prompt; reinstalling is not part of this rollout. Browser behavior varies, so automatic icon replacement cannot be guaranteed for every device.

## Review and release

This workspace is an extracted project archive without Git metadata. Changes are prepared locally for review; no branch, pull request, merge, APK, or production deployment has been created. Deploy only after review, using the existing School at Home web deployment and domain.
