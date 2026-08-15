# UI Audit Report
**Portfolio:** subhaan0804.github.io  
**Date:** 2026-08-02  
**Model:** Nemotron 3 Ultra 550B  
**Auditor:** AI Agent  

---

## Executive Summary

The portfolio has a **distinctive, cohesive visual identity** — the dark navy/gold palette, terminal mock hero, and aurora gradient text establish a strong "backend engineer" aesthetic. However, **component inconsistency** across sections creates a disjointed experience that reads as multiple sites stitched together.

**Overall UI Score: 6.5/10** — Strong foundation, needs unification.

---

## 1. Design System Inconsistencies (Critical)

### 1.1 Two Competing Section Header Systems
| Section | Header Style | Class Used |
|---------|-------------|------------|
| Projects, Certifications, Hackathons | Gradient gold `.sub-title` + `.section-desc` | `.sub-title`, `.section-desc` |
| Experience, Skills, Education | Plain white text in `.linkedin-card-title` | `.linkedin-card-title` |
| About | None (renders raw text) | — |

**Impact:** Visual whiplash — the gradient header is distinctive and on-brand; the LinkedIn-card style reads as generic template.

**Fix:** Standardize on `.sub-title` + `.section-desc` pattern everywhere. The gradient header is your signature.

---

### 1.2 Five Different Card Surface Treatments
| Card Type | Background | Border | Border Radius | Elevation |
|-----------|-----------|--------|---------------|-----------|
| Project Cards | `rgba(11,31,52,0.45)` | `rgba(244,211,94,0.15)` | 14px | 1px solid |
| LinkedIn-style (Exp/Edu) | `rgba(12,26,46,0.65)` | `rgba(255,255,255,0.08)` | 14px | box-shadow |
| Cert Cards (`.cert-card-simple`) | `rgba(12,26,46,0.65)` | `rgba(255,255,255,0.08)` | 14px | box-shadow |
| Hackathon Cards | Full-bleed image bg | None | 14px | backdrop-filter |
| About Quote Section | Full-viewport, dotted wave bg | — | — | — |

**Root Cause:** No unified design token for "card surface." The `--clr-glass` variable exists but isn't applied consistently.

**Fix:** Define one canonical card component:
```css
.card {
  background: var(--clr-glass);        /* rgba(12, 26, 46, 0.65) */
  border: 1px solid var(--clr-border);  /* rgba(244, 211, 94, 0.13) */
  border-radius: var(--custom-border-radius); /* 14px */
  backdrop-filter: blur(10px);
  -webkit-backdrop-filter: blur(10px);
}
```
Apply to all sections. Use modifier classes only for layout differences (`.card--featured`, `.card--compact`).

---

### 1.3 Filter Buttons: Duplicate Implementation
- **Project filters:** `.filter-btn` (white bg on active)
- **Cert filters:** `.cert-filter-btn` (similar but different padding, separate CSS)

**Fix:** Consolidate to `.filter-btn` with `data-filter-type` attribute for JS differentiation.

---

### 1.4 About Section Clears Element Classes
```js
// renderer.js line ~XXX
about.className = '';  // Strips all classes from <section id="about">
```
**Impact:** Breaks any class-based targeting. The comment says "prevent full-screen stretching" — fix the layout CSS instead of nuking classes.

---

## 2. Visual Hierarchy Issues

### 2.1 Achievement Strip Has No Section Header
The achievement strip (college rank, HackerRank global, hackathon count) renders directly below hero with **zero label**. A recruiter scanning the page won't understand what the numbers represent.

**Fix:** Add an eyebrow label above the strip:
```html
<div class="achievement-eyebrow" style="font-family: monospace; font-size: 0.75rem; color: var(--clr-gold);">
  KEY METRICS
</div>
```

### 2.2 Reveal Animations Applied at Wrong Granularity
- Some sections: entire `<section>` gets `.reveal` → coarse block fade-in
- Others (Projects, Certs): individual cards get `.reveal` → staggered, polished

**Fix:** Apply `.reveal` to **individual items** everywhere, not section wrappers. Use `transition-delay` stagger via CSS:
```css
.reveal:nth-child(1) { transition-delay: 0ms; }
.reveal:nth-child(2) { transition-delay: 80ms; }
.reveal:nth-child(3) { transition-delay: 160ms; }
/* etc. */
```

---

## 3. Hero Section — Strong But Improvable

### Strengths
- Terminal mock establishes engineer identity immediately
- Aurora gradient text (`.sub-title`) is distinctive
- CTA button variants (fill/outline/ghost) are well-designed with GSAP-style expansion
- Availability badge with pulsing dot signals openness

### Issues
| Issue | Location | Fix |
|-------|----------|-----|
| Lottie canvas renders but never initializes | `#hero-lottie-canvas` | Either wire `lottie.loadAnimation()` or remove Lottie CDN import (saves ~50KB) |
| Role cycle (`#role-cycle`) has no fallback if GSAP fails | animations.js | Add CSS-only fallback animation |
| Hero visual fixed at 420px — doesn't adapt to ultrawide | `.hero-visual` | Use `clamp()` or container queries |

---

## 4. Project Cards — Underselling Impressive Work

### Current State
All 7 projects rendered as near-identical cards with:
- Title + subtitle
- Problem/description (truncated)
- Tag chips
- "Deep Dive" toggle (hidden by default)
- GitHub link

### Problems
1. **HealthEasy** (RAG + K8s + HIPAA-aligned privacy) and **Planeta** (hackathon Node.js) have identical visual weight
2. Deep technical decisions (local GPU inference, Tailscale VPN, RAGAS evaluation) buried behind toggle
3. Hackathon achievements shown as tiny colored pills instead of prominent badges
4. No visual encoding of project domain (AI vs Infrastructure vs Android vs Web)

### Recommended Redesign Direction
**Concept:** "Engineering Dashboard" — extend the terminal aesthetic from hero into projects.

#### Featured Cards (HealthEasy, Civic Grievance)
- Full-width split: text left, architecture diagram **visible by default** right
- Gold→orange→red gradient accent bar at top
- Status dot (green=active, orange=WIP) + monospace domain label
- 2–3 key engineering decisions listed directly on card face
- Problem statement as opening hook

#### Regular Cards (3-column grid)
- 3px left border encodes domain:
  - Purple → AI/ML
  - Blue → Infrastructure/Systems
  - Gold → Hackathon
  - Green → Android
  - Orange → Web/Node
- Problem statement first (currently 4th element)
- Hackathon badge prominent: "Codeverse 3.0 — Top 10"

#### Filter Overhaul (Fix Broken Logic)
Current broken: `tags.includes(filter)` — exact match against "Backend", "DevOps", "Systems" — but tags are "FastAPI", "Kubernetes", etc.

**Working Category Map:**
```js
const CATEGORY_TAG_MAP = {
  'All': null,
  'AI / ML': ['RAG', 'LangChain', 'LLM', 'Ollama', 'ChromaDB', 'RAGAS', 'HuggingFace'],
  'Infrastructure': ['Kubernetes', 'KEDA', 'PostGIS', 'GIS', 'systemd', 'Docker'],
  'Full Stack': ['Node.js', 'Express.js', 'React', 'Vue.js', 'MongoDB', 'Convex', 'Firebase', 'JWT', 'Cloudinary'],
  'Android': ['Kotlin', 'Android', 'VpnService', 'DNS'],
  'Hackathon': '__hackathon__'  // special: checks data-hackathon="true"
};
```

---

## 5. Certifications Section

### Issues
| Issue | Details |
|-------|---------|
| Filter selector bug | `initCertFilter()` queries `.cert-card-wrap` but renderer produces `.cert-card-simple` — filter clicks do nothing |
| Holographic tilt dead | `initHolographicCerts()` targets `.cert-card-v3` but cards are `.cert-card-simple` |
| All cert cards identical | No visual distinction between AWS, Google Cloud, etc. — add provider color accent |

### Fix Priority
1. Fix filter selector → `.cert-card-simple` + `data-cert-category`
2. Either update tilt selector or remove dead code
3. Add provider-specific accent color (AWS=orange, GCP=blue, etc.)

---

## 6. Hackathons Section

### Critical Issue
**All 6 hackathon cards share the same background image:**
```js
// renderer.js
src: 'assets/images/hck-bg.jpg'  // HARDCODED
```
Cards are visually indistinguishable.

### Fix Options
1. Add `image` field per hackathon in `data.json`
2. Generate unique visual from metadata: name initial + year + category color
3. Use CSS gradients derived from hackathon name hash

---

## 7. Experience & Education — LinkedIn Card Style

### Current Implementation
Uses `.timeline-wrap` + `.timeline-entry` with flow line SVG — actually **good design** but inconsistent with rest of site.

### Issues
- Section headers use plain `.linkedin-card-title` (inconsistent)
- Timeline flow line is nice but only here — consider extending to certifications timeline
- No "current role" visual indicator beyond green marker dot

### Fix
Keep the timeline design — it's strong — but **apply gradient section header** to unify.

---

## 8. Footer & Contact

### Issues
- Visitor counter from `visitor-badge.laobi.icu` blocked by CSP (see Security audit)
- Social icons use inline SVG (good) but no hover state
- Copyright year hardcoded — should read from `data.json` meta.lastUpdated

---

## 9. Color & Typography Audit

### Color Usage (from main.css)
```css
--clr-gold:    #F4D35E;   /* Primary accent — used well */
--clr-orange:  #EE964B;   /* Secondary accent — used well */
--clr-red:     #F95738;   /* Tertiary — underused, consider for destructive/error states */
--clr-navy:    #0D3B66;   /* Defined but never used — remove or use */
--clr-cream:   #FAF0CA;   /* Defined but rarely used */
```

### Typography Scale
| Token | Value | Usage |
|-------|-------|-------|
| --h1-font-size | 52px | Hero name only |
| --h2-font-size | 38px | `.sub-title` |
| --h3-font-size | 26px | Hero role, some headers |
| --h4-font-size | 20px | Section sub-headers |
| --p-font-size | 18px | Body text (large — consider 16px base) |
| --tabs-content-font-size | 14px | Tag chips, small text |

**Note:** 18px body is generous for desktop. Consider fluid type with `clamp()`:
```css
--p-font-size: clamp(1rem, 1vw + 0.5rem, 1.125rem); /* 16–18px */
```

---

## 10. Icon System

**Good:** Custom inline SVG icons in `icons.js` — no FontAwesome kit (saves ~150KB render-blocking).

**Issues:**
- Some icons have inline `width="20" height="20"` — should use `currentColor` + CSS sizing
- No consistent icon size scale (16px, 18px, 20px mixed)
- `external` icon used for GitHub links but `github` icon exists — inconsistent

---

## 11. Summary: UI Fix Priority Order

| Priority | Issue | Effort | Impact |
|----------|-------|--------|--------|
| 🔴 P0 | Fix project filter logic (broken) | Low | High |
| 🔴 P0 | Fix cert filter selector (broken) | Low | High |
| 🔴 P0 | Fix CSP blocking images | Low | High |
| 🟠 P1 | Unify section headers (gradient everywhere) | Medium | High |
| 🟠 P1 | Unify card surfaces (single `.card` component) | Medium | High |
| 🟠 P1 | Redesign project cards (featured vs regular) | High | High |
| 🟡 P2 | Add achievement strip header | Low | Medium |
| 🟡 P2 | Fix hackathon card images (all same) | Medium | Medium |
| 🟡 P2 | Consolidate filter button classes | Low | Medium |
| 🟢 P3 | Remove dead code (holographic certs, unused Lottie) | Low | Low |
| 🟢 P3 | Fluid typography with clamp() | Medium | Low |
| 🟢 P3 | Icon size standardization | Low | Low |

---

## 12. Files to Modify (for Agent)

| File | Changes Needed |
|------|----------------|
| `assets/css/main.css` | Define canonical `.card`, `.filter-btn`, unify section headers |
| `assets/css/components.css` | Remove duplicate card styles, consolidate |
| `assets/js/renderer.js` | Fix filter logic, hackathon images, cert selectors, about.className |
| `assets/js/main.js` | Fix cert filter selector, update filter category map |
| `index.html` | Fix CSP `img-src` directive, remove unused Lottie import if not wired |
| `data.json` | Add hackathon `image` fields, cert `provider` for color accents |

---

*End of UI Audit*