# Theme: Christmas (burgundy + gold)

| | |
|---|---|
| **Theme id** | `christmas-burgundy-gold` |
| **Look** | Deep burgundy background, cream text, gold accents |
| **Scope** | Home / layout-selection screen (`.select-screen`) **and** result page (`.result-page`), plus an animated falling-star background on both |
| **Not affected** | Shoot screen (full-screen camera view). It keeps the default look |
| **Opposite theme** | [`default-dark-purple.md`](default-dark-purple.md) |

> **For an AI or a human:** to activate this theme, do **Step 1** to **Step 4** below, then **Step 5** to check.
> Nothing else in the project needs to change. No React/TSX file is touched.

---

## Palette

All variables are defined **locally on `.select-screen` and `.result-page`** (not on `:root`). This is on purpose: the shoot screen uses
variables with the same names (`--bg`, `--border`, `--text`, `--gold`), so defining them globally would recolor it too.

The result page is styled with the generic variables (`--surface`, `--surface2`, `--muted`, `--accent`). The block remaps them to this palette
(`--surface`=`--card`, `--surface2`=`--preview`, `--muted`=`--text-muted`, `--accent`=`--gold`), so no TSX change is needed.

| Variable | Value | Used for | Contrast on `--bg` |
|---|---|---|---|
| `--bg` | `#3A010A` | Page background | n/a |
| `--card` | `#52101C` | Card background, camera dropdown background | n/a |
| `--card-hover` | `#611926` | Card background on hover / keyboard focus | n/a |
| `--preview` | `#2A0007` | Photo zones inside the card previews | n/a |
| `--border` | `#7A2F3C` | Card border, camera dropdown border | n/a |
| `--text` | `#FBF4E4` | Main title, card titles, dropdown text | 16.1 |
| `--text-soft` | `#D8B8AE` | Subtitle, card captions | 9.6 |
| `--text-muted` | `#B58E88` | "CAMERA" label, "Frame selection happens..." hint | 6.0 |
| `--gold` | `#E3B56A` | All accents (lines, corners, hover border, dropdown arrow) | 9.3 |
| `--gold-bright` | `#F3CB86` | Selected state and keyboard focus | 11.5 |

All text passes WCAG AA (4.5:1 minimum).

### Interaction rules

| State | Card behavior |
|---|---|
| Normal | Border `--border`, background `--card` |
| Hover | Border `--gold`, background `--card-hover`, `box-shadow: 0 0 0 1px #E3B56A, 0 8px 24px rgba(227,181,106,0.25)` |
| Selected / pressed | 2px border `--gold-bright` |
| Keyboard focus | `outline: 3px solid --gold-bright; outline-offset: 2px` |
| Transitions | `0.2s ease` on border, background, shadow, transform |

Camera dropdown: background `--card`, border `--border`, text `--text`, **gold arrow** (custom SVG chevron, which requires `appearance: none`).

---

## Step 1: Replace the CSS block

**File:** `src/index.css`

**What to replace:** everything from the line

```
/* ── Select screen ───────────────────────────────────────────────────────── */
```

up to, but **not including**, the line

```
/* ── Shoot screen (full-screen) ──────────────────────────────────────────── */
```

**Replace it with exactly this** (it contains the page-canvas color, the home screen, the result page and the star shower):

<!-- CSS-BLOCK-START -->
```css
/* ── Select screen ───────────────────────────────────────────────────────── */
/* Christmas theme — applies to the home screen AND the result page. The
   variables are scoped to those two screens only, so the shoot screen keeps
   its current colors. This whole region (down to the "Shoot screen" comment)
   is what gets swapped when changing theme — see App_Themes/. */

/* The page canvas behind the screens. On iPhones Safari paints it in the
   status-bar / Dynamic Island area and when the page is pulled down, so it must
   match the theme background (same value as --bg below). */
html, body, #root { background: #3A010A; }

.select-screen,
.result-page {
  --bg:           #3A010A;  /* page background */
  --card:         #52101C;  /* cards */
  --card-hover:   #611926;  /* cards on hover */
  --preview:      #2A0007;  /* photo zones in previews */
  --border:       #7A2F3C;  /* card + camera list border */
  --text:         #FBF4E4;  /* main title, card titles */
  --text-soft:    #D8B8AE;  /* subtitle, card captions */
  --text-muted:   #B58E88;  /* "CAMERA", hint line */
  --gold:         #E3B56A;  /* accents */
  --gold-bright:  #F3CB86;  /* selected + focus */

  /* Needed for the falling stars (see "Star shower" below): own stacking
     context so the stars sit above the background but below the content,
     and overflow hidden so they never leak out of the screen. */
  position: relative;
  isolation: isolate;
  overflow: hidden;
}

.select-screen {
  min-height: 100vh;
  background: var(--bg);
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  padding: 32px 24px;
  gap: 32px;
}

.select-header {
  text-align: center;
}

.select-title {
  font-size: 2rem;
  font-weight: 800;
  letter-spacing: -0.02em;
  color: var(--text);
}

.select-subtitle {
  margin-top: 8px;
  font-size: 1rem;
  color: var(--text-soft);
}

.select-screen .control-label { color: var(--text-muted); }

/* Camera dropdown: card background, border color, light text, gold arrow */
.select-screen .select {
  background-color: var(--card);
  border: 1px solid var(--border);
  color: var(--text);
  -webkit-appearance: none;
  appearance: none;
  padding-right: 32px;
  background-image: url("data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' width='12' height='8' viewBox='0 0 12 8'%3E%3Cpath d='M1 1l5 5 5-5' fill='none' stroke='%23E3B56A' stroke-width='2' stroke-linecap='round' stroke-linejoin='round'/%3E%3C/svg%3E");
  background-repeat: no-repeat;
  background-position: right 12px center;
  transition: border-color 0.2s ease, box-shadow 0.2s ease;
}
.select-screen .select option { background: var(--card); color: var(--text); }
.select-screen .select:hover { border-color: var(--gold); }
.select-screen .select:focus { border-color: var(--gold-bright); }
.select-screen .select:focus-visible {
  outline: 3px solid var(--gold-bright);
  outline-offset: 2px;
}

.select-camera {
  display: flex;
  flex-direction: column;
  gap: 6px;
  width: 100%;
  max-width: 280px;
}

.select-options {
  display: flex;
  gap: 24px;
  flex-wrap: wrap;
  justify-content: center;
}

.select-option {
  background: var(--card);
  border: 2px solid var(--border);
  border-radius: 16px;
  padding: 20px;
  width: 220px;
  display: flex;
  flex-direction: column;
  align-items: center;
  gap: 16px;
  cursor: pointer;
  transition: border-color 0.2s ease, background-color 0.2s ease,
              box-shadow 0.2s ease, transform 0.2s ease;
}
.select-option:hover {
  border-color: var(--gold);
  background: var(--card-hover);
  box-shadow: 0 0 0 1px #E3B56A, 0 8px 24px rgba(227, 181, 106, 0.25);
  transform: translateY(-3px);
}
.select-option:focus-visible {
  outline: 3px solid var(--gold-bright);
  outline-offset: 2px;
  background: var(--card-hover);
  transform: translateY(-3px);
}
/* selected / pressed */
.select-option:active,
.select-option[aria-pressed="true"] {
  border: 2px solid var(--gold-bright);
  transform: translateY(-1px);
}

.select-option-frame {
  width: 140px;
  height: 175px;   /* fixed height, image fits inside */
  border-radius: 8px;
  overflow: hidden;
  border: 1px solid var(--border);
  background: var(--preview);
  display: flex;
  align-items: center;
  justify-content: center;
  padding: 0 4px;
}

.select-option-img {
  max-width: 100%;
  max-height: 100%;
  width: auto;
  height: auto;
  object-fit: contain;
  display: block;
}

.select-option-info {
  display: flex;
  flex-direction: column;
  align-items: center;
  gap: 4px;
}

.select-option-label {
  font-size: 1.1rem;
  font-weight: 700;
  color: var(--text);
}

.select-option-desc {
  font-size: 0.82rem;
  color: var(--text-soft);
}

.select-hint {
  font-size: 0.8rem;
  color: var(--text-muted);
  text-align: center;
}

/* ── Christmas: result page ──────────────────────────────────────────────── */
/* The result page is styled with the generic variables (--surface, --muted,
   --accent…), so we remap those to the Christmas palette here. */
.result-page {
  --surface:  var(--card);
  --surface2: var(--preview);
  --muted:    var(--text-muted);
  --accent:   var(--gold);
  background: var(--bg);
}
.result-page .carousel-arrow:hover:not(:disabled) { color: var(--bg); }
.result-page .carousel-thumb { border-color: var(--gold); }
.result-page .btn-download {
  background: var(--gold);
  color: var(--bg);
}
.result-page .btn:focus-visible,
.result-page .carousel-arrow:focus-visible {
  outline: 3px solid var(--gold-bright);
  outline-offset: 2px;
}

/* ── Christmas: "Meet the founders" ──────────────────────────────────────── */
/* Discreet link at the bottom of the layout selection */
.founders-link {
  background: none;
  border: none;
  color: var(--text-muted);
  font-size: 0.8rem;
  text-decoration: underline;
  text-underline-offset: 3px;
  cursor: pointer;
  padding: 8px 12px;           /* comfortable tap target, still looks small */
  transition: color 0.2s ease;
}
.founders-link:hover { color: var(--gold); }
.founders-link:focus-visible {
  outline: 3px solid var(--gold-bright);
  outline-offset: 2px;
  border-radius: 4px;
}

/* The page itself (same variables, background and stars as the other screens) */
.founders-page {
  --bg:           #3A010A;
  --card:         #52101C;
  --card-hover:   #611926;
  --preview:      #2A0007;
  --border:       #7A2F3C;
  --text:         #FBF4E4;
  --text-soft:    #D8B8AE;
  --text-muted:   #B58E88;
  --gold:         #E3B56A;
  --gold-bright:  #F3CB86;

  position: relative;
  isolation: isolate;
  overflow: hidden;
  min-height: 100vh;
  background: var(--bg);
  color: var(--text);
  display: flex;
  flex-direction: column;
  align-items: center;
  gap: 32px;
  padding: 24px;
}

.founders-back {
  align-self: flex-start;
  background: var(--card);
  color: var(--text);
  border: 1px solid var(--border);
  padding: 10px 18px;
  transition: border-color 0.2s ease, background-color 0.2s ease;
}
.founders-back:hover { border-color: var(--gold); background: var(--card-hover); }
.founders-back:focus-visible {
  outline: 3px solid var(--gold-bright);
  outline-offset: 2px;
}

.founders-title {
  font-size: 2rem;
  font-weight: 800;
  letter-spacing: -0.02em;
  text-align: center;
}

.founders-list {
  display: flex;
  flex-wrap: wrap;
  justify-content: center;
  gap: 32px;
  width: 100%;
  max-width: 900px;
}

.founder {
  width: 240px;
  display: flex;
  flex-direction: column;
  align-items: center;
  gap: 16px;
  padding: 24px 20px;
  background: var(--card);
  border: 2px solid var(--border);
  border-radius: 16px;
  text-align: center;
}

.founder-photo {
  width: 180px;
  height: 180px;
  object-fit: cover;
  border-radius: 50%;
  border: 3px solid var(--gold);
  background: var(--preview);
}

.founder-caption {
  display: flex;
  flex-direction: column;
  gap: 4px;
}
.founder-name { font-size: 1.1rem; font-weight: 700; color: var(--text); }
.founder-role { font-size: 0.85rem; color: var(--text-soft); }

/* Classic cliché quote: big opening mark, italic text, upright signature */
.founders-quote {
  position: relative;
  max-width: 620px;
  margin: 8px auto 16px;
  padding: 36px 24px 0;
  text-align: center;
}
.founders-quote::before {
  content: "“";
  position: absolute;
  top: -14px;
  left: 50%;
  transform: translateX(-50%);
  font-family: Georgia, "Times New Roman", serif;
  font-size: 5rem;
  line-height: 1;
  color: var(--gold);
  opacity: 0.6;
}
.founders-quote-text {
  font-family: Georgia, "Times New Roman", serif;
  font-style: italic;
  font-size: 1.25rem;
  line-height: 1.6;
  color: var(--text);
}
.founders-quote-sign {
  margin-top: 14px;
  font-style: normal;      /* signature is NOT italic */
  font-weight: 600;
  letter-spacing: 0.04em;
  color: var(--gold);
}

@media (max-width: 600px) {
  .founders-title { font-size: 1.5rem; }
  .founders-list { gap: 20px; }
  .founder { width: 100%; max-width: 320px; }
  .founders-quote-text { font-size: 1.1rem; }
}

/* ── Christmas: star shower ──────────────────────────────────────────────── */
/* Two layers of falling stars (::before big + slow, ::after smaller + faster)
   drawn from a seamless 512×512 tile (src/assets/christmas/star-tile.png).
   z-index -1 inside the isolated stacking context = above the page
   background, behind every card / frame. Only `transform` is animated, so it
   stays smooth. Each layer moves by exactly one tile height per loop, which is
   why the loop has no visible jump. */
.select-screen::before,
.select-screen::after,
.result-page::before,
.result-page::after,
.founders-page::before,
.founders-page::after {
  content: "";
  position: absolute;
  left: 0;
  right: 0;
  top: -512px;       /* start above the screen so the top is always covered */
  bottom: 0;
  z-index: -1;
  pointer-events: none;
  background-image: url("./assets/christmas/star-tile.png");
  background-repeat: repeat;
  will-change: transform;
}
.select-screen::before,
.result-page::before,
.founders-page::before {
  background-size: 512px 512px;
  opacity: 0.30;
  animation: christmas-stars-a 40s linear infinite;
}
.select-screen::after,
.result-page::after,
.founders-page::after {
  background-size: 384px 384px;
  background-position: 190px 120px;
  opacity: 0.20;
  animation: christmas-stars-b 26s linear infinite;
}
@keyframes christmas-stars-a { to { transform: translateY(512px); } }
@keyframes christmas-stars-b { to { transform: translateY(384px); } }

@media (prefers-reduced-motion: reduce) {
  .select-screen::before, .select-screen::after,
  .result-page::before,   .result-page::after,
  .founders-page::before, .founders-page::after { animation: none; }
}

```
<!-- CSS-BLOCK-END -->

---

## Step 2: Recolor the 3 card preview images

The yellow lines, corners and navy photo zones in the card previews are **baked into the PNG pixels**, so CSS cannot change them.
These 3 files are used **only** as thumbnails on the select screen (`SelectScreen.tsx`). The real photo frames used for the final pictures are **not** touched.

| File | Role |
|---|---|
| `public/1-shot/frame-1photo.png` | "1 Photo" card thumbnail |
| `public/3-shots/preview.png` | "3 Photos" card thumbnail |
| `public/4-shots/frame.png` | "4 Photos" card thumbnail |

The images use only a few exact colors (plus transparency), so recoloring is a lossless 1-to-1 color swap:

| Role | Default theme | Christmas theme |
|---|---|---|
| Lines, corners, text (yellow/gold) | `#ffd23c` | `#E3B56A` |
| Frame body | `#141030` | `#3A010A` |
| Photo zones | `#0a081e` | `#2A0007` |
| Separator lines (3-photo only) | `#504678` | `#7A2F3C` |

**Run from the project root** (needs Python 3 + Pillow: `pip install pillow`). It is safe to run on images that are already in this theme; nothing changes.

```python
from PIL import Image

TARGET = "christmas"   # <- this file's theme. ("default" in default-dark-purple.md)

def hx(h):
    h = h.lstrip("#")
    return tuple(int(h[i:i+2], 16) for i in (0, 2, 4))

PALETTES = {
    #            gold      frame body  photo zone  separators
    "default":   ["ffd23c", "141030",   "0a081e",   "504678"],
    "christmas": ["E3B56A", "3A010A",   "2A0007",   "7A2F3C"],
}
MAP = {}
for name, pal in PALETTES.items():
    if name != TARGET:
        for src, dst in zip(pal, PALETTES[TARGET]):
            MAP[hx(src)] = hx(dst)

FILES = [
    "public/1-shot/frame-1photo.png",
    "public/3-shots/preview.png",
    "public/4-shots/frame.png",
]
for path in FILES:
    im = Image.open(path).convert("RGBA")
    out = []
    for r, g, b, a in im.getdata():
        if a != 0 and (r, g, b) in MAP:      # keep alpha (anti-aliasing) untouched
            out.append(MAP[(r, g, b)] + (a,))
        else:
            out.append((r, g, b, a))
    im.putdata(out)
    im.save(path, optimize=True)
    print("recolored", path)
```

---

## Step 3: Make sure the star images exist

The star shower is drawn from a seamless tile, loaded by the CSS as `url("./assets/christmas/star-tile.png")`. Check these files exist:

| File | Role |
|---|---|
| `src/assets/christmas/star-tile.png` | 512x512 transparent tile with 5 gold stars. This is what the CSS uses |
| `src/assets/christmas/gold_star.png` | Single trimmed gold star (256px wide), the source the tile was built from |

If they are missing, the build fails with "could not resolve ./assets/christmas/star-tile.png". Restore them from git (`git checkout <commit> -- src/assets/christmas`) or rebuild a tile by pasting `gold_star.png` at several sizes and rotations onto a transparent 512x512 canvas (keep stars away from the edges, so none is cut off when the tile repeats).

How the star shower works (so it can be tuned): two pseudo-elements per screen (`::before` large and slow, 40s, opacity 0.30; `::after` smaller and faster, 26s, opacity 0.20) tile the star image and slide down by exactly one tile height per loop, which makes the loop seamless. `z-index: -1` inside an isolated stacking context puts the stars above the page background and behind all cards and frames. It is turned off for `prefers-reduced-motion`.

---

## Step 4: Phone browser bar color

**File:** `index.html`. Set this line in `<head>` (it is outside the CSS block, so it is easy to forget):

```html
<meta name="theme-color" content="#3A010A" />
```

Why: on iPhones the area behind the status bar / Dynamic Island and the "pull down" area show the **page canvas** (`html, body, #root`), not the screen's own background.
If that canvas has a different color from the theme, a strip of the old color appears at the top of the screen.
The CSS block above already sets `html, body, #root { background: #3A010A; }`. The `theme-color` meta tag does the same for browsers that read it. Both values must equal the theme's `--bg`.

---

## Step 5: Verify

1. `npm run build` completes with no errors.
2. `npm run dev`, open the home screen and check:
   - Page background is dark burgundy; title is cream; "Choose your layout..." is soft pink-beige.
   - The 3 cards have burgundy backgrounds with a muted-red border, and the preview images have **gold** lines and burgundy photo zones (no yellow, no navy/purple left).
   - Hover on a card: gold border + soft gold glow + slightly lighter background, with a smooth 0.2s transition.
   - Tab with the keyboard: a thick bright-gold outline appears around the focused card.
   - If several cameras are connected: the dropdown is burgundy with a gold arrow. (It only shows when more than one camera is detected.)
   - Faint gold stars slowly fall in the background. They are **behind** the cards, never in front of them.
   - Take photos to reach the result page: burgundy background, burgundy sections, gold selected-frame border, gold "Save PNG" button, falling stars behind the panels.
   - On a phone (or the browser's mobile emulation), pull the page down or look above the title: no purple/navy strip, only burgundy.
   - Go to the shoot screen: it must look **unchanged** (black camera view).

## Notes

- The "Digital Photobooth / Replace with your Figma frame export" cream box in the 1-photo and 4-photo previews is placeholder art from the original images. The theme only recolors it. Replace the PNGs with real artwork when it exists, and keep the colors from the table above.
- This theme is **not deployed** until you run `npm run deploy` (the site is built from `src/` and `public/`; this `App_Themes/` folder is documentation only and is never shipped).
- Switching **to** this theme and back is lossless: the star CSS lives inside the replaced region, so applying `default-dark-purple.md` removes the stars and the result-page styling in one go. The star images can stay in `src/assets/` unused.
