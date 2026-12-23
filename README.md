# demesne-page

The landing page for [Demesne](https://github.com/Shingi-Michael/demesne-cli), live at
**https://shingi-michael.github.io/demesne-page/**.

Vite + React + TypeScript, Tailwind CSS 4 and Motion. (three.js is only for drawing the film.)

The page has the look of the launch film and tells its story in the same order: Saturn, the app, a run, what Foundry
makes, threads, and the planet that becomes the full stop of the mark. Colour comes only from photographs and the app.

- `Hero.tsx` moves back from NASA's Saturn to the one in the app's sky as you scroll. The numbers at its top say where
  Saturn and the composer are in the capture.
- `Run.tsx` and `Footer.tsx` play scenes cut from the film.
- `Phone.tsx` and `storm.ts` are the two things from `scripts/other-weather/foundry` that Foundry opens in the film,
  working on the page.

## Pictures

Every picture of the app is a capture of the real Electron app running a scripted demo; the
page never draws its own version of the interface. `scripts/shoot-site.ts` takes them. Copy it
into `scripts/` of a `demesne-cli` checkout, then:

    bun install && bun scripts/prepare-desktop.ts
    xvfb-run -a -s "-screen 0 1600x1000x24" bun scripts/shoot-site.ts shots threads demesne-light
    # also: look; and with demesne-light: foundry, reach
    # foundry also takes the three whole posters if the screen is 1600x2400
    RECORD=1 xvfb-run -a -s "-screen 0 2560x1600x24" bun scripts/shoot-site.ts shots site

Pictures are WebP in `public/assets`, each with a smaller `-s` file. Those on the page come from the film's stills:

| On the page | From (names in `film.ts`) |
| --- | --- |
| `home`, `home-typed`, `typing` | `home`, `home-typed`, and every second `type-` strip stacked in one picture |
| `allow` | `close-edit` |
| `jobs-1`, `-2`, `-3` | `ribbon-00`, `ribbon-25`, `ribbon-end`, cut to the panel |
| `page-1`, `-2`, `-3` | the page in `thread-work`, `thread-ready`, `thread-asks` |
| `run.mp4`, `end.mp4` | the film's frames 576 to 1295 and 2665 to 3059, drawn at 4K and saved 2560 wide with `-crf 27` |
| `run-s.mp4` | the same run drawn with `TALL=1` |

The project in the captures is `scripts/other-weather`: the site and posters of a made-up exhibition
about storms on other planets. Copy that folder along with the script.

A container without a GPU shows the app's browser at about 8 pictures a second, so the sort animation
in the run is redrawn from the same page at 30, and the flash of the page reloading is left out:

    ffmpeg -ss 0.7 -i shots/run.mkv -q:v 2 tape/%04d.jpg
    node scripts/other-weather/film/sort-frames.mjs sort
    python3 scripts/other-weather/film/smooth.py tape sort 440 401 407   # first moving frame; first and last of the reload

### Photographs

All from NASA's image library, cropped. The ones in `film/sky` fill the screen, so they come from originals wider than the film.

| Picture | NASA id | Credit |
| --- | --- | --- |
| Jupiter, the Great Red Spot | PIA01384 | NASA/JPL |
| Venus, mapped by radar (film) | PIA00104 | NASA/JPL |
| Venus, clouds (demo site) | PIA23791 | NASA/JPL-Caltech |
| Mars, dunes | PIA22512, PIA17573, PIA17919, PIA12289, PIA18244 | NASA/JPL-Caltech/Univ. of Arizona |
| Earth (film) | PIA18033 | NASA |
| Pluto (film) | PIA19952 | NASA/Johns Hopkins University Applied Physics Laboratory/Southwest Research Institute |
| Saturn (film) | PIA06193 | NASA/JPL/Space Science Institute |
| Saturn, the storm at the pole | PIA14944 | NASA/JPL-Caltech/SSI |
| Titan, haze | PIA06160 | NASA/JPL/Space Science Institute |
| Neptune | PIA01492 | NASA/JPL |

Many of the Juno pictures of Jupiter in the same library are not free to use this way. Check the credit
line before adding one.

## The film

`film/` makes the launch film on the page. It opens on the photographs in `film/sky`, then follows one run
in the app: flat and close, in the dark Milky Way theme, with `film/space` behind it. It ends on the ringed
planet in `film/space.ts`: it passes in front of the last page and hides it, draws away, swings round the
bowl of the d and rests as its full stop. `where()` in `film.ts` holds that flight. Nothing is filmed live: `film.ts` can draw
any frame by its number from stills of the app, one for each state of the run. The film has music and no
words. Every cut lands on a beat (100 a minute), so the music can be changed without drawing it again.

The stills are four times the size of the window, too large to keep here. `FILM=1` takes them, in the
`demesne-cli` checkout described above:

    for s in home site threads; do
      FILM=1 DEMESNE_BROWSER_SHARP=4 xvfb-run -a -s "-screen 0 5200x3300x24" bun scripts/shoot-site.ts shots $s
    done
    node scripts/other-weather/film/pages.mjs shots            # the finished pages, full screen
    node scripts/other-weather/film/sort-frames.mjs sort 60 4  # the page sorting itself; copy to shots as sort-000.png and on
    FILM=1 xvfb-run -a -s "-screen 0 6600x4200x24" bun scripts/shoot-site.ts shots build  # Foundry; build-*.png become fbuild-*
    for f in app storm; do node scripts/other-weather/film/foundry-frames.mjs shots $f 4; done  # what it made, in use

What Foundry makes in the film is in `scripts/other-weather/poster` and `scripts/other-weather/foundry`: three posters,
the visitors' app, and Jupiter's clouds to stir. Both of the last two work when you use them.
The model that writes them in the captures is scripted.

Turn them into JPEGs of the same names in `/tmp/stills`. The threads scene takes as many `ribbon-` stills as it
has time for: look for the ones `film.ts` names, or change the names there. Then, with ffmpeg and Playwright:

    npm run dev
    node film/render.mjs out stills 200,900,1700   # look at a few frames first
    node film/render.mjs out                       # all of them; split the range to go faster
    ffmpeg -framerate 60 -i out/%05d.jpg -c:v libx264 -crf 25 -preset medium \
      -pix_fmt yuv420p -vf scale=out_color_matrix=bt709:out_range=tv -colorspace bt709 \
      -color_primaries bt709 -color_trc iec61966-2-1 -movflags +faststart public/assets/film.mp4

For a 4K master, put larger copies of the pictures in one folder (`mars-blue.jpg` and the rest of `film/sky`, 4096 px wide
from the originals above, and `sky.jpg`), take the `site` and `threads` stills with `CLOSE=2` as well (use `close-edit`, and
the `big-ribbon-` stills in place of the small ones), and draw with `PX=2 BIG=that-folder`. The page keeps the 1080p file: the 4K one is many times larger.

`film-s.mp4` is the same at 960 x 540 and `-crf 29`, for phones; `film.webp` is the first frame.

### Music

`film/music/band-groove.m4a` is the finished track, 51 seconds long. A new render has no sound, so put the
track under both files:

    for f in film film-s; do
      ffmpeg -i public/assets/$f.mp4 -i film/music/band-groove.m4a -map 0:v -map 1:a -c copy \
        -movflags +faststart $f.mp4 && mv $f.mp4 public/assets/
    done

It was made with ElevenLabs (Eleven Music and Sound Effects) on a Creator plan. That plan allows commercial
use online, but not in film, television, radio or large games, and not in a music library. See the
[Eleven Music terms](https://elevenlabs.io/eleven-music-model-specific-terms) before using the music anywhere
other than this page.

## Working on it

```sh
npm install
npm run dev      # http://localhost:5173/demesne-page/
npm run build    # type-check and build to dist/
```

Every push to `main` builds and deploys to GitHub Pages via `.github/workflows/deploy.yml`.
