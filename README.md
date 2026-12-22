# demesne-page

The landing page for [Demesne](https://github.com/Shingi-Michael/demesne-cli), live at
**https://shingi-michael.github.io/demesne-page/**.

Vite + React + TypeScript, Tailwind CSS 4 and Motion.

Every picture of the app is a capture of the real Electron app running a scripted demo; the
page never draws its own version of the interface. `scripts/shoot-site.ts` takes them. Copy it
into `scripts/` of a `demesne-cli` checkout, then:

    bun install && bun scripts/prepare-desktop.ts
    xvfb-run -a -s "-screen 0 1600x1000x24" bun scripts/shoot-site.ts shots threads demesne-light
    # also: look; and with demesne-light: foundry, reach
    RECORD=1 xvfb-run -a -s "-screen 0 2560x1600x24" bun scripts/shoot-site.ts shots site

The last one films the run at the top of the page as `run.mkv` and prints where each step starts;
those times, less what you trim from the front, are `steps` in `Hero.tsx`. Pictures are WebP in
`public/assets`, each with a half-size `-s` file. The highlight boxes in `Threads.tsx` are printed
by the `threads` scene.

```sh
npm install
npm run dev      # http://localhost:5173/demesne-page/
npm run build    # type-check and build to dist/
```

Every push to `main` builds and deploys to GitHub Pages via `.github/workflows/deploy.yml`.
