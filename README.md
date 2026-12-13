<p align="center"><img src="docs/logo.svg" width="110" alt="Chakshit Portfolio logo"></p>

# Chakshit Gaur: portfolio

[![Checks](https://github.com/ChakshitGaur/chakshit-portfolio/actions/workflows/checks.yml/badge.svg)](https://github.com/ChakshitGaur/chakshit-portfolio/actions/workflows/checks.yml)

My personal portfolio, written in plain HTML, CSS and JavaScript with no frameworks, build step or installs.

**Live site:** https://chakshitgaur.github.io/chakshit-portfolio/

## What it does

- **Data-driven page.** All links and the main text of each section live in `content.js`; `script.js` builds the page from it.
- **Live API card.** The top of the page shows a Django REST Framework-style `GET /api/chakshit/` response, with tabs for me, projects, skills and experience.
- **Projects.** Cards stack as you scroll on larger screens. Phones show three first, with a button for the rest.
- **Skills.** Each skill card opens a popup with its full list and highlights the projects that match.
- **Contact.** "Send me an email" offers the default mail app, Gmail, Outlook, Yahoo Mail or copying the address. No form and no server.
- **Light and dark themes.** Follows the system setting and remembers your choice.
- **Accessibility.** Skip link, keyboard focus outlines, and animations switched off for people who prefer reduced motion. A plain-HTML version of the content shows without JavaScript.
- **Printing.** Printing or saving as PDF shows the content in light colours.
- **Self-hosted fonts.** No requests to Google Fonts.

## Run it

Open `index.html`, or serve the folder:

```bash
python -m http.server 8000
```

Then visit http://localhost:8000.

## Tests

```bash
node tests/check.js            # content, links, assets and page structure
node tests/check.js --online   # also checks that external links respond
```

GitHub Actions runs the syntax checks and `node tests/check.js` on Node 20 and 22 for every pull request and every push to `main`.

## Edit it

Most changes only need `content.js`:

| What | Key in `content.js` |
|---|---|
| Headline and rotating words | `hero` |
| About text and the "How I work" steps | `about`, `howIWork` |
| Figures under the top section | `stats` |
| Roles | `experience` |
| Projects | `projects` |
| Skill cards and grouped skill lists | `core`, `skills` |
| Email, LinkedIn and GitHub | `links` |

Templates for new entries are in a comment at the bottom of `content.js`. Text written as `[[ ... ]]` is a placeholder: hidden on the public page, and shown with a dashed outline at `index.html?preview`.

Also worth knowing:

- When you add or rename a role or project, update the no-JavaScript text in `index.html` as well. The tests check this.
- When you change a CSS or JavaScript file, bump its `?v=` number in `index.html` so visitors don't get a cached copy.

## Files

| File | What it is |
|---|---|
| `index.html`, `404.html` | Page structure and the not-found page |
| `styles.css` | Light and dark themes, layout and print styles |
| `content.js` | Links and the main text |
| `script.js` | Builds the page and runs the effects |
| `hero-api.js`, `hero-dots.js`, `hero-gradient.js` | The API card, dot grid and WebGL gradient at the top |
| `assets/` | Resume PDF, project screenshots and logos, fonts |
| `tests/check.js` | Structural checks |

The site is published by GitHub Pages from the `main` branch.

## Credits

Inter Tight and JetBrains Mono are used under the SIL Open Font License; the licence files are in `assets/fonts`.
