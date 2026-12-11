# Kapaleswara Kshetram website

Website for Sree Kapaleswara Kshetram, Azhchavattam, Mankavu, Kozhikode. It covers darshan timings, vazhipadu, festivals, notices and the tale of Kapaleswara, in Malayalam and English.

It is a static site: plain HTML, CSS and JavaScript, with no build step.

## Run it locally

From the project folder:

```
py -3 -m http.server 8000
```

Then open http://localhost:8000. The admin page is at http://localhost:8000/admin.html.

## Files

| Path | What it holds |
|------|---------------|
| `index.html` | Page structure for every section |
| `content.js` | All site text and data (`window.SITE_DEFAULT`), in both languages |
| `admin.html` | Committee editor for that content |
| `assets/site.js` | Rendering, language switch, scroll scenes, popup, intro doors |
| `assets/site.css` | All styles, including the phone and tablet layouts |
| `assets/fog.js`, `assets/snow.js` | Background fog and snow canvases |
| `assets/vendor/` | GSAP, ScrollTrigger and Lenis (smooth scroll) |
| `assets/img/`, `assets/fonts/` | Paintings, photos, QR codes and Malayalam fonts |
| `previews/` | Earlier design directions, kept for reference |

## Editing content

Text lives in `content.js`. Most fields have an `ml` and an `en` value. Fields marked as drafts show a "sample" note on the site until the committee confirms them.

The admin page (demo PIN 1008) saves edits to the browser's localStorage under `kk-content`. Saved edits only show in that browser and override `content.js` there. To make a change permanent for everyone, edit `content.js`. Use "Reset" in admin to drop the saved copy.

## How parts of the page behave

- **Language.** The മല / EN switch appears in the menu bar, on the opening doors and in the popup. The choice is remembered in localStorage (`kk-lang`).
- **Opening doors.** These show once per browser session. Ringing the bell plays a synthesised bell sound; there is no audio file. Without a click, the doors open on their own after about 5 seconds, silently.
- **The tale.** The section is pinned while you scroll through it. One wheel gesture or one swipe moves exactly one scene, and the ▲ ▼ buttons do the same. Past the first or last scene, the page scrolls on as usual. This works through Lenis's `virtualScroll` hook (`kStep` in `site.js`).
- **Popup.** It shows one appeal or event once per popup id (`kk-pop` in localStorage), a few seconds after the doors open.
- **Reduced motion.** If the visitor's device asks for reduced motion, the pinned scenes become a plain scrolling page and the arrows are hidden.
