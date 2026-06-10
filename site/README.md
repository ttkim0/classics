# Call of Diogenes — landing site

A cinematic, scroll-driven marketing site for the game, modeled on the look &
feel of collabcapitolium.fr (marble palette, Cinzel/Garamond/Pinyon type, Lenis
smooth scroll, GSAP scroll animations).

## Run it

It's a static site — serve the folder with anything:

```bash
# from the call-of-diogenes/ project root
python3 -m http.server 4317 --directory site
# then open http://localhost:4317
```

(There's also a `site` config in `.claude/launch.json` for the preview tool.)

## How it works

- **Loader** → **intro** (the uploaded trailer plays muted as a fullscreen
  background) → click **"Enter with Sound"** and the trailer restarts **with
  audio**, then dissolves into the scrolling site.
- The scrolling experience uses **Lenis** (smooth scroll) + **GSAP ScrollTrigger**
  (parallax, pinned hero/film, reveal-on-scroll). Both load from CDN.
- Section imagery is **frames extracted from the trailer** (`assets/img/`).
- `assets/hero.mp4` is the uploaded trailer; it's reused for the hero background,
  the Film section, and the fullscreen "Watch the Trailer" modal.

## Wiring the "Play" button

Every Play / "Go to game" button is driven by one constant at the top of
`main.js`:

```js
const GAME_URL = "/";   // <- point this at your game build / dev server
```

The game itself is the Vite/React app in this repo (`npm run dev`, port 5273).
Set `GAME_URL` to wherever you host the game (e.g. `"http://localhost:5273"` in
dev, or your deployed URL).

## Files

- `index.html` — markup & section structure
- `styles.css` — all styling (palette in `:root`)
- `main.js` — loader, enter-with-sound flow, smooth scroll, scroll animations,
  nav, Greece/Rome toggle, video modal
- `assets/hero.mp4` — the trailer
- `assets/img/*` — stills pulled from the trailer
- `assets/marble.svg` — subtle marble texture used behind dark/light sections
