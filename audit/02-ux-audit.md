# UX Audit Report
**Portfolio:** subhaan0804.github.io  
**Date:** 2026-08-02  
**Model:** Nemotron 3 Ultra 550B  
**Auditor:** AI Agent  

---

## Executive Summary

The portfolio presents a **strong technical narrative** with impressive projects (HealthEasy's HIPAA-aligned architecture, Civic Grievance's PostGIS routing), but the **user experience fails to communicate this effectively to a recruiter**. Critical information is buried, navigation is confusing, and the site doesn't guide the visitor toward the "hire me" conversion.

**Overall UX Score: 5.5/10** — Great content, poor presentation hierarchy.

---

## 1. Recruiter Journey Analysis

### The 30-Second Recruiter Scan
Recruiters spend ~30 seconds on a portfolio. What they see in order:

| Time | Viewport | What They See | Problem |
|------|----------|---------------|---------|
| 0–3s | Hero | Name, title, terminal mock, CTAs | **Good** — clear identity |
| 3–8s | Achievement Strip | 5 numbers with tiny labels | **Confusing** — no section header, "2434#" meaningless without context |
| 8–15s | About | Long paragraph, philosophy quote | **OK** but text-heavy |
| 15–25s | Experience | Timeline with 2 entries | **Good** but headers inconsistent |
| 25–30s | Projects | Grid of 7 similar cards | **Fail** — can't distinguish flagship from hackathon |

**Result:** Recruiter leaves not knowing: *What's your best work? What's your core strength?*

---

## 2. Information Architecture Issues

### 2.1 Section Order Doesn't Match Narrative Priority
**Current Order:** Hero → Achievements → About → Experience → Education → Skills → Projects → Certifications → Hackathons → Contact

**Optimal for Backend Engineer:**
```
Hero → About (2 lines) → Featured Projects (2) → Experience → Skills → Other Projects → Contact
```
- Education/Certifications/Hackathons → Footer or collapsible
- Achievements → Inline in Hero or About, not separate section

### 2.2 Projects Section: No Visual Hierarchy
All 7 projects rendered identically. Recruiter cannot tell:
- Which 2 are flagship (months of work, production systems)
- Which 5 are hackathon builds (24–48 hours)
- Which demonstrate backend depth vs full-stack breadth

**Fix:** Visual tiering (detailed in UI audit) + explicit "Featured" badge.

### 2.3 Skills Section: Flat List, No Proficiency Signal
Current: 6 categories × ~8 tags each = 48 tags. All equal weight.
**Recruiter question:** "Are you *actually* good at Kubernetes or just used it once?"

**Fix:** 
- Tier 1 (Deep): Python, FastAPI, Docker, PostgreSQL, Kubernetes, Rust (learning)
- Tier 2 (Working): Node.js, React, MongoDB, Redis, GitHub Actions
- Tier 3 (Familiar): Vue, Flutter, Terraform, etc.
- Show tiers visually (column layout, not flat wrap)

---

## 3. Navigation & Wayfinding

### 3.1 Nav Order Mismatch (Bug)
**Navbar:** Home → About → Experience → **Education** → Skills → **Projects** → Certifications → Hackathons → Contact
**Page Scroll:** Hero → About → Experience → **Projects** → Skills → **Education** → ...

**Impact:** `IntersectionObserver` highlights wrong nav item. User clicks "Education" in nav, scrolls to Projects.

### 3.2 Mobile Navigation Broken
- Hamburger menu opens but **no visual indication of current section**
- Long list (9 items) — consider grouping: "Work" (Exp, Projects), "Background" (Skills, Edu, Certs, Hackathons), "Connect"
- Close button (×) too small on mobile (12px)

### 3.3 No "Back to Top" on Long Pages
Page height > 3000px. No sticky CTA or footer link to return to hero.

---

## 4. Content Presentation Issues

### 4.1 Hero CTAs Don't Match Recruiter Intent
| Button | Current Action | Better Action |
|--------|---------------|---------------|
| View Projects | Scroll to #projects | **Scroll to Featured Projects** (anchor to #projects-featured) |
| Download CV | `href=""` (self-link, broken) | **Direct PDF download** or hide if no CV |
| GitHub | External link | **Keep** but add `rel="noopener"` |

### 4.2 About Section: Wall of Text
Current: 3 paragraphs + philosophy callout = ~200 words.
**Recruiter reads:** First 2 lines, then skims.

**Fix:** 
- 2-sentence hook above fold
- "Read more" expandable for full bio
- Philosophy quote as distinct callout (already good)

### 4.3 Experience Bullets: Output-Focused, Not Impact-Focused
Current: "Built X using Y" → **What changed?**
- "Reduced manual developer operations and decreased deployment cycle time" — **by how much?**
- "Implemented security protocols" — **which standards? SOC2? OWASP?**

**Fix:** Add metrics to every bullet:
```
→ Built ZUGFeRD e-invoicing pipeline (EN 16931) processing 500+ docs/day, 99.2% validation accuracy
→ Kubernetes/KEDA autoscaling cut LLM query latency 40% and reduced GPU costs 30%
```

### 4.4 Project Descriptions: Problem Buried
Current order: Title → Subtitle → Description → Problem (4th)
**Fix:** Problem-first narrative:
```
HealthEasy
"Clinical decisions need AI speed without cloud privacy risk."
→ RAG-assisted diagnosis, local GPU inference, Tailscale VPN, RAGAS-validated
→ FastAPI · React · Expo · ChromaDB · Ollama · Tailscale
[GitHub] [Live Demo] [Architecture]
```

---

## 5. Interaction Design Issues

### 5.1 Deep Dive Toggles: Hidden Value
Project cards hide the most impressive technical details behind "Deep Dive" toggles.
**Recruiter behavior:** Won't click toggles on 7 cards.

**Fix:** Show 2–3 key decisions **on card face** for featured projects. Keep toggle only for extended architecture diagrams.

### 5.2 Filter Buttons: No Feedback
- Click filter → cards hide instantly (no transition)
- No loading state if filtering large dataset
- Active state visible but no "X results found" count

**Fix:** Add 150ms fade transition + result count badge on filter bar.

### 5.3 Chat Widget: Novelty Over Utility
AI chat widget floats on every page.
**Pros:** Demonstrates LLM integration skill
**Cons:** 
- Obscures content on mobile (bottom-right fixed)
- Recruiter unlikely to use it
- No clear affordance — "Ask AI" doesn't communicate value

**Fix:** 
- Make it a **demo showcase** in Projects section instead of global widget
- Or: Add specific prompts: "Ask about HealthEasy architecture", "Explain Civic Grievance routing"

### 5.4 Rain Canvas: Performance Cost, No Value
`initRainEffect()` runs continuous `requestAnimationFrame` on every page.
- Mobile battery drain
- No user control to disable
- Visual noise over content

**Fix:** 
- Disable on mobile (`prefers-reduced-motion` or `hover: none`)
- Add toggle in footer
- Or remove entirely — it's decorative, not functional

---

## 6. Mobile UX Critical Issues

### 6.1 Hero Terminal Mock: Unusable on Mobile
- Fixed 420px width → horizontal overflow or crushed
- Monospace text at 0.84rem unreadable on 375px viewport
- No touch interaction (it's a visual mock)

**Fix:** 
- Hide terminal mock on mobile (< 768px)
- Show Lottie animation instead (lighter, scales)
- Or: Stack hero visual below text, full-width

### 6.2 Achievement Strip: Horizontal Scroll on Mobile
5 items × 160px min-width = 800px → horizontal scroll on mobile.
**Current:** `flex: 1 1 160px` with `overflow-x: auto` on container? No — container has no overflow handling.

**Fix:**
```css
@media (max-width: 768px) {
  .achievement-strip {
    flex-direction: column;
    margin-inline: 1rem;
  }
  .achievement-item {
    border-right: none;
    border-bottom: 1px solid rgba(255,255,255,0.05);
  }
  .achievement-item:last-child { border-bottom: none; }
}
```

### 6.3 Project Cards: 3-Column Grid Breaks on Mobile
`grid-template-columns: repeat(3, 1fr)` → 3 tiny cards on 375px.

**Fix:**
```css
#projects-grid {
  grid-template-columns: 1fr;
}
@media (min-width: 600px) { grid-template-columns: repeat(2, 1fr); }
@media (min-width: 1024px) { grid-template-columns: repeat(3, 1fr); }
```

### 6.4 Filter Buttons: Horizontal Scroll on Mobile
9 filter buttons (All, AI/ML, Infrastructure, Full Stack, Android, Hackathon, plus cert filters) → overflow.

**Fix:** 
- Scrollable chip row with `overflow-x: auto` + scroll snap
- Or: Dropdown select on mobile, chips on desktop

### 6.5 Certifications: Horizontal Scroll Indicators Missing
`.cert-grid` uses horizontal scroll but no visual cue (scrollbar hidden, no fade mask).

**Fix:** Add gradient fade mask on right edge:
```css
.cert-grid::after {
  content: '';
  position: absolute;
  right: 0; top: 0; bottom: 0;
  width: 80px;
  background: linear-gradient(90deg, transparent, var(--clr-bg));
  pointer-events: none;
}
```

---

## 7. Accessibility Gaps

| Issue | WCAG | Fix |
|-------|------|-----|
| Skip link exists but only targets `#main` | 2.4.1 | Add skip to `#projects-featured` |
| Terminal mock has `aria-hidden="true"` — correct | — | Good |
| Lottie canvas has no `aria-label` | 1.1.1 | Add descriptive label |
| Filter buttons: no `aria-pressed` state | 1.3.1 | Add `aria-pressed="true/false"` |
| Deep dive toggles: `aria-expanded` managed ✓ | 1.3.1 | Good |
| Color contrast: Gold on dark bg ~3.2:1 | 1.4.3 | Fails AA (4.5:1). Use `#FFDF7A` instead of `#F4D35E` |
| Focus indicators: Custom but weak on some elements | 2.4.7 | Ensure 2px solid `--clr-gold` on all focusables |
| Reduced motion: Respected in CSS ✓ | 2.3.3 | Good |

---

## 8. Conversion Optimization (Recruiter → Contact)

### 8.1 Contact Section: Minimal
Current: Email link + social icons. No:
- Preferred contact method
- Response time expectation
- Availability calendar link (Calendly)
- "I'm looking for..." statement

### 8.2 No "Download Resume" Fallback
CV button broken (`href=""`). Even if fixed, no HTML fallback:
```html
<a href="assets/cv/subhaan-shaikh-resume.pdf" download class="cta-btn cta-fill">
  <svg>...</svg> Download Résumé (PDF)
</a>
```

### 8.3 No Structured Data for JobPosting
Add `JobPosting` schema for "Open to opportunities" — appears in Google Jobs.

---

## 9. UX Fix Priority Order

| Priority | Issue | Effort | Recruiter Impact |
|----------|-------|--------|------------------|
| 🔴 P0 | Fix CV download button (broken link) | Trivial | High — can't get resume |
| 🔴 P0 | Fix nav order mismatch (Education/Projects swapped) | Trivial | High — broken wayfinding |
| 🔴 P0 | Project filter logic broken (hides all cards) | Low | High — projects inaccessible |
| 🟠 P1 | Restructure section order (Featured projects ↑) | Medium | High — changes narrative |
| 🟠 P1 | Mobile hero: hide terminal, show Lottie/stack | Medium | High — 50%+ traffic mobile |
| 🟠 P1 | Achievement strip: add header, fix mobile layout | Low | Medium — confusing metrics |
| 🟠 P1 | Skills: tiered proficiency display | Medium | Medium — signals depth |
| 🟡 P2 | Project cards: problem-first, featured tier visible | High | High — showcases best work |
| 🟡 P2 | Experience bullets: add metrics | Low | Medium — proves impact |
| 🟡 P2 | Contact section: add Calendly, availability | Low | Medium — converts interest |
| 🟢 P3 | Chat widget: relocate to Projects demo | Low | Low — novelty |
| 🟢 P3 | Rain canvas: disable mobile or remove | Low | Low — perf/UX |
| 🟢 P3 | Certifications: add scroll affordance | Low | Low — minor |

---

## 10. Recruiter Persona Test Scenarios

### Scenario A: "Backend Engineer hiring for Kubernetes/FastAPI role"
**Current path:** Hero → scroll past achievements → About → Experience → Projects (7 cards) → Find HealthEasy → Click Deep Dive → See K8s tags
**Time:** ~45 seconds
**Optimized path:** Hero → "View Featured Projects" → HealthEasy card shows "Kubernetes/KEDA autoscaling" on face → Click GitHub
**Time:** ~15 seconds

### Scenario B: "Looking for Rust interest"
**Current:** Must read About philosophy quote → Skills list → Find "Rust (learning)" in 48 tags
**Optimized:** Skills tiered → "Deep: Rust (learning)" prominent

### Scenario C: "Mobile-only recruiter on commute"
**Current:** Broken hero, horizontal scroll achievements, tiny project cards, chat widget covering content
**Optimized:** Stacked hero, vertical achievements, single-column projects, no floating widget

---

## 11. Files to Modify (for Agent)

| File | UX Changes |
|------|------------|
| `index.html` | Section reorder, add `#projects-featured` anchor, fix CV href |
| `data.json` | Add metrics to experience bullets, add `tier` to skills, add `featured` flag to projects |
| `assets/js/renderer.js` | Restructure project rendering (featured vs regular), fix achievement strip header, mobile hero logic |
| `assets/js/main.js` | Fix nav order, add filter transitions, mobile filter dropdown |
| `assets/css/main.css` | Mobile breakpoints for hero, achievements, projects grid, skills tiers |
| `assets/css/components.css` | Card tier variants, filter button mobile styles |

---

*End of UX Audit*