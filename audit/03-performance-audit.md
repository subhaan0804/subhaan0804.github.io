# Performance Audit Report
**Portfolio:** subhaan0804.github.io  
**Date:** 2026-08-02  
**Model:** Nemotron 3 Ultra 550B  
**Auditor:** AI Agent  

---

## Executive Summary

The portfolio uses vanilla HTML/CSS/JS (good), but has **several critical performance bottlenecks**: render-blocking third-party scripts, unoptimized images, continuous animation loops, and no caching strategy. Estimated Lighthouse Performance score: **55–65/100**.

**Target Core Web Vitals:**
| Metric | Current Estimate | Target | Gap |
|--------|------------------|--------|-----|
| LCP | ~3.2s | < 2.5s | -0.7s |
| CLS | ~0.15 | < 0.1 | -0.05 |
| INP | ~180ms | < 200ms | OK |
| FCP | ~1.8s | < 1.8s | Borderline |
| TBT | ~350ms | < 200ms | -150ms |

---

## 1. Critical Issues (🔴 P0)

### 1.1 Render-Blocking Third-Party Scripts (Largest Impact)
**File:** `index.html` lines 67–70
```html
<script src="https://cdnjs.cloudflare.com/ajax/libs/lottie-web/5.12.2/lottie.min.js" defer crossorigin="anonymous"></script>
<script src="https://cdnjs.cloudflare.com/ajax/libs/gsap/3.12.5/gsap.min.js" defer crossorigin="anonymous"></script>
<script src="https://cdnjs.cloudflare.com/ajax/libs/gsap/3.12.5/ScrollTrigger.min.js" defer crossorigin="anonymous"></script>
```

**Problems:**
- 3 external domains → 3 DNS lookups + 3 TLS handshakes
- Lottie: **~50KB gzipped** — but **never initialized** (dead code)
- GSAP + ScrollTrigger: **~35KB gzipped** — only used for hero entrance + scroll reveal
- `defer` helps but still blocks `DOMContentLoaded` until downloaded

**Impact:** +400–800ms to FCP/LCP on 3G.

**Fix Options (in order of preference):**
1. **Remove Lottie entirely** — not wired, saves 50KB + DNS
2. **Self-host GSAP** — bundle with `animations.js`, single request
3. **Replace GSAP ScrollTrigger with IntersectionObserver** — native API, 0KB
4. **Keep GSAP only for hero entrance** — inline minimal GSAP (12KB) or use CSS animations

**Recommended:** Remove Lottie, self-host GSAP, replace ScrollTrigger with IO.

---

### 1.2 Unoptimized Images (No WebP, No Dimensions)
**Evidence:** 
- `renderer.js` has `pictureImage()` helper that generates WebP `<source>` but **references `.webp` files that don't exist**
- No `width`/`height` on rendered images → **CLS risk**
- Certificate images, hackathon backgrounds, experience logos — all likely >200KB each

**Current image paths referenced:**
- `assets/images/deeplogicai.jpeg`
- `assets/images/Aspiring-Media-Tech-trans-logo.png`
- `assets/images/hck-bg.jpg` (used 6×)
- `assets/images/og-image.png` (1200×630)
- Certificate images in `data.json` → `cert.image` paths

**Fix:** 
1. Run `npm run images:webp` (exists in package.json) to generate WebP
2. Add explicit `width`/`height` to all `<img>` in renderer
3. Compress certificates to <80KB each (Squoosh, q=75)
4. Hero/og-image: preload in `<head>`

---

### 1.3 Continuous Animation Loop (Rain Canvas)
**File:** `assets/js/main.js` → `initRainEffect()`
```js
function loop() {
  // Creates drops/ripples every frame
  requestAnimationFrame(loop);
}
loop(); // Runs forever on every page
```

**Impact:**
- Constant main thread work (~0.5–1ms/frame)
- Mobile battery drain
- No `prefers-reduced-motion` check (but CSS has it for `.noise`)
- No `IntersectionObserver` to pause when off-screen

**Fix:** 
- Disable on mobile (`matchMedia('(hover: none)')`)
- Pause when canvas not in viewport
- Or remove entirely — decorative, no UX value

---

### 1.4 Particle Network + Cursor Glow + Magnetic Buttons (All Run on Every Page)
**File:** `assets/js/animations.js`
- `initParticleNetwork()` — canvas animation on hero
- `initCursorGlow()` — mousemove RAF on hero
- `initMagneticButtons()` — mousemove on every `.primary-btn`

**Combined Impact:** 3–4 simultaneous RAF loops on hero section.

**Fix:** 
- Gate all behind `matchMedia('(prefers-reduced-motion: reduce)')` ✓ (done for some)
- Gate behind `matchMedia('(hover: none)')` for touch devices ✓ (partial)
- Use single RAF loop for all hero animations
- Destroy observers on section unmount (not needed for SPA but good practice)

---

### 1.5 Font Loading: Google Fonts Not Preloaded
**File:** `index.html` line 57
```html
<link rel="stylesheet" href="https://fonts.googleapis.com/css2?family=Inter:ital,opsz,wght@0,14..32,400;0,14..32,500;0,14..32,600;0,14..32,700&display=swap">
```

**Issues:**
- No `preconnect` for `fonts.gstatic.com` (line 55 has it but for `fonts.googleapis.com` only)
- No `preload` for the actual font files
- `display=swap` helps but FOIT/FOUT still visible

**Fix:**
```html
<link rel="preconnect" href="https://fonts.gstatic.com" crossorigin>
<link rel="preload" as="font" type="font/woff2" crossorigin 
  href="https://fonts.gstatic.com/s/inter/v18/UcCO3FwrK3iLTeHuS_fvQtMwCp50KnMw2boKoduKmMEVuLyfAZ9hiJ-Ek-_EeA.woff2">
```
Or **self-host Inter** (recommended for performance + privacy).

---

## 2. High Impact Issues (🟠 P1)

### 2.1 JS Bundle Size & Structure
**Current:** 6 JS files loaded separately:
| File | Size (est) | Purpose |
|------|------------|---------|
| icons.js | ~8KB | Inline SVGs |
| renderer.js | ~15KB | Data → DOM |
| animations.js | ~12KB | GSAP + scroll |
| chat.js | ~18KB | AI chat widget |
| main.js | ~10KB | Init + filters + rain |
| **Total** | **~63KB** | Unminified |

**Issues:**
- 6 HTTP requests (HTTP/2 mitigates but still overhead)
- Chat widget (18KB) loads on every page — only used if clicked
- No code splitting

**Fix:**
1. **Minify all JS** — `npm run minify:js` exists but `.min.js` files not referenced in HTML
2. **Lazy-load chat widget** — load `chat.min.js` on first click of trigger button
3. **Bundle renderer + main + icons** → single `app.min.js` (~25KB)
4. **Keep animations separate** — only needed if GSAP loads

**HTML should reference minified versions:**
```html
<script src="assets/js/icons.min.js" defer></script>
<script src="assets/js/renderer.min.js" defer></script>
<!-- etc -->
```

---

### 2.2 CSS: Multiple Files, No Critical CSS Inlining
**Current:** 5 CSS files in `<head>`:
```html
<link rel="stylesheet" href="assets/css/main.css">
<link rel="stylesheet" href="assets/css/components.css">
<link rel="stylesheet" href="assets/css/animations.css">
<link rel="stylesheet" href="assets/css/utils.css">
<link rel="stylesheet" href="assets/css/chat.css">
```

**Issues:**
- 5 render-blocking requests
- No critical CSS inlined → hero styles delayed
- Chat CSS (unused until widget opens) blocks render

**Fix:**
1. **Bundle into single `main.min.css`** — `npm run minify:css` exists
2. **Inline critical CSS** (hero, nav, variables) in `<style>` in `<head>`
3. **Load non-critical with `media="print" onload="this.media='all'"`**
4. **Lazy-load chat.css** with chat widget JS

---

### 2.3 No Resource Hints for API Calls
**File:** `assets/js/chat.js` → calls `https://api.groq.com` and `data.json`

**Missing:**
```html
<link rel="preconnect" href="https://api.groq.com" crossorigin>
<link rel="dns-prefetch" href="https://api.groq.com">
<!-- data.json cache-busting -->
<script>fetch('data.json?v=1.0')</script>
```

**Fix:** Add preconnect for Groq API, cache-bust `data.json` fetch.

---

### 2.4 Content Security Policy: `unsafe-inline` on Styles
**File:** `index.html` line 33
```html
<meta http-equiv="Content-Security-Policy" content="... style-src 'self' 'unsafe-inline' https://fonts.googleapis.com; ...">
```

**Issue:** `'unsafe-inline'` on styles defeats CSP purpose. Required because:
- Inline styles in renderer.js (e.g., `style="--noise-grain: 0.22"` on body)
- Dynamic style injection for cursor glow (`hero.style.setProperty('--gx', ...)`)

**Fix:**
1. Move noise grain to CSS class: `<body class="noise noise--fine" data-grain="0.22">` + CSS `[data-grain="0.22"] { --noise-grain: 0.22 }`
2. Use CSS custom properties for cursor glow (already done) but set via class toggle, not inline style
3. Remove `'unsafe-inline'` from CSP

---

## 3. Medium Impact Issues (🟡 P2)

### 3.1 No HTTP Caching Headers (GitHub Pages Default)
GitHub Pages serves with:
- `Cache-Control: max-age=600` (10 minutes) for HTML
- No long-term caching for assets

**Fix (if custom domain + Cloudflare):**
- `/assets/*` → `Cache-Control: public, max-age=31536000, immutable` (1 year)
- `data.json` → `Cache-Control: public, max-age=300, must-revalidate`
- HTML → `Cache-Control: public, max-age=0, must-revalidate`

---

### 3.2 Large DOM Size
**Estimate:** ~1,200–1,500 nodes (7 project cards × 50 nodes + certs + hackathons + timeline)
**Impact:** Style recalc, layout, paint all slower.

**Fix:**
- Lazy-render sections below fold (IntersectionObserver → render on approach)
- Virtualize cert/hackathon horizontal lists (render 3, recycle)
- Or: paginate certifications

---

### 3.3 Chat Widget: Groq API Proxy Not Configured
**File:** `chat.js` line 11
```js
const AGENT_PROXY_URL = window.AGENT_PROXY_URL || '';
```
Empty → direct calls to Groq API from client (exposes API key if not proxied).

**Fix:** Set up Cloudflare Worker / Netlify Function as proxy, inject URL at build time.

---

### 3.4 `data.json` Fetch: No Cache Busting, No Error UI
**File:** `renderer.js` line 231
```js
const res = await fetch('data.json?v=' + version);
```
Version hardcoded to `'1.0'` — never changes.

**Fix:** 
- Use build timestamp or git hash: `data.json?v=20260802-abc123`
- Show skeleton/error state if fetch fails (currently just console.error)

---

## 4. Low Impact / Nice to Have (🟢 P3)

### 4.1 Service Worker for Offline
- Cache shell (HTML, CSS, JS, fonts)
- Stale-while-revalidate for `data.json`
- Adds PWA credibility

### 4.2 Font Subsetting
- Inter has 527 glyphs — portfolio uses ~80
- Subset to Latin + Latin-ext → ~15KB vs 50KB

### 4.3 SVG Icon Sprite
- `icons.js` inlines each SVG separately
- Single `<symbol>` sprite + `<use>` references → better caching

### 4.4 Remove Unused CSS
- `animations.css` has keyframes for `.load-animation` (disabled)
- `chat.css` loads globally but widget lazy
- PurgeCSS in build step

---

## 5. Build Pipeline Issues

### 5.1 Minification Not Hooked to Deploy
**package.json** has scripts but **HTML references unminified files**:
```html
<script src="assets/js/main.js" defer></script>  <!-- Should be main.min.js -->
<link rel="stylesheet" href="assets/css/main.css">  <!-- Should be main.min.css -->
```

**Fix:** Update HTML references after `npm run build`, or use build-time HTML transform.

---

### 5.2 No Lighthouse CI in GitHub Actions
**Missing:** Automated performance regression detection on PR.

**Add:** `.github/workflows/lighthouse.yml` with `treosh/lighthouse-ci-action`

---

## 6. Performance Fix Priority Order

| Priority | Issue | Effort | LCP/FCP Impact |
|----------|-------|--------|----------------|
| 🔴 P0 | Remove unused Lottie CDN script | Trivial | -100ms FCP |
| 🔴 P0 | Self-host GSAP, replace ScrollTrigger with IO | Medium | -200ms FCP, -150ms TBT |
| 🔴 P0 | Generate WebP images, add width/height | Low | -0.3s LCP, fix CLS |
| 🔴 P0 | Reference minified JS/CSS in HTML | Trivial | -150ms FCP |
| 🔴 P0 | Lazy-load chat widget + CSS | Medium | -18KB initial JS |
| 🟠 P1 | Inline critical CSS | Medium | -300ms FCP |
| 🟠 P1 | Preconnect/Preload fonts | Low | -100ms LCP |
| 🟠 P1 | Pause rain/particle animations off-screen | Low | -TBT, battery |
| 🟡 P2 | Cache-bust data.json with build hash | Low | Prevents stale data |
| 🟡 P2 | Set up Cloudflare caching rules | Low | Repeat visits |
| 🟢 P3 | Service Worker | Medium | Offline, repeat visits |
| 🟢 P3 | Font subsetting | Low | -30KB font |
| 🟢 P3 | Lighthouse CI | Medium | Regression prevention |

---

## 7. Estimated Post-Fix Scores

| Metric | Current | After P0 | After P0+P1 | Target |
|--------|---------|----------|-------------|--------|
| Performance | ~55 | ~75 | ~90 | 90+ |
| Accessibility | ~85 | ~90 | ~95 | 90+ |
| Best Practices | ~70 | ~85 | ~95 | 90+ |
| SEO | ~85 | ~90 | ~95 | 90+ |

---

## 8. Files to Modify

| File | Changes |
|------|---------|
| `index.html` | Remove Lottie, self-host GSAP, inline critical CSS, minified refs, preconnect/preload, CSP fix |
| `assets/js/main.js` | Gate animations behind IO/visibility, remove rain or pause off-screen |
| `assets/js/animations.js` | Replace ScrollTrigger with IntersectionObserver, single RAF loop |
| `assets/js/chat.js` | Lazy-load on trigger click, remove from defer list |
| `assets/js/renderer.js` | Add width/height to all images, cache-bust data.json |
| `package.json` | Update build to transform HTML refs to .min files |
| `.github/workflows/` | Add lighthouse-ci workflow |
| `assets/css/*.css` | Bundle & minify, purge unused |

---

*End of Performance Audit*