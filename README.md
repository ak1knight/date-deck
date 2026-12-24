# The Date Deck · Alex & Julia

A private, responsive collection of seven date cards, a gift letter, a surprise draw, favorites, planning, and a simple progress tracker. Includes the in-browser personalization editor and self-contained gift download from the original published Site.

## Quick start

Requires Node.js 18+; **no dependencies or npm install required**.

```bash
git clone https://github.com/ak1knight/date-deck.git
cd date-deck
npm run dev
```

Open http://localhost:5173. Refresh after editing source files. For your devserver, bind to a LAN/Tailscale interface only when desired:

```bash
HOST=0.0.0.0 PORT=5173 npm run dev
```

## Project layout

| File | Purpose |
| --- | --- |
| `src/deck.json` | Default letter, dates, titles, taglines and descriptions. Start here to make it your own. |
| `src/page.html` | HTML template and dialogs. |
| `src/styles.css` | Color palette, layout, card design and mobile styles. |
| `src/app.js` | Interactive deck, filters, date status, personalization and offline export. |
| `src/fonts/` | Embedded Playfair Display and Raleway fonts and their OFL notices. |
| `scripts/build.mjs` | Dependency-free production build. |
| `scripts/dev.mjs` | Local dev server; rebuilds on requests. |

## Build and deploy

```bash
npm run check
npm run build
```

`npm run build:gift` makes Julia's version instead: no editor, always the wording in `src/deck.json`, and a noindex tag. That build is what the `gh-pages` branch serves.

The output is `dist/index.html`, a single self-contained file with inline styles, scripts, content and fonts. Copy that file to a static host (or open it directly), or serve the entire `dist/` folder. There is no backend, account system, telemetry or dependency on the original hosting platform.

## Personalization and privacy

- In the browser, use **Personalize** to edit the letter or dates. Choose **Download personalized gift** to export a standalone HTML with the saved wording and hidden editing controls.
- Edits and progress are stored in browser localStorage, not synced across devices. If you alter `src/deck.json` but still see older edits, clear this app's storage or use a fresh browser profile. The exported gift uses a separate storage key. Local file storage behavior varies by browser.
- The source contains personal sample copy and the repository is intentionally private. Static hosts provide no authentication unless you configure it separately.
- GitHub is a separate copy of the published Site source. Pushing here does not automatically update that Site. The original Site remains unchanged.

Enjoy the adventure. ❤️
