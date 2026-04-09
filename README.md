# Opportunities Gigamap

A concentric-ring data visualisation built in vanilla SVG + JavaScript.  
Zero frameworks. Zero dependencies. Zero build step.

## Quick Start

Open `index.html` in any browser.

## File Structure

```
Gigamap Codebase/
├── index.html              ← shell: loads CSS + JS
├── css/
│   └── styles.css          ← all styling, dark mode, print, animations
└── js/
    ├── config.js           ← PILLARS definition (edit this to customise content)
    ├── data.js             ← builds map data structure from config
    ├── render.js           ← SVG rendering engine (rings, arcs, dots)
    ├── interactions.js     ← hover, click-lock, pan, zoom, label cards
    ├── export.js           ← PNG / SVG export
    └── main.js             ← entry point: wires everything together
```

## Architecture

### Ring Layers (inside → out)

| Layer | Radius | Element | Purpose |
|-------|--------|---------|---------|
| Center | 0–95 | Gradient circle | Hub with title text |
| Ring 1 | 100–175 | Sector arcs | Top-level pillars (one per PILLAR key) |
| Ring 2 | ~230 | Numbered badges | Sub-themes (4 per pillar, numbered 1–4) |
| Ring 2.5 | 265–300 | Rectangular blocks | Categories (labeled codes like GS1, UX2) |
| Ring 3 | 300–330 | Vertical bars | Metric types (Risk, Growth, Quality, Efficiency, Baseline) |
| Ring 4–6 | 345–381 | Dot grids | Individual data points (12 per row × 3 rows per pillar) |

### Interaction Model

- **Hover** → tooltip appears, connected nodes highlight, unconnected nodes dim to 12%
- **Click** → locks selection, shows SVG label cards with leader lines
- **Click empty space** → unlocks
- **Scroll** → zoom (viewBox-based)
- **Drag** → pan
- **Dark mode** → toggle via ☽ button

### Connection System

Curved Bézier paths connect elements across rings:
- Sectors → their numbered badges
- Badges → assigned dots
- Blocks → dots in same sector + badges
- Bars → dots + occasional badge links

### Customisation

Edit `js/config.js` to change:
- Number of sectors (angles auto-calculated)
- Colours, prefixes, descriptions
- Badge / block / dot labels

### Export

- **PNG** — 3000×3000px rasterised
- **SVG** — vector export with fixed viewBox
