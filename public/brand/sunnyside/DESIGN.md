---
version: alpha
name: "Sunnyside"
description: "The design system behind Side A: warm paper, dark ink, one loud cobalt field, and a drawn sun cast with hard offset shadows."
colors:
  paper: "#F3ECDF"
  paper-hi: "#FFFAF1"
  paper-lo: "#E9DFCF"
  ink: "#191A2E"
  muted: "#5F5B6E"
  cobalt: "#3D53D6"
  cobalt-ink: "#2C3CAE"
  cobalt-wash: "#E8EBFF"
  tangerine: "#FF6A2B"
  butter: "#FFD23F"
  pink: "#FFB6E1"
  mint: "#B7E4C7"
  sky: "#A9C8FF"
  primary: "#191A2E"
  neutral: "#FFFAF1"
  tertiary: "#3D53D6"
  secondary: "#5F5B6E"
typography:
  font-display:
    fontFamily: "Syne"
    fontSize: "76px"
    fontWeight: 800
  font-reading:
    fontFamily: "Geist"
    fontSize: "16px"
    fontWeight: 400
  font-mono:
    fontFamily: "Geist Mono"
    fontSize: "10px"
    fontWeight: 500
rounded:
  xs: "4px"
  sm: "8px"
  md: "14px"
  lg: "20px"
  xl: "28px"
  pill: "999px"
spacing:
  1: "4px"
  2: "8px"
  3: "12px"
  4: "16px"
  5: "24px"
  6: "32px"
  7: "48px"
  8: "64px"
---

# Sunnyside

## Overview

The design system behind Side A: warm paper, dark ink, one loud cobalt field, and a drawn sun cast with hard offset shadows.

Generated from `src/features/sunnyside/tokens.json` (or `features/sunnyside/tokens.json`); edit the spec or tokens, not this file.

## Colors

- **paper (#F3ECDF):** Warm paper ground
- **paper-hi (#FFFAF1):** Raised sticker sheet & card
- **paper-lo (#E9DFCF):** Underlay & quiet media well
- **ink (#191A2E):** Body copy, outlines, hard offset shadows
- **muted (#5F5B6E):** Secondary captions & metadata
- **cobalt (#3D53D6):** One loud field per page
- **cobalt-ink (#2C3CAE):** Hover & pressed cobalt state
- **cobalt-wash (#E8EBFF):** Quiet blue tint
- **tangerine (#FF6A2B):** Annotations & large marks only
- **butter (#FFD23F):** Tape, sun, focus ring
- **pink (#FFB6E1):** Sticker accent
- **mint (#B7E4C7):** Open status & healthy state
- **sky (#A9C8FF):** Lighter cool note

## Typography

- **font-display:** Syne at 76px
- **font-reading:** Geist at 16px
- **font-mono:** Geist Mono at 10px

## Honest Contrast Ledger

8 pairs computed from hex (2 published FAIL pair(s) < 4.5:1):

| Pair | Ratio | Verdict | Permitted Job |
|---|---:|---|---|
| Ink on Paper (`#191A2E` on `#F3ECDF`) | 14.55:1 | PASS | Text at any size |
| Cream on Cobalt (`#FFFAF1` on `#3D53D6`) | 5.93:1 | PASS | Text at any size |
| Muted on Paper (`#5F5B6E` on `#F3ECDF`) | 5.57:1 | PASS | Text at any size |
| Ink on Butter (`#191A2E` on `#FFD23F`) | 11.84:1 | PASS | Text at any size |
| Ink on Pink (`#191A2E` on `#FFB6E1`) | 10.61:1 | PASS | Text at any size |
| Cream on Cobalt Ink (`#FFFAF1` on `#2C3CAE`) | 8.54:1 | PASS | Text at any size |
| Butter on Cobalt (large only) (`#FFD23F` on `#3D53D6`) | 4.27:1 | FAIL | Wash / fill / graphic only — never body type |
| Tangerine on Paper (decorative / mark only) (`#FF6A2B` on `#F3ECDF`) | 2.43:1 | FAIL | Wash / fill / graphic only — never body type |

## CVD Safety Gate

Deuteranopia, Protanopia, and Tritanopia simulated in OKLab across 2 pair(s) (threshold: ΔE_OK ≥ 0.045). Minimum ΔE_OK = **0.280** — **PASS**.

| Pair | Deuteranopia ΔE_OK | Protanopia ΔE_OK | Tritanopia ΔE_OK | Min ΔE_OK | Status |
|---|---:|---:|---:|---:|---|
| Accent vs Ink | 0.324 | 0.325 | 0.280 | 0.280 | PASS |
| Accent vs Ground | 0.490 | 0.489 | 0.437 | 0.437 | PASS |

