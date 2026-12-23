# demesne-page

The landing page for [Demesne](https://github.com/Shingi-Michael/demesne-cli), live at
**https://shingi-michael.github.io/demesne-page/**.

Vite + React + TypeScript, Tailwind CSS 4, Motion and three.js.

## The 3D scenes

`src/three` draws one canvas between each section's colour and its words. A section marks the
place its scene plays with `useStage(name, state)`; `engine.ts` follows that element on the page
and hands its size to the scene (`hero`, `threads`, `foundry`, `themes`, `logo`). The code loads
after the page does. Every place holds a flat picture too, which is what shows until the scene is
ready, with reduced motion or data saver on, without WebGL, and on machines too slow for it.

`?3d=off` shows the flat page; `?3d=on` skips the speed check.

## Pictures

Every picture of the app is a capture of the real Electron app running a scripted demo; the
page never draws its own version of the interface. `scripts/shoot-site.ts` takes them. Copy it
into `scripts/` of a `demesne-cli` checkout, then:

    bun install && bun scripts/prepare-desktop.ts
    xvfb-run -a -s "-screen 0 1600x1000x24" bun scripts/shoot-site.ts shots threads demesne-light
    # also: look; and with demesne-light: foundry, reach
    # foundry also takes the three whole posters if the screen is 1600x2400
    RECORD=1 xvfb-run -a -s "-screen 0 2560x1600x24" bun scripts/shoot-site.ts shots site

The last one films the run at the top of the page as `run.mkv` and prints where each step starts;
those times, less what you trim from the front, are `steps` in `Hero.tsx`. Pictures are WebP in
`public/assets`, each with a half-size `-s` file. The highlight boxes in `Threads.tsx` are printed
by the `threads` scene.

The project in the captures is `scripts/other-weather`: the site and posters of a made-up exhibition
about storms on other planets. Copy that folder along with the script.

A container without a GPU shows the app's browser at about 8 pictures a second, so the sort animation
in the run is redrawn from the same page at 30, and the flash of the page reloading is left out:

    ffmpeg -ss 0.7 -i shots/run.mkv -q:v 2 tape/%04d.jpg
    node scripts/other-weather/film/sort-frames.mjs sort
    python3 scripts/other-weather/film/smooth.py tape sort 440 401 407   # first moving frame; first and last of the reload

### Photographs

All from NASA's image library, cropped, with a little grain added to the full-screen ones in `film/sky`.

| Picture | NASA id | Credit |
| --- | --- | --- |
| Jupiter, the Great Red Spot | PIA01384 | NASA/JPL |
| Venus | PIA23791 | NASA/JPL-Caltech |
| Mars, dunes | PIA22512, PIA17573, PIA17919, PIA12289 | NASA/JPL-Caltech/Univ. of Arizona |
| Saturn, the storm at the pole | PIA14944 | NASA/JPL-Caltech/SSI |
| Titan, haze | PIA06160 | NASA/JPL/Space Science Institute |
| Neptune | PIA01492 | NASA/JPL |

Many of the Juno pictures of Jupiter in the same library are not free to use this way. Check the credit
line before adding one.

## The film

`film/` makes the launch film on the page. It opens on the photographs in `film/sky`; the rest uses
the same 3D parts and captures as the page. Nothing is filmed live: `film.ts` can draw any frame by its
number, and `score.ts` cuts the recordings in `film/music` to the same beat count and adds the sounds of
the app. To make it again, with ffmpeg
and Playwright installed:

    npm run dev
    mkdir -p /tmp/tape && ffmpeg -i public/assets/run.mp4 -q:v 2 /tmp/tape/%04d.jpg   # or use the tape from above, which is sharper
    node film/render.mjs out stills 200,900,1700   # look at a few frames first
    node film/render.mjs out                       # all of them; split the range to go faster
    node film/render.mjs out sound
    ffmpeg -framerate 60 -i out/%05d.jpg -i out/score.wav -c:v libx264 -crf 27 -preset slow \
      -pix_fmt yuv420p -vf scale=out_color_matrix=bt709:out_range=tv -colorspace bt709 \
      -color_primaries bt709 -color_trc iec61966-2-1 -c:a aac -b:a 192k -shortest \
      -movflags +faststart public/assets/film.mp4

To change only the sound, make `score.wav` and put it in with `-c:v copy` in both files.

`film-s.mp4` is the same at 960 x 540, for phones. `cues` in `Film.tsx` are the film's background
colours, so the top bar can follow them.

### Music

The recordings in `film/music` were made with ElevenLabs (Eleven Music and Sound Effects) on a Creator
plan. `main.mp3` is one take at 100 beats a minute in D; `score.ts` picks its bars and lists where they go.
That plan allows commercial use online, but not in film, television, radio or large games, and not in a
music library. See the [Eleven Music terms](https://elevenlabs.io/eleven-music-model-specific-terms)
before using the music anywhere other than this page.

## Working on it

```sh
npm install
npm run dev      # http://localhost:5173/demesne-page/
npm run build    # type-check and build to dist/
```

Every push to `main` builds and deploys to GitHub Pages via `.github/workflows/deploy.yml`.
