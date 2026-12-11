<p align="center"><img src="docs/logo.svg" width="110" alt="Chakshit Portfolio logo"></p>

# Chakshit Gaur: portfolio

[![Checks](https://github.com/ChakshitGaur/chakshit-portfolio/actions/workflows/checks.yml/badge.svg)](https://github.com/ChakshitGaur/chakshit-portfolio/actions/workflows/checks.yml)

Plain HTML/CSS/JS. No build step, no installs.

## Open it
Double-click `index.html`, or run `python -m http.server 8000` in this folder and visit http://localhost:8000.
(Inter Tight and JetBrains Mono are self-hosted in `assets/fonts` under the SIL Open Font License, so the page makes no request to Google Fonts.)

## Edit it
Everything you change lives in **`content.js`**.

- `[[ ... ]]` = placeholder. On the public page placeholders are **hidden**.
- Open `index.html?preview` to see them with dashed orange outlines.
- There are no placeholders at the moment, so the page shows only real content. Copy blocks from the TEMPLATES comment at the bottom of `content.js` to add more.

| What | Where in `content.js` |
|---|---|
| Hero headline, accent words, scrambling words | `hero` |
| "How I work" list in About (from the Experience bullets) | `howIWork` |
| Five headline skills with a proof line each | `core` |
| All skills, in groups | `skills` |
| What you did since June 2024 | first item in `experience` |
| LinkedIn / GitHub URLs, email | `links` |
| Projects (card art is `visual`: scatter, graph or bars) | `projects` |
| Count-up numbers | `stats` |

Only add numbers and claims that are true.

## Extras built in
- **Hero:** a live API card beside the headline (a Django REST Framework-style `GET /api/chakshit/` response with tabs for projects, skills and experience, all built from `content.js`), headline letters that get bolder near the cursor, and a dot grid that bends toward the cursor and ripples on click. Also: a slow, interactive WebGL gradient behind the headline that leans toward the cursor (`hero-gradient.js`; colours are the `--g-a`, `--g-b`, `--g-c` and `--g-strength` tokens in `styles.css`). It pauses off-screen, shows one still frame for reduced motion, and the hero falls back to its plain look without WebGL. Also a calm, centred headline with rotating words, two buttons, count-up stats and a slow skills ticker.
- **How I work in About:** four numbered steps beside the About text (edit `howIWork` in `content.js`).
- **Email:** the address is a normal email link (opens the visitor's own mail app, with a subject filled in), and a "Copy email" button sits next to it for visitors with no mail app. No third-party service is involved.
- **Light/dark theme:** follows the visitor's system setting; the moon/sun button switches and remembers it.
- **Motion:** word-by-word headline reveals, a scroll-driven skills band, a sliding nav highlight, parallax on the outlined numbers, project artwork that draws itself in, stacked project cards that pin under the nav and slide over each other as you scroll (on screens at least 900×600; a plain list otherwise), spotlight glow and tilt on cards, magnetic buttons, a cursor follower, a back-to-top button with a progress ring, confetti on "Copy email", a hidden Konami-code easter egg, and an animated highlighter for phrases wrapped in `**double asterisks**` in the `about` text.
- **Accessibility:** a "Skip to content" link, keyboard focus outlines, and everything animated switches off for visitors who prefer reduced motion. Cursor effects are desktop-only.
## Files
- `index.html`: page structure
- `styles.css`: light editorial theme and layout
- `content.js`: all your text and links
- `script.js`: builds the page and runs the effects
- `hero-gradient.js`: the hero's WebGL gradient
- `hero-api.js`: the live API card in the hero (its JSON is built from `content.js`)
- `hero-dots.js`: the interactive dot grid behind the hero
- `assets/ChakshitGaurResume.pdf`: copy of your resume for the Resume buttons (replace this file when your resume changes)
- `tests/check.js`: checks content, links and rendering; run `node tests/check.js`
