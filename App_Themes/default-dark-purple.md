# Theme: Default (dark navy + purple + yellow)

| | |
|---|---|
| **Theme id** | `default-dark-purple` |
| **Look** | Near-black navy background, purple accents on hover, yellow lines in the card previews |
| **Scope** | Home / layout-selection screen (`.select-screen`) **and** result page (`.result-page`) |
| **Used by** | The original look of the whole app. The home screen and the result page use it in this theme. The shoot screen always uses it |
| **Opposite theme** | [`christmas-burgundy-gold.md`](christmas-burgundy-gold.md) |

> **For an AI or a human:** to activate this theme (for example to go back from Christmas), do **Step 1** to **Step 3** below, then **Step 4** to check.
> Nothing else in the project needs to change. No React/TSX file is touched.

---

## Palette

In this theme the select screen does **not** define its own variables. It reads the **global** variables from `:root` at the top of `src/index.css`.
**Do not edit `:root`.** It is shared with every other screen and is identical in both themes.

```css
:root {
  --bg:        #0f0f1a;
  --surface:   #1a1a2e;
  --surface2:  #252540;
  --border:    #333360;
  --text:      #e8e8f0;
  --muted:     #8888aa;
  --accent:    #7c5cd8;
  --accent2:   #3b82d4;
  --success:   #22c55e;
  --danger:    #ef4444;
  --gold:      #fbbf24;
}
```

How the select screen uses them:

| Element | Variable |
|---|---|
| Page background | `--bg` (`#0f0f1a`) |
| Card background | `--surface` (`#1a1a2e`) |
| Photo zone in a card | `--surface2` (`#252540`) |
| Card border (normal) | `--border` (`#333360`) |
| Card border (hover / keyboard focus) | `--accent` (`#7c5cd8`, purple) |
| Card border (pressed) | `--gold` (`#fbbf24`) |
| Title, card titles | `--text` (`#e8e8f0`) |
| Subtitle, captions, hint | `--muted` (`#8888aa`) |
| Camera dropdown | generic `.select` rule: `--surface2` background, `--border` border, native arrow |

### Interaction rules

| State | Card behavior |
|---|---|
| Normal | Border `--border`, background `--surface` |
| Hover or keyboard focus | Border `--accent` (purple), lifts 3px, no outline |
| Pressed | Border `--gold` |
| Transitions | `0.15s` border, `0.1s` transform |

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

**Replace it with exactly this.** This also removes the Christmas result-page styling and the falling stars, because they live in the same region:

<!-- CSS-BLOCK-START -->
```css
/* ── Select screen ───────────────────────────────────────────────────────── */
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
  color: var(--muted);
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
  background: var(--surface);
  border: 2px solid var(--border);
  border-radius: 16px;
  padding: 20px;
  width: 220px;
  display: flex;
  flex-direction: column;
  align-items: center;
  gap: 16px;
  cursor: pointer;
  transition: border-color 0.15s, transform 0.1s;
}
.select-option:hover,
.select-option:focus-visible {
  border-color: var(--accent);
  transform: translateY(-3px);
  outline: none;
}
.select-option:active {
  border-color: var(--gold);
  transform: translateY(-1px);
}

.select-option-frame {
  width: 140px;
  height: 175px;   /* fixed height, image fits inside */
  border-radius: 8px;
  overflow: hidden;
  border: 1px solid var(--border);
  background: var(--surface2);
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
  color: var(--muted);
}

.select-hint {
  font-size: 0.8rem;
  color: var(--muted);
  text-align: center;
}

/* ── Default: "Meet the founders" ────────────────────────────────────────── */
/* Discreet link at the bottom of the layout selection */
.founders-link {
  background: none;
  border: none;
  color: var(--muted);
  font-size: 0.8rem;
  text-decoration: underline;
  text-underline-offset: 3px;
  cursor: pointer;
  padding: 8px 12px;           /* comfortable tap target, still looks small */
  transition: color 0.15s;
}
.founders-link:hover { color: var(--text); }
.founders-link:focus-visible {
  outline: 3px solid var(--accent);
  outline-offset: 2px;
  border-radius: 4px;
}

.founders-page {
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
  background: var(--surface);
  color: var(--text);
  border: 1px solid var(--border);
  padding: 10px 18px;
  transition: border-color 0.15s;
}
.founders-back:hover { border-color: var(--accent); }
.founders-back:focus-visible {
  outline: 3px solid var(--accent);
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
  background: var(--surface);
  border: 2px solid var(--border);
  border-radius: 16px;
  text-align: center;
}

.founder-photo {
  width: 180px;
  height: 180px;
  object-fit: cover;
  border-radius: 50%;
  border: 3px solid var(--accent);
  background: var(--surface2);
}

.founder-caption {
  display: flex;
  flex-direction: column;
  gap: 4px;
}
.founder-name { font-size: 1.1rem; font-weight: 700; color: var(--text); }
.founder-role { font-size: 0.85rem; color: var(--muted); }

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
  color: var(--accent);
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

TARGET = "default"     # <- this file's theme. ("christmas" in christmas-burgundy-gold.md)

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

## Step 3: Phone browser bar color

**File:** `index.html`. Set this line in `<head>` (it is outside the CSS block, so it is easy to forget):

```html
<meta name="theme-color" content="#0f0f1a" />
```

It must equal this theme's `--bg` (`#0f0f1a`). With the CSS block from Step 1, the page canvas (`html, body, #root`) already uses `var(--bg)`,
because the Christmas override `html, body, #root { background: #3A010A; }` lives inside the replaced region and disappears with it.

---

## Step 4: Verify

1. `npm run build` completes with no errors.
2. `npm run dev`, open the home screen and check:
   - Page background is near-black navy; text is light grey-lilac.
   - The 3 cards are dark navy with a blue-purple border; hovering turns the border **purple** and lifts the card.
   - The card previews have **yellow** lines and corners on a navy frame with darker navy photo zones (no burgundy or gold left).
   - The CSS contains **no** local `--card`, `--gold-bright` or `--text-soft` variables, no `.result-page` rules and no `christmas-stars` animation.
   - The result page has the original dark navy look, with a purple selected-frame border and a green "Save PNG" button, and **no** falling stars.
   - The camera dropdown (shown only when more than one camera is detected) has the native arrow.
   - Optional cleanup: `src/assets/christmas/` is now unused. It can stay for the next switch back to Christmas.

## Notes

- This is the app's original look, before the Christmas theme was added. Git history also has it: commit `ce46f19` (the last one before the Christmas theme) contains this CSS (minus the "Meet the founders" section, which was added later) and the original PNGs (`git checkout ce46f19 -- src/index.css public/1-shot/frame-1photo.png public/3-shots/preview.png public/4-shots/frame.png`). This file exists so it can be restored without relying on git.
- The "Digital Photobooth / Replace with your Figma frame export" cream box in the 1-photo and 4-photo previews is placeholder art from the original images.
- This theme is **not deployed** until you run `npm run deploy` (the site is built from `src/` and `public/`; this `App_Themes/` folder is documentation only and is never shipped).
