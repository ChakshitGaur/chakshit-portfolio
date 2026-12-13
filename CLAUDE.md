# Project notes for Claude (and for future me)

Chakshit Gaur's personal portfolio. Plain HTML, CSS and JS: no build step, no installs.
Live site: https://chakshitgaur.github.io/chakshit-portfolio/ (GitHub Pages, served from `main`, root folder).
`README.md` explains the basics but is partly out of date; this file is the current source of truth.

## Working rules (important)
- **Never commit or push to `main`.** Make a branch, push it, open a pull request, and let the owner merge. Merging to `main` publishes the site within about a minute.
- **Do not push or open a PR until the owner asks.** Commit locally, report, and wait.
- **Only write facts that are true** (from the resume, the project READMEs, or things the owner has confirmed). Never invent numbers, skills, employers or results. For anything uncertain, ask. Add skills only when the owner says they use them.
- When the owner wants to see something first ("map it out", "show me"), show a visual or a plan and wait for approval before building.
- The stealth startup is described deliberately vaguely. Do not add product or client details beyond what `content.js` already says.

## Files
| File | What it does |
|---|---|
| `index.html` | Page structure and asset links (carry `?v=` numbers, see below) |
| `content.js` | **All text and links.** Sections: `hero`, `howIWork`, `stack`, `core`, `links`, `resumeFile`, `updated`, `about`, `stats`, `experience`, `projects`, `skills` |
| `script.js` | Builds every section from `content.js` and runs the effects |
| `styles.css` | Light and dark editorial theme |
| `hero-api.js`, `hero-dots.js`, `hero-gradient.js` | Hero effects (API card, dot grid, WebGL gradient) |
| `assets/ChakshitGaurResume.pdf` | The resume served by the Resume buttons |
| `assets/fonts/` | Self-hosted Inter Tight and JetBrains Mono (latin subset, variable woff2) with their SIL OFL licence files. `@font-face` rules are at the top of `styles.css` and inline in `404.html`. Do not add Google Fonts links back; `node tests/check.js` fails if you do |
| `tests/check.js` | Structural checks: `node tests/check.js` |

## Page order
Hero (with a thin skills ticker) → About → Experience → Projects → a big outlined skills band → Skills → Contact. Sections are numbered 01 to 04 in `index.html` and the nav follows the same order.

## How things work
- **Skills data.** `core` has five cards. Each has `name`, `icon`, `tagline` (the generic line shown on the card), `match` (words compared with project tags for the hover highlight) and `skills` (the list shown in the popup when a card is clicked). `skills` holds grouped lists. `stack` is the short list used by the hero API card.
- **Running bars.** Both the thin ticker and the big outlined band show every skill, de-duplicated from `core[].skills` and the grouped `skills` lists. The band moves with scroll and also drifts slowly (CSS `translate` animation, about 70px per second).
- **Experience.** A timeline: a line down the left fills as you scroll (`--tp`, a scaleY transform) and each role's node lights when the line reaches it (class `lit`, set in `script.js`); the current role (period contains "Present") gets a NOW pill. Date column on the left, role, company line (`org`, `type`, `location`) and bullets on the right. With reduced motion everything shows lit. Hidden `tags` on a role only feed the skill-card hover highlight. **Every bullet is written to wrap to two lines with the second line 90 to 97% full at desktop widths**, because the bullet column is about 928px wide (container 1180px, minus the timeline gutter 38px, row padding 36px, date column 150px and its 28px gap). If you edit bullet text, or the column width, re-measure the fill (character count around 235, then check in the browser).
- **Referrer on project links.** Every external link is `rel="noopener noreferrer"` except each project's GitHub link, which is `rel="noopener"` with `referrerpolicy="origin"` (the `keepReferrer` argument of `link()` in `script.js`). That way GitHub's Insights > Traffic > Referring sites on each repo lists this portfolio, which shows how many visitors clicked through to the code. Only the site address is sent, never the page. Keep other links on `noreferrer`.
- **Phone menu.** The menu button toggles it; a link tap, Escape (focus returns to the button) or a tap anywhere outside the header closes it.
- **Email.** "Send me an email" opens a dialog: default mail app, or a mail service (Gmail, Outlook, Yahoo Mail), or copy the address. The subject is `SUBJECT` in `script.js`.
- **Resume buttons.** They open the PDF in a new tab (browser viewer with print and download). The PDF's header links are `mailto:`, `tel:`, LinkedIn and GitHub; phone viewers often ignore `mailto:` and `tel:`.
- **How I work.** Under the About text: four step cards from `howIWork` (each has `title`, `text` and an `icon`: users, layers, refresh or book) on one rail, plus the small `howIWorkNote` line. Two modes, picked by the layout. Cards in a row (760px and wider, a container query): a glowing point glides from step to step on a timer (ease-in-out, a pause at each), lights the current card, fades out after the last step and starts again; hovering with a mouse glides to a card and holds; a tap (touch or pen) glides to it and holds for 6 seconds, then the tour carries on. Hover looks are limited to real pointers (`@media (hover: hover) and (pointer: fine)`) so a tap never leaves a card stuck in a hover look. A phone in "Desktop site" mode gets this row layout on a touch screen. Narrower (phones, small tablets): a vertical timeline whose line follows the page as you scroll; a step lights up as soon as its dot passes 62% of the screen height (`HOW_READ_LINE`), and only the line's movement is eased. The timer pauses when the section is off screen; with reduced motion everything is shown at once. Both modes draw with transforms only (`scaleX/scaleY` for the line, `translate3d` for the glowing point), and the shadow under the current card is a separate layer that only fades, so there is no layout work or blurred-shadow animation per frame; keep it that way (phones are the weak spot). Colours come only from the theme variables.
- **Project card colours.** Every project card has its own accent colour: a top line, a soft glow, and a tint on the logo, label, highlight dashes, results box and tags. `script.js` sets one CSS variable, `--pa`, on each card from the project's optional `accent` (`#rrggbb`) in `content.js`; a project without `accent` takes the next colour from the `ACCENTS` list in `script.js` by its position, so **a new project is never plain and needs no extra CSS**. Pick `accent` from the project's logo colours. All the tinting in `styles.css` ("Project card accents", end of file) comes from `--pa` only, uses `color-mix`, and is static (the glow only changes on hover). Keep it that way: no per-project CSS.
- **Screenshot sizes.** Each project with a `shot` also has `shotSize: [width, height]` in `content.js` (the file's real pixel size), so the browser reserves the space before the image loads and the page does not jump. `node tests/check.js` reads the JPEG header and fails if the numbers do not match the file, so update it when you replace a screenshot. **Keep every screenshot 16:10** (crop to that shape when you replace one): the cards share one height, so different shapes leave a different gap under each picture. A project whose wide screenshot is unreadable on a phone can also give `shotPhone`, a closer 16:10 crop shown at 560px and below (Expense Tracker and Churn do).
- **Phone shows three projects.** At 560px and below only the first three project cards show, with a "Show N more projects" button below them (`PHONE_VISIBLE` in `script.js`; the hiding is CSS only, `.pslot.phone-extra` in "Phone: first three projects" at the end of `styles.css`). Every card stays in the page, so search engines, screen readers and the no-JavaScript text still have all of them, and wider screens (and a phone in "Desktop site" mode) always show every card as an animated stack. Order matters: the first three are the ones phone visitors see, so keep the strongest projects first.
- **Spacing between sections.** One variable, `--sec-gap` (128px desktop, 112px at 920px and below, 96px at 560px and below), sets every gap: `.section` padding-top, the band's margin-top and the Contact block's margin-top. Sections have no bottom padding, so the gap from the end of one section's content (or a card's edge) to the next heading, band or block is always `--sec-gap`. Keep it that way when adding sections.
- **Calm styling (one accent).** The page below the hero uses only the accent blue plus neutral greys: one continuous dot grid behind everything below the hero (`.below::before`, same 28px pitch and size as the hero, colour `--dot-page`: fainter than the hero's `--dot` on the light theme; it fades in under the hero; keep it one layer, never per-section strips) and a soft glow behind each section (`.section::before`), section labels as small pills ("01 · about"; `script.js` reads the digits for the big outlined number), a short accent rule under each heading, and a request line ("POST /api/contact 201 Created") above the Contact heading. The one place with several colours is the project cards (see "Project card colours"). Keep new sections to the same pattern; do not add more colours.
- **Print and "Save as PDF".** Sections and headings only appear when scrolled to, so the `@media print` block at the end of `styles.css` shows them all, switches to light colours, lists the project cards one after another (all of them, even on a narrow page) and hides screen-only parts. A `beforeprint` handler in `script.js` loads any screenshot not fetched yet. Anything new that starts hidden needs a line there; check by printing without scrolling.
- **Section numbers.** The big outlined numbers behind headings are `.sec-head::before` (kept small and faint so they do not touch content).
- **Placeholders.** `[[ ... ]]` text is hidden on the public page and shown dashed with `?preview`. There are none right now. Templates for new entries are in a comment at the bottom of `content.js`.

## Keep in step when content changes
- **No-JavaScript fallback.** The `<noscript>` block in `index.html` lists the roles, projects and skills as plain HTML for crawlers and parsers that do not run scripts. When you add, rename or remove a project or role in `content.js`, update it too (`node tests/check.js` fails if a project or role is missing from it).
- **Sitemap.** Update `<lastmod>` in `sitemap.xml` to the date of the change when you publish.

## Cache-busting
`index.html` loads `styles.css`, `content.js`, `script.js` and the hero files with `?v=N`. **Bump the number of any file you change**, otherwise visitors can keep seeing the old version for a while. The tests ignore the `?v=` suffix.

## Preview and tests
- Preview: `python -m http.server 8765 --directory <this folder> --bind 127.0.0.1`, then open http://127.0.0.1:8765/index.html. Add `?preview` to see placeholders.
- Before committing run `node --check script.js` and `node tests/check.js` (all checks must pass).
- **CI.** `.github/workflows/checks.yml` runs the same syntax checks and `node tests/check.js` on Node 20 and 22 for every pull request and every push to `main` (the "Checks" badge in the README). A red cross means a check failed; fix it before merging, because merging publishes the site. It does not run `--online` (external links) and cannot judge how the page looks, so still look at changes in the browser.
- In an automated browser pane, animations and scroll events may not fire. To inspect, inject a style that disables animations and add the `in` class to `.fade` elements. Always check 1280px wide, about 1000px and 375px (no horizontal overflow).

## Resume
- The resume source is LaTeX, kept outside this repo (the latest version is a `.tex` file in `D:\Chakshit\chakshit`). The owner compiles it in Overleaf and sends the PDF.
- To publish a new PDF: check it is one page and the four header links are valid, replace `assets/ChakshitGaurResume.pdf` (same name), then open a PR. Keep the invisible larger tap areas on the header links if possible.
- Keep the portfolio and the resume consistent (roles, dates, skills).

## Style conventions
- No emojis in code or content. Sentence case for headings and labels.
- Text goes in `content.js`; keep logic in `script.js` and look in `styles.css`.
- Use CSS variables (`--ink`, `--muted`, `--accent`, `--surface`, `--line`) so both themes work.
- Keep text at 4.5:1 contrast or better against what it sits on, in both themes (`--faint` is the quietest allowed grey; it was raised to pass). Check new colours before using them for small text.
- The browser bar colour (`theme-color`) is set by the early script in `index.html` and by `setTheme()` in `script.js`; if you change the page background colours, change both.
