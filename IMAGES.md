# ARISE — Image Assets

All images go in `assets/images/`. Transparent PNG preferred for everything except backgrounds. Dark-themed — images are placed on `#030014` (near-black navy).

---

## Style Guide

- **Palette**: deep blues `#030014` `#0c0a3e`, electric blue `#3b82f6`, cold purple `#8b5cf6`, dim gold `#ca8a04`
- **Shadows/silhouettes**: pitch black `#000000` with a subtle blue or purple glow/aura halo
- **Glows**: outer glow using the character's power color — blue for Jin-Woo, red for Igris, gold for Beru
- **No white backgrounds** — everything must sit cleanly on a dark navy background
- **Recommended tool**: Midjourney, DALL-E 3, or Adobe Firefly with prompts in the "Solo Leveling manhwa" style

---

## UI (`assets/images/ui/`)

| File | Size | Used in | Notes |
|------|------|---------|-------|
| `jinwoo-hero.png` | 400×600 | HomeScreen | Jin-Woo standing silhouette, full body, facing forward, black with blue aura, transparent bg |
| `gate-portal.png` | 600×400 | GatesScreen header | Dark dungeon gate/rift tear, purple/blue glow radiating outward, transparent bg |
| `system-window.png` | 600×300 | HomeScreen / SystemMessage | The blue holographic "System" UI panel frame from Solo Leveling, transparent bg |

---

## Bosses (`assets/images/bosses/`)

One image per dungeon rank. Silhouettes work great — full body, glowing eyes, dramatic pose.

| File | Size | Rank | Suggested creature |
|------|------|------|--------------------|
| `boss-e.png` | 400×500 | E | Skeleton soldier, crude armor, red eye glow |
| `boss-d.png` | 400×500 | D | Orc warrior, tusks, green skin, warhammer |
| `boss-c.png` | 400×500 | C | Stone golem, cracked chest, lava veins |
| `boss-b.png` | 400×500 | B | Wyvern/dragon hybrid, wings spread, blue flame |
| `boss-a.png` | 400×500 | A | Demon knight, full black armor, twin blades, purple aura |
| `boss-s.png` | 400×500 | S | Shadow monarch's herald, massive, dark energy tendrils, gold crown |

All bosses: transparent background, dark silhouette with colored glow matching rank color.

---

## Shadows (`assets/images/shadows/`)

Shadow soldier cards. Portrait orientation, dark background, character front-facing.

| File | Size | Rarity | Character |
|------|------|--------|-----------|
| `shadow-iron.png` | 300×400 | common | Skeleton soldier, iron armor, basic sword |
| `shadow-tusk.png` | 300×400 | common | Orc with tusks, green tint, club weapon |
| `shadow-tank.png` | 300×400 | uncommon | Heavy armored knight, round shield, slow stance |
| `shadow-swift.png` | 300×400 | uncommon | Lean shadow figure, daggers, crouched ready |
| `shadow-scholar.png` | 300×400 | rare | Robed shadow mage, glowing tome, blue magic circle |
| `shadow-void.png` | 300×400 | rare | Faceless shadow wraith, void energy, floats |
| `shadow-igris.png` | 300×400 | elite | Blood-red knight, red cape, crimson sword, most recognizable from SL |
| `shadow-beru.png` | 300×400 | elite | Ant king, gold eyes, insect wings folded back, regal pose |
| `shadow-bellion.png` | 300×400 | legendary | Giant shadow soldier, dark energy armor, massive build |
| `shadow-monarch.png` | 300×400 | monarch | Jin-Woo as Shadow Monarch — regal, dark armor, shadow wings, blue glowing eyes |

---

## Ranks (`assets/images/ranks/`)

Emblem/badge icons shown in Hunter profile and XP bar. Square format.

| File | Size | Color accent |
|------|------|--------------|
| `rank-e.png` | 120×120 | Gray `#6b7280` |
| `rank-d.png` | 120×120 | Green `#22c55e` |
| `rank-c.png` | 120×120 | Blue `#3b82f6` |
| `rank-b.png` | 120×120 | Purple `#8b5cf6` |
| `rank-a.png` | 120×120 | Gold `#eab308` |
| `rank-s.png` | 120×120 | Orange-red `#ef4444` |
| `rank-national.png` | 120×120 | Crimson `#dc2626` with white trim |
| `rank-monarch.png` | 120×120 | Black + blue glow — the shadow monarch crest |

Style: shield or hexagonal badge shape, letter centered, glow matching the color accent. Dark bg.

---

## Story Chapters (`assets/images/chapters/`)

Wide banner images, one per chapter. Shown in StoryScreen chapter cards.

| File | Size | Chapter |
|------|------|---------|
| `chapter-01.png` | 600×200 | The Weakest Hunter — E-rank dungeon, dark cave |
| `chapter-02.png` | 600×200 | The Double Dungeon — trap room, glowing runes on walls |
| `chapter-03.png` | 600×200 | System Awakening — blue holographic System window |
| `chapter-04.png` | 600×200 | First Shadow — Jin-Woo extracting first shadow soldier |
| `chapter-05.png` | 600×200 | The Ant King — Jeju Island, massive ant silhouettes |
| `chapter-06.png` | 600×200 | Igris Falls — red knight crumbling, shadow energy absorbing |
| `chapter-07.png` | 600×200 | Shadow Army — army of shadows stretching to horizon |
| `chapter-08.png` | 600×200 | The Monarchs — two monarch figures facing off, dramatic lighting |
| `chapter-09.png` | 600×200 | Arise — final image, Jin-Woo full Shadow Monarch form, wings out |

---

## App Icon / Splash (already exists in `assets/`)

The existing `icon.png` and `splash-icon.png` can be swapped for ARISE-branded versions:

| File | Size | Notes |
|------|------|-------|
| `icon.png` | 1024×1024 | Replace with ARISE logo — blue "A" or shadow monarch eye on black |
| `splash-icon.png` | 200×200 | Same logo, centered, used on splash screen |

---

## Folder Structure

```
assets/
├── images/
│   ├── ui/
│   │   ├── jinwoo-hero.png
│   │   ├── gate-portal.png
│   │   └── system-window.png
│   ├── bosses/
│   │   ├── boss-e.png
│   │   ├── boss-d.png
│   │   ├── boss-c.png
│   │   ├── boss-b.png
│   │   ├── boss-a.png
│   │   └── boss-s.png
│   ├── shadows/
│   │   ├── shadow-iron.png
│   │   ├── shadow-tusk.png
│   │   ├── shadow-tank.png
│   │   ├── shadow-swift.png
│   │   ├── shadow-scholar.png
│   │   ├── shadow-void.png
│   │   ├── shadow-igris.png
│   │   ├── shadow-beru.png
│   │   ├── shadow-bellion.png
│   │   └── shadow-monarch.png
│   ├── ranks/
│   │   ├── rank-e.png
│   │   ├── rank-d.png
│   │   ├── rank-c.png
│   │   ├── rank-b.png
│   │   ├── rank-a.png
│   │   ├── rank-s.png
│   │   ├── rank-national.png
│   │   └── rank-monarch.png
│   └── chapters/
│       ├── chapter-01.png
│       ├── chapter-02.png
│       ├── chapter-03.png
│       ├── chapter-04.png
│       ├── chapter-05.png
│       ├── chapter-06.png
│       ├── chapter-07.png
│       ├── chapter-08.png
│       └── chapter-09.png
├── icon.png           ← replace with ARISE icon
└── splash-icon.png    ← replace with ARISE icon
```

---

## Total count

| Category | Count |
|----------|-------|
| UI | 3 |
| Bosses | 6 |
| Shadows | 10 |
| Ranks | 8 |
| Chapters | 9 |
| App icon / splash | 2 |
| **Total** | **38** |
