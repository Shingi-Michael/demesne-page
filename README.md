# demesne-page

The landing page for [Demesne](https://github.com/Shingi-Michael/demesne-cli), live at
**https://shingi-michael.github.io/demesne-page/**.

Vite + React + TypeScript, Tailwind CSS 4 and Motion.

Every picture of the app is a capture of the real Electron app running a scripted demo; the
page never draws its own version of the interface. `scripts/shoot-site.ts` takes them. Copy it
into `scripts/` of a `demesne-cli` checkout, then:

    bun install && bun scripts/prepare-desktop.ts
    xvfb-run -a -s "-screen 0 2880x1800x24" bun scripts/shoot-site.ts shots turn     # also: threads, foundry

Save the PNGs as WebP into `public/assets`. The highlight boxes in `Threads.tsx` are
percentages of `threads.webp`, so check them after a retake.

```sh
npm install
npm run dev      # http://localhost:5173/demesne-page/
npm run build    # type-check and build to dist/
```

Every push to `main` builds and deploys to GitHub Pages via `.github/workflows/deploy.yml`.
