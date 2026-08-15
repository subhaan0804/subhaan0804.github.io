# Responsive Design Audit Report
**Portfolio:** subhaan0804.github.io  
**Date:** 2026-08-02  
**Model:** Nemotron 3 Ultra 550B  
**Auditor:** AI Agent  

---

## Executive Summary

The portfolio uses a **mobile-first fluid approach** with `clamp()` for typography and flex/grid layouts, but **critical breakpoints are missing** causing horizontal overflow, unreadable text, and broken layouts on mobile. The hero terminal mock is the single biggest mobile UX failure.

**Overall Responsive Score: 5/10** — Desktop-first mindset with mobile afterthoughts.

---

## 1. Viewport & Meta Tags

**Current (index.html line 3):**
```html
<meta name="viewport" content="width=device-width, initial-scale=1.0">
```
✅ Correct — no `user-scalable=no`, no fixed width.

---

## 2. Breakpoint Analysis

### 2.1 CSS Breakpoints Used (from main.css & components.css)
| Breakpoint | Usage | Issues |
|------------|-------|--------|
| `@media (max-width: 1024px)` | Hero padding, grid adjustments | Only 1 major breakpoint |
| `@media (max-width: 768px)` | Navbar hamburger, some flex wrapping | Missing |
| `@media (max-width: 600px)` | Rare — only in utils.css for noise | Missing |
| `@media (max-width: 480px)` | None | Missing |

**Missing Standard Breakpoints:**
- **1200px** — Large desktop / ultrawide
- **992px** — Tablet landscape
- **768px** — Tablet portrait (partial)
- **576px** — Large mobile
- **480px** — Standard mobile
- **375px** — iPhone SE / small mobile

---

## 3. Component-by-Component Mobile Failures

### 3.1 Hero Section (CRITICAL)

#### Desktop (≥1024px)
- Side-by-side: text left (560px max) + terminal mock right (420px fixed)
- `padding-inline: clamp(2rem, 7vw, 8rem)` — good fluid padding
- `gap: 4rem` — comfortable

#### Mobile (<768px) — **BROKEN**
```css
.hero-visual {
    flex: 0 0 420px;        /* FIXED 420px — causes horizontal overflow */
    max-width: 420px;
    min-height: 320px;
}
```
**Result:** 420px element in 375px viewport → horizontal scroll or crushed layout.

**Terminal Mock Issues:**
- Font: `0.84rem` JetBrains Mono → ~13px, unreadable on mobile
- Min-height: 320px → dominates vertical space
- No touch interaction — purely decorative

**Fix:**
```css
@media (max-width: 768px) {
  .hero-inner {
    flex-direction: column-reverse;  /* Visual above text on mobile */
    gap: 2rem;
    padding-inline: 1.5rem;
  }
  
  .hero-visual {
    flex: none;
    width: 100%;
    max-width: 100%;
    min-height: 200px;  /* Smaller on mobile */
  }
  
  .terminal-body {
    font-size: 0.75rem;  /* Slightly larger relative to viewport */
    min-height: 160px;
  }
  
  /* Option: Hide terminal entirely, show Lottie instead */
  .terminal-mock { display: none; }
  .hero-lottie-canvas { display: block; }
}
```

**Additional Hero Mobile Issues:**
- `margin-top: 12vh` on `.homepage-header-text` → pushes content too low on short viewports
- CTA buttons: `padding: 0.75rem 1.85rem` — OK but `gap: 0.75rem` in flex wrap causes awkward wrapping

---

### 3.2 Achievement Strip (CRITICAL)

**Current CSS:**
```css
.achievement-strip {
    display: flex;
    flex-wrap: wrap;
    gap: 0;
    margin-inline: 5vw;
}
.achievement-item {
    flex: 1 1 160px;  /* 5 items × 160px = 800px minimum */
}
```

**Mobile Result:** Horizontal overflow scroll (ugly native scrollbar) or items squeezed below 160px.

**Fix:**
```css
@media (max-width: 768px) {
  .achievement-strip {
    flex-direction: column;
    margin-inline: 1rem;
    border-radius: var(--custom-border-radius);
  }
  
  .achievement-item {
    flex: none;
    width: 100%;
    border-right: none;
    border-bottom: 1px solid rgba(255,255,255,0.05);
    padding: 1.25rem 1.5rem;
  }
  
  .achievement-item:last-child { border-bottom: none; }
  
  .achievement-number { font-size: clamp(2rem, 8vw, 2.75rem); }
}
```

**Also Missing:** Section header (see UI audit).

---

### 3.3 Project Cards Grid

**Current:**
```css
#projects-grid {
    display: grid;
    grid-template-columns: repeat(3, 1fr);
    gap: 1.5rem;
}
```

**Mobile Result:** 3 columns × ~120px = tiny cards, text truncated, tags overflow.

**Fix:**
```css
#projects-grid {
    display: grid;
    grid-template-columns: 1fr;  /* Mobile first: single column */
    gap: 1.25rem;
}

@media (min-width: 600px) {
    #projects-grid { grid-template-columns: repeat(2, 1fr); }
}

@media (min-width: 1024px) {
    #projects-grid { grid-template-columns: repeat(3, 1fr); }
}

/* Featured cards: full width always */
.project-card-featured {
    grid-column: 1 / -1;
}
```

---

### 3.4 Filter Buttons (Projects & Certs)

**Current:** Flex row with `gap: 0.35rem`, no overflow handling.

**Mobile Result:** 6–9 buttons → horizontal overflow, no visual indication of more buttons.

**Fix:**
```css
.filter-bar, #project-filters {
    display: flex;
    flex-wrap: nowrap;
    gap: 0.5rem;
    overflow-x: auto;
    scroll-snap-type: x mandatory;
    padding-bottom: 0.5rem;  /* Space for scrollbar */
    -webkit-overflow-scrolling: touch;
}

.filter-bar::-webkit-scrollbar,
#project-filters::-webkit-scrollbar {
    height: 4px;
}

.filter-btn {
    flex-shrink: 0;
    scroll-snap-align: start;
    white-space: nowrap;
}

/* Gradient fade mask to indicate scroll */
.filter-bar::after,
#project-filters::after {
    content: '';
    position: sticky;
    right: 0;
    width: 60px;
    height: 100%;
    background: linear-gradient(90deg, transparent, var(--clr-bg));
    pointer-events: none;
}
```

**Alternative:** Dropdown `<select>` on mobile, chips on desktop (requires JS).

---

### 3.5 Certifications Horizontal Scroll

**Current:** `.cert-grid` with `overflow-x: auto`, `grid-auto-flow: column`.

**Issues:**
- No scroll affordance (hidden scrollbar, no fade)
- Cards fixed width → may not fit content
- Filter buttons above also scroll (double scroll)

**Fix:**
```css
.cert-grid {
    display: grid;
    grid-auto-flow: column;
    grid-auto-columns: 280px;
    gap: 1rem;
    overflow-x: auto;
    scroll-snap-type: x mandatory;
    padding: 0.5rem 1rem 1rem;
    -webkit-overflow-scrolling: touch;
}

.cert-card-simple {
    scroll-snap-align: start;
    flex: 0 0 280px;  /* Fixed width for consistent cards */
}

.cert-grid::after {
    content: '';
    position: sticky;
    right: 0;
    width: 80px;
    height: 100%;
    background: linear-gradient(90deg, transparent, var(--clr-bg));
    pointer-events: none;
}
```

---

### 3.6 Hackathon Cards

**Current:** Grid with `grid-template-columns: repeat(auto-fit, minmax(300px, 1fr))`

**Mobile:** Single column at 300px min → OK but images 16:9 aspect may be tall.

**Issues:**
- All same background image (see UI audit)
- `aspect-ratio: 16/9` on image → tall on narrow mobile

**Fix:**
```css
@media (max-width: 480px) {
  .hackathon-card {
    grid-template-rows: auto 1fr;  /* Image above content */
  }
  .hackathon-image {
    aspect-ratio: 4/3;  /* Less tall on mobile */
    height: auto;
  }
}
```

---

### 3.7 Experience Timeline

**Current:** `.timeline-entry` with `padding-left: 3.5rem`, flow line at `left: 1.5rem`.

**Mobile Issues:**
- 3.5rem left padding = 56px → content squeezed to ~300px width
- Flow line + marker take horizontal space
- Text wraps awkwardly

**Fix:**
```css
@media (max-width: 768px) {
  .timeline-flow-line {
    left: 0.75rem;
    width: 12px;
  }
  
  .timeline-marker {
    left: 0.75rem;
    width: 10px;
    height: 10px;
  }
  
  .timeline-entry {
    padding-left: 2.25rem;  /* Reduced from 3.5rem */
  }
  
  .timeline-entry .company-info {
    flex-direction: column;
    align-items: flex-start;
    gap: 0.25rem;
  }
}
```

---

### 3.8 Skills Section

**Current:** `.skill-group` flex wrap with `gap: 0.35rem`, tags `font-size: 0.8rem`.

**Mobile:** Tags wrap OK but 6 categories × 8 tags = lots of vertical scroll.

**Fix:** Collapsible groups on mobile:
```css
@media (max-width: 768px) {
  .skill-group summary {
    cursor: pointer;
    font-weight: 600;
    color: var(--clr-gold);
  }
  .skill-group[open] .tag-list {
    animation: slideDown 0.3s ease;
  }
}
```
HTML: Wrap each category in `<details class="skill-group">`

---

### 3.9 Navigation (Mobile)

**Current:** Hamburger menu with 9 items in vertical stack.

**Issues:**
- No section grouping
- Close button (×) 12px — too small (min 44×44px touch target)
- No active section indicator
- Menu doesn't close on link click (fixed in main.js ✓)

**Fix:**
```css
.menu-close {
    width: 44px;
    height: 44px;
    display: flex;
    align-items: center;
    justify-content: center;
}

.sidemenu li a {
    padding: 1rem 1.5rem;
    font-size: 1.1rem;  /* Larger touch target */
}

/* Group with visual separators */
.sidemenu li:nth-child(3) a::after,  /* After Experience */
.sidemenu li:nth-child(6) a::after {  /* After Projects */
    content: '';
    display: block;
    height: 1px;
    background: rgba(255,255,255,0.1);
    margin-top: 0.5rem;
}
```

---

### 3.10 Footer & Chat Widget

**Chat Widget:**
- Fixed bottom-right: `bottom: 1.5rem; right: 1.5rem; width: 380px;`
- **Mobile:** 380px > 375px viewport → horizontal overflow or cut off

**Fix:**
```css
@media (max-width: 480px) {
  .chat-window {
    width: calc(100vw - 2rem);
    max-width: 100%;
    right: 1rem;
    left: 1rem;
    bottom: 1rem;
    top: auto;
    height: 70vh;
    max-height: 70vh;
  }
  
  .chat-trigger-btn {
    bottom: 1rem;
    right: 1rem;
    padding: 0.75rem 1rem;
  }
}
```

**Footer:** Visitor counter image blocked by CSP — shows broken image on all devices.

---

## 4. Typography Responsiveness

### Current Fluid Type (Good)
```css
--h1-font-size: 52px;      /* Fixed — should be clamp() */
--h2-font-size: 38px;      /* Fixed */
--h3-font-size: 26px;      /* Fixed */
--p-font-size: 18px;       /* Fixed — large for mobile */
```

### Recommended Fluid Scale
```css
:root {
  --h1-font-size: clamp(2.5rem, 5vw + 1rem, 3.5rem);    /* 40–56px */
  --h2-font-size: clamp(2rem, 4vw + 0.5rem, 2.5rem);   /* 32–40px */
  --h3-font-size: clamp(1.5rem, 3vw + 0.5rem, 1.75rem); /* 24–28px */
  --h4-font-size: clamp(1.125rem, 2vw + 0.5rem, 1.375rem); /* 18–22px */
  --p-font-size: clamp(1rem, 1.5vw + 0.5rem, 1.125rem); /* 16–18px */
  --tag-font-size: clamp(0.7rem, 1vw + 0.4rem, 0.8rem); /* 11–13px */
}
```

---

## 5. Spacing & Layout Tokens

### Current: Fixed spacing in components
```css
padding: 1.5rem 1.5rem 1.25rem;  /* achievement-item */
gap: 4rem;                        /* hero-inner */
margin-inline: 5vw;               /* achievement-strip */
```

### Recommended: Fluid Spacing Scale
```css
:root {
  --space-xs: clamp(0.25rem, 0.5vw + 0.1rem, 0.5rem);
  --space-sm: clamp(0.5rem, 1vw + 0.2rem, 1rem);
  --space-md: clamp(1rem, 2vw + 0.3rem, 1.5rem);
  --space-lg: clamp(1.5rem, 3vw + 0.5rem, 2.5rem);
  --space-xl: clamp(2rem, 4vw + 1rem, 4rem);
  --space-2xl: clamp(3rem, 6vw + 1.5rem, 6rem);
}

.hero-inner { gap: var(--space-xl); padding-inline: var(--space-xl); }
.achievement-item { padding: var(--space-md) var(--space-lg); }
.section { padding-block: var(--space-2xl); }
```

---

## 6. Image Responsiveness

### Current: `pictureImage()` helper in renderer.js
```js
function pictureImage(imagePath, alt, { width = '200', height = '140', lazy = true } = {}) {
  // Generates <picture> with WebP source + img fallback
  // But: width/height are STRINGS → no intrinsic aspect ratio for layout
}
```

**Issues:**
- `width`/`height` passed as strings but used as attributes → OK for layout
- **But:** WebP files don't exist (see Performance audit)
- No `sizes` attribute for responsive images
- Hero/og-image not preloaded

**Fix:**
```js
function pictureImage(imagePath, alt, { width = 200, height = 140, lazy = true, sizes } = {}) {
  const webpPath = imagePath.replace(/\.(jpg|jpeg|png)$/i, '.webp');
  return el('picture', { className: 'skeleton-loader' }, [
    el('source', { 
      srcset: webpPath, 
      type: 'image/webp',
      sizes: sizes || '(max-width: 600px) 100vw, (max-width: 1024px) 50vw, 33vw'
    }),
    el('img', { 
      src: imagePath, 
      alt, 
      loading: lazy ? 'lazy' : 'eager', 
      width, 
      height,
      decoding: 'async',
      className: 'lazy-fade-in'
    }),
  ]);
}
```

---

## 7. Touch Target Audit

| Element | Current Size | Minimum | Status |
|---------|-------------|---------|--------|
| Nav hamburger | ~24×24px | 44×44px | ❌ Fail |
| Nav close (×) | ~12×12px | 44×44px | ❌ Fail |
| Filter buttons | ~32px height | 44×44px | ❌ Fail |
| CTA buttons | 44px height ✓ | 44×44px | ✅ Pass |
| Social icons | 20×20px | 44×44px | ❌ Fail |
| Deep dive toggles | ~32px | 44×44px | ❌ Fail |
| Cert filter buttons | ~32px | 44×44px | ❌ Fail |
| Chat trigger | ~48×48px | 44×44px | ✅ Pass |
| Chat close | ~24×24px | 44×44px | ❌ Fail |

**Fix:** Add `min-height: 44px; min-width: 44px;` to all interactive elements via utility class:
```css
.touch-target {
  min-height: 44px;
  min-width: 44px;
  display: inline-flex;
  align-items: center;
  justify-content: center;
}
```

---

## 8. Reduced Motion & Accessibility

**Current:** `@media (prefers-reduced-motion: reduce)` handled in:
- `animations.css` — collapses animations ✓
- `utils.css` — hides noise overlay ✓
- `animations.js` — checks in `initHeroEntrance`, `initCursorGlow`, `initMagneticButtons` ✓

**Missing:**
- `initRainEffect()` — no check
- `initParticleNetwork()` — no check
- `initParallax()` — disabled but code exists

**Fix:** Gate all RAF loops behind motion check.

---

## 9. Responsive Testing Checklist

| Viewport | Device | Hero | Achievements | Projects | Certs | Hackathons | Exp Timeline | Skills | Nav | Chat |
|----------|--------|------|--------------|----------|-------|------------|--------------|--------|-----|------|
| 320px | iPhone SE | ❌ | ❌ | ❌ | ❌ | ⚠️ | ❌ | ⚠️ | ❌ | ❌ |
| 375px | iPhone 12/13/14 | ❌ | ❌ | ❌ | ❌ | ⚠️ | ❌ | ⚠️ | ❌ | ❌ |
| 414px | iPhone Plus | ❌ | ❌ | ❌ | ❌ | ⚠️ | ❌ | ⚠️ | ❌ | ❌ |
| 768px | iPad Portrait | ⚠️ | ⚠️ | ⚠️ | ⚠️ | ✅ | ⚠️ | ✅ | ✅ | ⚠️ |
| 1024px | iPad Landscape | ✅ | ✅ | ✅ | ✅ | ✅ | ✅ | ✅ | ✅ | ✅ |
| 1440px | Desktop | ✅ | ✅ | ✅ | ✅ | ✅ | ✅ | ✅ | ✅ | ✅ |
| 1920px | Large Desktop | ✅ | ✅ | ✅ | ✅ | ✅ | ✅ | ✅ | ✅ | ✅ |

Legend: ✅ Good | ⚠️ Minor issues | ❌ Broken

---

## 10. Responsive Fix Priority Order

| Priority | Issue | Effort | Mobile Impact |
|----------|-------|--------|---------------|
| 🔴 P0 | Hero terminal mock: hide/stack on mobile | Low | Critical — blocks content |
| 🔴 P0 | Achievement strip: column layout on mobile | Low | Critical — horizontal scroll |
| 🔴 P0 | Project grid: 1→2→3 column progression | Low | Critical — tiny cards |
| 🔴 P0 | Filter buttons: scrollable with fade mask | Low | High — inaccessible filters |
| 🔴 P0 | Chat widget: full-width on mobile | Low | High — overflow/cutoff |
| 🟠 P1 | Fluid typography with clamp() | Medium | High — readability |
| 🟠 P1 | Touch targets: 44×44px minimum | Low | High — usability |
| 🟠 P1 | Experience timeline: reduced padding | Low | Medium — cramped text |
| 🟠 P1 | Certifications: scroll affordance | Low | Medium — discoverability |
| 🟡 P2 | Skills: collapsible groups on mobile | Medium | Medium — vertical space |
| 🟡 P2 | Spacing tokens: fluid scale | Medium | Medium — consistency |
| 🟡 P2 | Images: sizes attribute, WebP | Medium | Medium — performance |
| 🟢 P3 | Navigation: grouped sections | Low | Low — organization |
| 🟢 P3 | Reduced motion: gate all animations | Low | Low — accessibility |

---

## 11. Files to Modify

| File | Responsive Changes |
|------|-------------------|
| `assets/css/main.css` | Fluid typography, spacing tokens, hero mobile stack, achievement column, project grid progression |
| `assets/css/components.css` | Filter button scroll, cert scroll affordance, timeline mobile padding, skills collapsible, touch targets |
| `assets/js/renderer.js` | `pictureImage()` with `sizes`, mobile hero visual logic (hide terminal/show Lottie) |
| `assets/js/main.js` | Gate rain/particles behind motion + hover checks |
| `assets/js/animations.js` | Gate all RAF behind motion/hover checks |
| `assets/js/chat.js` | Mobile full-width chat window |
| `index.html` | Preload hero image, viewport already correct |

---

*End of Responsive Design Audit*