# demesne-page

The landing page for [Demesne](https://github.com/Shingi-Michael/demesne-cli), live at
**https://shingi-michael.github.io/demesne-page/**.

Vite + React + TypeScript, Tailwind CSS 4 and Motion.

Every picture of the app is a real capture from `demesne-cli/docs/assets` (2560×1600, saved
as WebP into `public/assets`); the page never draws its own imitation of the interface. The
stars and the planet's horizon in the closing section are CSS. When the app's look changes, re-export:

| Page asset | Source in `demesne-cli/docs/assets` |
| --- | --- |
| `demesne-drive.webp` | `demesne-drive.png` (the hero) |
| `demesne-ask.webp` | `demesne-ask.png` (the tour's highlight boxes in `HowItWorks.tsx` are percentages of this picture) |
| `demesne-settings.webp` | `demesne-settings.png` |
| `demesne-drive-sheet.webp` | `demesne-drive.png`, cropped to the Drive sheet |

```sh
npm install
npm run dev      # http://localhost:5173/demesne-page/
npm run build    # type-check and build to dist/
```

Every push to `main` builds and deploys to GitHub Pages via `.github/workflows/deploy.yml`.
