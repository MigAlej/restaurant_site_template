# Restaurant website template

A single-page static website for a small food business — bar, taberna,
restaurant, café.

The demo is **Taberna La Espiga**, a fictional bar in Valladolid, Spain.

Plain HTML, CSS and JavaScript. No framework, no build step, no backend.

---

## Running it locally

The page loads its content with `fetch()`, which does not work when opening the
file by double-clicking it (`file://`). Serve it over HTTP instead.

---

## Structure

```
index.html       The page — every section, in order.
css/
  theme.css      Colours, fonts, spacing. Change the look here.
  base.css       Reset, typography, buttons, utilities.
  sections.css   Per-section styles.
  legal.css      Legal pages.
js/
  main.js        Header, mobile nav, scroll reveal, open/closed badge, cookies.
  menu.js        Renders the menu from data/menu.json.
data/
  site.json      Name, address, phone, opening hours, socials.
  menu.json      Categories and dishes.
images/          Photos — currently SVG placeholders.
legal/           Aviso legal, privacy, cookies (Spanish law).
```

## Sections

Sticky header · Hero with a live open/closed badge · About + services ·
Menu with category tabs and allergen tags · Gallery · Reviews · Map, opening
hours and contact · Footer · Floating WhatsApp button · Cookie notice.

## Notes

- **Content is separate from markup.** The menu lives in `data/menu.json`, so a
  git-based CMS can be added later without touching the design.
- **OpenStreetMap** is used instead of Google Maps — it sets no cookies, so no
  consent gate is needed.
- **`schema.org/Restaurant` JSON-LD** is in the `<head>`. This is what lets
  Google show opening hours, price range and the menu in search results.
- **No analytics.** If any are added, the cookie notice has to become a real
  consent gate (block the script until accepted).
- Opening hours appear in three places that must be kept in sync: `data/site.json`,
  the `.hours` table in `index.html`, and the JSON-LD block.
