# Stack Tower — GitHub Pages package

Ready-to-publish copy of the frozen playtest build. The game itself is unchanged
(all crew art, fonts and code are inside index.html); this package only adds the
proper install layer at the site root: manifest.webmanifest, sw.js (offline
after first load) and icons/.

## Publish (about 3 minutes, once)
1. Sign in to GitHub (create a free account if needed).
2. New repository -> name it e.g. stack-tower -> Public -> Create.
3. On the repo page: Add file -> Upload files -> drag in EVERYTHING in this
   folder (index.html, manifest.webmanifest, sw.js, .nojekyll, icons/) -> Commit.
4. Settings -> Pages -> Build and deployment: Deploy from a branch ->
   Branch: main, folder: / (root) -> Save.
5. Wait ~1 minute. Your game URL is https://<username>.github.io/stack-tower/
6. On iPhone: open that URL in Safari -> Share -> Add to Home Screen -> Add.
   "Stack Tower" installs full-screen, works offline after first load, and
   saves progress on the device.

## Updating later
Replace index.html in the repo (and bump the CACHE name in sw.js) — the URL and
the home-screen icon stay the same, and the on-device save carries over.
