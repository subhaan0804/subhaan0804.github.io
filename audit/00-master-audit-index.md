# Master Audit Index & Remediation Plan
**Portfolio:** subhaan0804.github.io  
**Date:** 2026-08-02  
**Model:** Nemotron 3 Ultra 550B  
**Auditor:** AI Agent  

---

## Audit Files Generated

| File | Domain | Score | Critical Issues |
|------|--------|-------|-----------------|
| `01-ui-audit.md` | UI Design & Consistency | 6.5/10 | 5 card styles, 2 header systems, broken filters |
| `02-ux-audit.md` | User Experience | 5.5/10 | Recruiter journey broken, nav mismatch, mobile hero |
| `03-performance-audit.md` | Performance & Core Web Vitals | ~55/100 | Lottie/GSAP CDN, no WebP, rain canvas, unminified refs |
| `04-responsive-audit.md` | Responsive Design | 5/10 | Hero terminal overflow, achievement horizontal scroll, touch targets |
| `05-seo-audit.md` | SEO & Discoverability | 7/10 | Missing H1, CSP blocks images, no Search Console, mobile usability |
| `06-accessibility-audit.md` | Accessibility (WCAG 2.1 AA) | 6.5/10 | No H1, contrast fail, focus invisible, touch targets, no pause animations |

---

## Unified Priority Matrix (Cross-Audit)

### 🔴 P0 — DO FIRST (Blocks everything else)
| Issue | Audits Affected | Files | Effort |
|-------|----------------|-------|--------|
| **Fix CSP `img-src`** (blocks experience logos, visitor counter) | UI, SEO, Accessibility | `index.html` | 5 min |
| **Add `<h1>` to hero** (missing primary heading) | SEO, Accessibility | `renderer.js`, `main.css` | 10 min |
| **Fix project filter logic** (hides all cards on click) | UI, UX | `main.js`, `renderer.js` | 15 min |
| **Fix cert filter selector** (queries wrong class) | UI, UX | `main.js` | 5 min |
| **Fix nav order mismatch** (Education/Projects swapped) | UX, Accessibility | `index.html`, `main.js` | 10 min |
| **Fix CV download button** (`href=""` self-link) | UX, SEO, Accessibility | `data.json`, `renderer.js` | 5 min |
| **Remove unused Lottie CDN script** (50KB, never initialized) | Performance, SEO | `index.html` | 2 min |
| **Reference minified JS/CSS in HTML** (build outputs exist but unused) | Performance | `index.html` | 5 min |

---

### 🟠 P1 — HIGH IMPACT (Week 1)
| Issue | Audits Affected | Files | Effort |
|-------|----------------|-------|--------|
| **Self-host GSAP, replace ScrollTrigger with IntersectionObserver** | Performance, Accessibility | `animations.js`, `index.html`, `package.json` | 2 hrs |
| **Generate WebP images + add width/height** (fix CLS, LCP) | Performance, Responsive, SEO, UI | `package.json` (run), `renderer.js` | 1 hr |
| **Hero mobile: hide terminal, stack layout** | Responsive, UX, Accessibility | `main.css`, `renderer.js` | 1 hr |
| **Achievement strip: column layout + header on mobile** | Responsive, UI, UX, Accessibility | `main.css`, `renderer.js` | 30 min |
| **Project grid: 1→2→3 column responsive progression** | Responsive, UI, UX | `main.css` | 30 min |
| **Filter buttons: scrollable with fade mask (mobile)** | Responsive, UI, UX | `components.css`, `main.js` | 45 min |
| **Chat widget: full-width mobile + lazy load** | Responsive, Performance, Accessibility | `chat.js`, `chat.css`, `main.js` | 1 hr |
| **Fluid typography with `clamp()`** | Responsive, UI, Accessibility | `main.css` | 1 hr |
| **Touch targets ≥ 44×44px everywhere** | Responsive, Accessibility | `components.css`, `main.css` | 45 min |
| **Gold contrast `#F4D35E` → `#FFDF7A` (4.5:1)** | Accessibility, UI | `main.css` | 5 min |
| **Semantic heading hierarchy (H1→H2→H3)** | SEO, Accessibility, UI | `renderer.js`, `main.css` | 1 hr |
| **Add Search Console verification + submit sitemap** | SEO | `index.html`, `.github/workflows/` | 30 min |
| **Dynamic sitemap with section anchors** | SEO | `scripts/generate-sitemap.js`, workflow | 1 hr |
| **Add JobPosting schema for "Open to opportunities"** | SEO | `index.html` | 15 min |

---

### 🟡 P2 — MEDIUM IMPACT (Week 2)
| Issue | Audits Affected | Files | Effort |
|-------|----------------|-------|--------|
| **Project cards redesign: featured vs regular tiers** | UI, UX | `renderer.js`, `components.css`, `main.css` | 4 hrs |
| **Unify card surfaces (single `.card` component)** | UI | `components.css`, `main.css`, `renderer.js` | 2 hrs |
| **Unify section headers (gradient everywhere)** | UI | `renderer.js`, `main.css` | 1 hr |
| **Unify filter button classes (`.filter-btn` only)** | UI | `components.css`, `main.js`, `renderer.js` | 1 hr |
| **Experience bullets: add quantifiable metrics** | UX, SEO | `data.json` | 30 min |
| **Skills: tiered proficiency display** | UX, UI | `renderer.js`, `components.css` | 1 hr |
| **Hackathon cards: unique images per entry** | UI, UX | `data.json`, `renderer.js` | 1 hr |
| **Certifications: scroll affordance (fade mask)** | UI, Responsive | `components.css` | 30 min |
| **Inline critical CSS (hero, nav, variables)** | Performance | `index.html`, build script | 1 hr |
| **Lazy-load chat widget + CSS on trigger click** | Performance | `chat.js`, `main.js`, `index.html` | 1 hr |
| **Preconnect/preload fonts, cache-bust data.json** | Performance | `index.html`, `renderer.js` | 30 min |
| **Gate all RAF loops behind `prefers-reduced-motion`** | Performance, Accessibility | `main.js`, `animations.js` | 30 min |
| **Pause/stop/hide control for animations** | Accessibility | `main.js`, `index.html` (footer toggle) | 45 min |
| **Live region for filter results announcements** | Accessibility | `main.js`, `renderer.js` | 30 min |
| **Chat widget: focus trap, Esc close, focus management** | Accessibility | `chat.js` | 1 hr |

---

### 🟢 P3 — POLISH (Week 3+)
| Issue | Audits Affected | Files | Effort |
|-------|----------------|-------|--------|
| **Service Worker for offline caching** | Performance | `sw.js`, workflow | 2 hrs |
| **Font subsetting (Inter Latin only)** | Performance | Build script | 30 min |
| **SVG icon sprite** | Performance | `icons.js`, `renderer.js` | 1 hr |
| **Lighthouse CI in GitHub Actions** | Performance, SEO | `.github/workflows/lighthouse.yml` | 1 hr |
| **Technical blog (2–3 articles)** | SEO | New files | 4+ hrs |
| **Featured GitHub repos section** | SEO, UX | `renderer.js`, `data.json` | 1 hr |
| **Testimonials from mentors** | SEO, UX | `data.json`, `renderer.js` | 30 min |
| **High contrast mode support** | Accessibility | `main.css` | 1 hr |
| **PurgeCSS in build** | Performance | Build config | 30 min |

---

## Remediation Sequence (Recommended Order)

### Phase 1: Critical Fixes (Day 1–2)
```bash
# 1. Fix CSP, H1, CV button, nav order, minified refs
# 2. Remove Lottie, fix filter selectors
# 3. Verify Search Console, submit sitemap
```

### Phase 2: Performance + Mobile Foundation (Day 3–5)
```bash
# 1. Self-host GSAP, replace ScrollTrigger
# 2. Generate WebP: npm run images:webp
# 3. Add width/height to all images in renderer
# 4. Fluid typography + spacing tokens
# 5. Hero mobile stack + achievement column
# 6. Project grid responsive + filter scroll
# 7. Touch targets + gold contrast fix
```

### Phase 3: Animation Cleanup (Day 6)
```bash
# 1. Gate rain/particles behind reduced motion + visibility
# 2. Add pause animations toggle
# 3. Inline critical CSS
# 4. Lazy-load chat widget
```

### Phase 4: Content & Structure (Day 7–10)
```bash
# 1. Semantic heading hierarchy
# 2. Project card redesign (featured vs regular)
# 3. Unify card surfaces + section headers + filter buttons
# 4. Add metrics to experience bullets
# 5. Skills tiered display
# 6. Hackathon unique images
```

### Phase 5: SEO + Accessibility Polish (Day 11–14)
```bash
# 1. Dynamic sitemap + JobPosting schema
# 2. Focus visible system + live regions
# 3. Chat widget accessibility
# 4. Technical blog posts
# 5. Lighthouse CI
```

---

## File Modification Summary

| File | P0 | P1 | P2 | P3 | Total Changes |
|------|----|----|----|----|---------------|
| `index.html` | 6 | 4 | 1 | 1 | 12 |
| `assets/js/main.js` | 3 | 5 | 4 | 1 | 13 |
| `assets/js/renderer.js` | 3 | 4 | 5 | 0 | 12 |
| `assets/css/main.css` | 2 | 7 | 3 | 1 | 13 |
| `assets/css/components.css` | 1 | 4 | 4 | 0 | 9 |
| `assets/js/animations.js` | 1 | 3 | 1 | 0 | 5 |
| `assets/js/chat.js` | 1 | 2 | 2 | 0 | 5 |
| `data.json` | 1 | 1 | 2 | 1 | 5 |
| `package.json` / build | 1 | 2 | 1 | 2 | 6 |
| `.github/workflows/` | 1 | 1 | 0 | 1 | 3 |
| New files | 0 | 1 | 0 | 3 | 4 |

---

## Success Metrics (Post-Remediation Targets)

| Metric | Current | Target | Measurement |
|--------|---------|--------|-------------|
| Lighthouse Performance | ~55 | ≥ 90 | Lighthouse CI |
| Lighthouse Accessibility | ~80 | ≥ 95 | Lighthouse CI |
| Lighthouse Best Practices | ~70 | ≥ 95 | Lighthouse CI |
| Lighthouse SEO | ~85 | ≥ 95 | Lighthouse CI |
| Core Web Vitals (Field) | Fail | Pass | Search Console / CrUX |
| Mobile Usability | Fail | Pass | Search Console |
| WCAG 2.1 AA | ~65% | 100% | axe-core / manual |
| Recruiter Task Time (Featured Project) | ~45s | < 15s | User testing |
| Keyboard Navigation | Partial | Full | Manual test |
| Touch Target Compliance | ~30% | 100% | Manual test |

---

## Agent Instructions for Remediation

When fixing issues, follow these principles:

1. **Don't break existing functionality** — test each change in browser
2. **Mobile-first CSS** — write base styles for mobile, enhance up
3. **Semantic HTML** — use proper heading tags, landmarks, ARIA only when needed
4. **Performance budget** — every KB must justify itself
5. **Accessibility by default** — focus visible, contrast, touch targets, reduced motion
6. **Design token consistency** — use CSS custom properties, not hardcoded values
7. **Delete dead code** — unused Lottie, holographic certs, rain canvas (or gate it)
8. **Test on real devices** — iPhone SE (375px), iPad (768px), Desktop (1440px)

---

## Quick Reference: Most Important Fixes

| If you only fix 5 things, fix these: |
|--------------------------------------|
| 1. **Add `<h1>` to hero** — unlocks SEO + accessibility |
| 2. **Fix CSP `img-src`** — unblocks images, fixes UX |
| 3. **Hero mobile stack** — fixes 50%+ traffic experience |
| 4. **Project filter logic** — makes projects explorable |
| 5. **Self-host GSAP + remove Lottie** — biggest perf win |

---

*End of Master Audit Index*