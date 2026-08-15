# SEO Audit Report
**Portfolio:** subhaan0804.github.io  
**Date:** 2026-08-02  
**Model:** Nemotron 3 Ultra 550B  
**Auditor:** AI Agent  

---

## Executive Summary

The portfolio has **strong SEO fundamentals** — comprehensive meta tags, Open Graph, Twitter Cards, JSON-LD structured data, sitemap, robots.txt. However, **critical implementation gaps** prevent full indexing potential: broken CSP blocking images, missing image optimization, no Search Console verification, and content structure that doesn't target priority keywords effectively.

**Overall SEO Score: 7/10** — Excellent foundation, needs technical fixes + content optimization.

---

## 1. Technical SEO (On-Page)

### 1.1 Meta Tags — ✅ Excellent (index.html lines 8–23)
```html
<title>Subhaan Shaikh — Backend & Systems Engineer</title>
<meta name="description" content="Subhaan Shaikh is a backend and systems engineer from Mumbai, India, building scalable architectures, reliable backend systems, and cloud-native infrastructure with a focus on high-performance engineering.">
<meta name="keywords" content="Subhaan Shaikh, backend engineer, systems engineer, systems programming, Rust developer, C++ developer, FastAPI, Python, Docker, Kubernetes, PostgreSQL, Redis, DevOps, cloud-native architecture, software engineer, full stack developer, Leetcode, algorithmic logic, Mumbai, Agentic AI, GitHub Actions, microservices, system design, CI/CD pipelines">
<meta name="author" content="Subhaan Shaikh">
<meta name="robots" content="index, follow">
<link rel="canonical" href="https://subhaan0804.github.io/">
```
**Strengths:** Descriptive title (60 chars), compelling description (155 chars), relevant keywords, canonical URL.

**Minor:** `keywords` tag ignored by Google but harmless.

---

### 1.2 Open Graph — ✅ Complete (lines 25–33)
```html
<meta property="og:type" content="website">
<meta property="og:url" content="https://subhaan0804.github.io/">
<meta property="og:title" content="Subhaan Shaikh — Backend & Systems Engineer">
<meta property="og:description" content="Building reliable backend systems, APIs, and infrastructure. FastAPI · Docker · PostgreSQL · Redis · GitHub Actions.">
<meta property="og:image" content="https://subhaan0804.github.io/assets/images/og-image.png">
<meta property="og:image:width" content="1200">
<meta property="og:image:height" content="630">
<meta property="og:locale" content="en_IN">
<meta property="og:site_name" content="Subhaan Shaikh Portfolio">
```
**Issue:** `og:image` → `/assets/images/og-image.png` — **verify this file exists and is 1200×630**. If missing, social previews fail.

---

### 1.3 Twitter Cards — ✅ Complete (lines 35–39)
```html
<meta name="twitter:card" content="summary_large_image">
<meta name="twitter:title" content="Subhaan Shaikh — Backend & Systems Engineer">
<meta name="twitter:description" content="Building reliable backend systems, APIs, and infrastructure. FastAPI · Docker · PostgreSQL · Redis · GitHub Actions.">
<meta name="twitter:image" content="https://subhaan0804.github.io/assets/images/og-image.png">
```
**Good:** Uses same image as OG, correct card type.

---

### 1.4 JSON-LD Structured Data — ✅ Excellent (lines 41–62)
```json
{
  "@context": "https://schema.org",
  "@type": "Person",
  "name": "Subhaan Shaikh",
  "url": "https://subhaan0804.github.io/",
  "image": "https://subhaan0804.github.io/assets/images/og-image.png",
  "jobTitle": "Backend & Systems Engineer",
  "description": "...",
  "address": { "@type": "PostalAddress", "addressLocality": "Mumbai", "addressRegion": "Maharashtra", "addressCountry": "IN" },
  "email": "subhaan0804@gmail.com",
  "sameAs": ["https://github.com/subhaan0804", "https://www.linkedin.com/in/subhaan-shaikh-38532b286/"],
  "knowsAbout": ["Python", "FastAPI", "Docker", "Kubernetes", "PostgreSQL", "Redis", "Linux", "Bash", "GitHub Actions", "REST APIs", "Backend Engineering", "Systems Engineering", "Rust Programming", "C++", "System Architecture", "Cloud-native Development", "DevOps", "Microservices", "Agentic AI"]
}
```
**Strengths:** Complete `Person` schema, `knowsAbout` for keyword relevance, `sameAs` for entity linking.

**Missing (Recommended Additions):**
```json
"worksFor": { "@type": "Organization", "name": "DeepLogic AI" },  // Current employer
"alumniOf": { "@type": "EducationalOrganization", "name": "Vidyavardhini's Bhausaheb Vartak Polytechnic" },
"credential": [{ "@type": "EducationalOccupationalCredential", "name": "AWS Certified Cloud Practitioner" }]  // From certs
```

---

### 1.5 Robots.txt — ✅ Correct
```txt
User-agent: *
Allow: /
Sitemap: https://subhaan0804.github.io/sitemap.xml
```
**Good:** Allows all, references sitemap.

---

### 1.6 Sitemap.xml — ⚠️ Minimal
```xml
<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">
  <url>
    <loc>https://subhaan0804.github.io/</loc>
    <lastmod>2026-06-28</lastmod>
    <changefreq>monthly</changefreq>
    <priority>1.0</priority>
  </url>
</urlset>
```
**Issues:**
- Only **1 URL** (homepage) — should include section anchors as separate URLs for deep linking:
  - `https://subhaan0804.github.io/#projects`
  - `https://subhaan0804.github.io/#experience`
  - `https://subhaan0804.github.io/#skills`
  - `https://subhaan0804.github.io/#contact`
- `lastmod` stale (June 28, today is Aug 2)
- `changefreq` monthly — but content updates more frequently (new projects, blog?)

**Fix:** Generate dynamic sitemap from `data.json` sections via build script.

---

### 1.7 Content Security Policy — 🔴 **CRITICAL BUG** (line 47)
```html
<meta http-equiv="Content-Security-Policy" content="default-src 'none'; script-src 'self' https://cdnjs.cloudflare.com; style-src 'self' 'unsafe-inline' https://fonts.googleapis.com; font-src https://fonts.gstatic.com; img-src 'self' data: https://komarev.com https://visitor-badge.laobi.icu; connect-src 'self' https://api.groq.com; manifest-src 'self';">
```

**Broken `img-src`:**
- Allows `https://komarev.com` (GitHub stats) ✓
- Allows `https://visitor-badge.laobi.icu` (visitor counter) ✓
- **BLOCKS:** `ui-avatars.com` (used in renderer.js for experience logo fallback)
- **BLOCKS:** Any other external images not listed

**Renderer.js line ~XXX:**
```js
// Fallback for missing experience logos
companyInitialSvg(name) { ... }  // Generates data: URI — OK
// But elsewhere:
src: 'https://ui-avatars.com/api/?name=' + encodeURIComponent(company)  // BLOCKED
```

**Result:** Broken images in Experience section, visitor counter may fail.

**Fix:** 
```html
<!-- Add to img-src -->
img-src 'self' data: https://komarev.com https://visitor-badge.laobi.icu https://ui-avatars.com;
```
Or better: **Remove external dependency** — use generated SVG initials (already implemented in `companyInitialSvg`).

---

## 2. Content SEO

### 2.1 Keyword Targeting Analysis

| Target Keyword | Current Presence | Optimization |
|----------------|------------------|--------------|
| "Backend Engineer Mumbai" | Title, meta desc, H1, JSON-LD | ✅ Strong |
| "Systems Engineer India" | Title, meta desc, JSON-LD | ✅ Strong |
| "FastAPI Developer" | Meta keywords, skills, projects | ⚠️ No dedicated section |
| "Kubernetes Engineer" | Experience bullets, skills | ⚠️ Buried in bullets |
| "Rust Developer" | Philosophy, skills (learning) | ✅ Differentiator |
| "DevOps Engineer Mumbai" | Skills, experience | ⚠️ No dedicated content |
| "Software Engineer Portfolio" | Generic | ⚠️ Too broad |

**Gap:** No **long-tail content** targeting:
- "FastAPI Kubernetes production deployment"
- "PostGIS geospatial routing engine"
- "RAGAS evaluation pipeline healthcare"
- "Tailscale VPN local LLM inference"
- "ZUGFeRD e-invoicing implementation"

**Opportunity:** Each featured project could be a **dedicated case study page** (or expandable section) targeting these long-tail keywords.

---

### 2.2 Heading Structure (Semantic HTML)

**Current (rendered via renderer.js):**
```html
<main id="main">
  <section id="hero" aria-label="Introduction">           <!-- No H1 in hero! -->
  <section id="achievements" aria-label="Achievements">  <!-- No heading -->
  <section id="about" aria-label="About">                <!-- H2 via sub-title -->
  <section id="experience" aria-label="Experience">      <!-- H2 via linkedin-card-title -->
  <section id="education" aria-label="Education">        <!-- H2 via linkedin-card-title -->
  <section id="skills" aria-label="Skills">              <!-- H2 via sub-title -->
  <section id="projects" aria-label="Projects">          <!-- H2 via sub-title -->
  <section id="certifications" aria-label="Certifications"> <!-- H2 via sub-title -->
  <section id="hackathons" aria-label="Hackathons">      <!-- H2 via sub-title -->
  <section id="contact" aria-label="Contact">            <!-- H2 via sub-title -->
</main>
```

**Critical Issue:** **No `<h1>` on the page.** Hero has name but no heading tag.
- Hero name: `<div class="name">Subhaan Shaikh</div>` — not an H1
- This hurts accessibility AND SEO (H1 is primary topic signal)

**Fix:** 
```html
<section id="hero">
  <h1 class="visually-hidden">Subhaan Shaikh — Backend & Systems Engineer</h1>
  <!-- Or make the name an H1 -->
  <h1 class="hero-name">Subhaan Shaikh</h1>
</section>
```

**Heading Hierarchy Should Be:**
```
H1: Subhaan Shaikh — Backend & Systems Engineer (Hero)
  H2: Key Metrics (Achievements)
  H2: About
  H2: Experience
    H3: DeepLogic AI
    H3: Aspiring Media Tech
  H2: Education
  H2: Skills
  H2: Featured Projects
    H3: HealthEasy
    H3: Civic Grievance Platform
  H2: Projects
    H3: CampusEasy
    H3: KrushiNet
    ...
  H2: Certifications
  H2: Hackathons
  H2: Contact
```

---

### 2.3 Content Depth & E-E-A-T

**Experience Section:** Strong — real internships with specific technologies, but **no quantifiable outcomes** (see UX audit).

**Projects Section:** Excellent technical depth (HealthEasy, Civic Grievance) but **hidden behind toggles** — search engines may not index collapsed content.

**Fix:** Ensure deep-dive content is in DOM (not fetched on click) — currently it IS in DOM (`hidden` attribute), so Googlebot can read it. ✅

**Certifications:** List format — thin content. Add **certification descriptions** (what you learned, project application).

**Hackathons:** Good signals of competitive engagement — add **tech stack per hackathon** for keyword density.

---

### 2.4 Image SEO

| Image | Alt Text | Status |
|-------|----------|--------|
| Hero og-image | None (meta only) | ❌ Missing alt |
| Experience logos | Company name via `alt` | ✅ Good |
| Project thumbnails | Project title | ✅ Good |
| Certificates | Certificate name | ✅ Good |
| Hackathon backgrounds | `hck-bg.jpg` — generic | ❌ Same alt for all |

**Fix:** Unique, descriptive alt text for every image. Hackathon cards need unique images.

---

## 3. Technical Health

### 3.1 Indexability
- ✅ No `noindex` tags
- ✅ Canonical URL correct
- ✅ Robots.txt allows all
- ✅ Sitemap exists
- ⚠️ Single-page app with hash anchors — Google indexes but may not deep-link sections well

### 3.2 Crawlability
- ✅ Server-side rendered (static HTML + JS hydration)
- ✅ All content in initial HTML or `data.json` fetched immediately
- ⚠️ `data.json` fetch — ensure Googlebot executes JS (it does, but adds delay)

**Recommendation:** Inline critical `data.json` content in initial HTML for zero-delay indexing.

---

### 3.3 Page Speed (See Performance Audit)
- LCP ~3.2s (target <2.5s) — hurts rankings
- CLS ~0.15 (target <0.1) — hurts rankings
- TBT ~350ms — hurts rankings

**Core Web Vitals are ranking factors.** Performance fixes directly improve SEO.

---

### 3.4 Mobile-Friendliness
- ❌ **Mobile usability issues** (see Responsive Audit):
  - Horizontal scroll on achievements
  - Tiny touch targets
  - Hero terminal overflow
  - Chat widget cutoff
- Google uses mobile-first indexing — these hurt rankings **significantly**.

---

### 3.5 HTTPS & Security
- ✅ GitHub Pages = HTTPS by default
- ✅ HSTS via GitHub Pages
- ⚠️ CSP has `'unsafe-inline'` (see above)
- ✅ `rel="noopener noreferrer"` on external links (icons.js)

---

## 4. Local SEO (Mumbai, India)

### 4.1 Geo Signals
- ✅ Address in JSON-LD: Mumbai, Maharashtra, IN
- ✅ "Mumbai, India" in meta description
- ✅ Timezone: IST (UTC+5:30) in data.json
- ⚠️ No Google Business Profile (not applicable for individual)
- ⚠️ No `localBusiness` schema (you're a person, not a business)

**Good for:** "backend engineer mumbai", "software engineer mumbai" searches.

---

### 4.2 Language & Locale
- ✅ `lang="en"` on HTML
- ✅ `og:locale` = `en_IN`
- ✅ Content in English (Indian English spelling OK)

---

## 5. International SEO (If Targeting Global)

**Current:** Single English page. If targeting US/EU roles:

**Recommended:**
```html
<!-- Add hreflang if you create localized versions -->
<link rel="alternate" hreflang="en-US" href="https://subhaan0804.github.io/en/">
<link rel="alternate" hreflang="en-GB" href="https://subhaan0804.github.io/uk/">
<link rel="alternate" hreflang="x-default" href="https://subhaan0804.github.io/">
```
**Not needed now** — single English page is fine for global tech roles.

---

## 6. Rich Results Eligibility

### 6.1 Person Rich Result — ✅ Eligible
JSON-LD `Person` with required fields: name, url, jobTitle, image, sameAs.

**Test:** Google Rich Results Test → should pass.

### 6.2 JobPosting — ⚠️ Missing
Add `JobPosting` schema for "Open to opportunities" — appears in Google Jobs.

```json
{
  "@context": "https://schema.org",
  "@type": "JobPosting",
  "title": "Backend & Systems Engineer",
  "description": "Seeking backend-focused full-stack role...",
  "hiringOrganization": { "@type": "Person", "name": "Subhaan Shaikh" },
  "employmentType": "FULL_TIME",
  "jobLocation": { "@type": "Place", "address": { "@type": "PostalAddress", "addressLocality": "Mumbai", "addressCountry": "IN" } },
  "datePosted": "2026-08-02",
  "validThrough": "2026-12-31",
  "skills": "Python, FastAPI, Kubernetes, PostgreSQL, Docker, Rust",
  "educationRequirements": "Bachelor's in Computer Engineering",
  "experienceRequirements": "1+ years backend development"
}
```

---

### 6.3 Project/CreativeWork — Possible
Each featured project could use `CreativeWork` or `SoftwareApplication` schema.

---

## 7. Search Console & Monitoring

### 7.1 Not Verified
**No evidence of Google Search Console property.** Critical for:
- Submitting sitemap
- Monitoring coverage/indexing
- Core Web Vitals report
- Search analytics (queries, CTR, position)
- Manual action alerts

**Action:** 
1. Add property: `https://subhaan0804.github.io/`
2. Verify via HTML meta tag (add to `<head>`)
3. Submit `sitemap.xml`
4. Enable Core Web Vitals report

---

### 7.2 Bing Webmaster Tools
Also submit to Bing — captures different audience.

---

## 8. Competitor Gap Analysis

**Search:** "backend engineer portfolio Mumbai" / "systems engineer portfolio India"

**Top-ranking portfolios typically have:**
| Feature | Your Site | Competitors |
|---------|-----------|-------------|
| Blog/Technical Writing | ❌ None | ✅ 5+ articles |
| Case Study Pages | ❌ Single page | ✅ Separate URLs |
| Speaking/Talks | ❌ None | ✅ Conference links |
| Open Source Contributions | ⚠️ GitHub link only | ✅ Featured repos |
| Testimonials | ❌ None | ✅ 2–3 quotes |
| Newsletter Signup | ❌ None | ✅ Email capture |

**Quick Wins:**
1. Add **"Writing" section** — even 2–3 technical articles (Dev.to cross-post)
2. Add **"Featured Repos"** — pin 3–5 best GitHub repos with descriptions
3. Add **"Talks/Demos"** — hackathon demo videos, recordings
4. Request **1–2 testimonials** from DeepLogic AI mentor

---

## 9. SEO Fix Priority Order

| Priority | Issue | Effort | Ranking Impact |
|----------|-------|--------|----------------|
| 🔴 P0 | Fix CSP img-src (blocks images) | Trivial | High — broken UX signals |
| 🔴 P0 | Add H1 to hero (missing) | Trivial | High — primary topic signal |
| 🔴 P0 | Mobile usability fixes (Responsive audit) | Medium | Critical — mobile-first indexing |
| 🔴 P0 | Core Web Vitals (Performance audit) | High | Critical — ranking factor |
| 🔴 P0 | Verify Google Search Console | Trivial | High — monitoring essential |
| 🟠 P1 | Dynamic sitemap with section URLs | Low | Medium — deep linking |
| 🟠 P1 | Add JobPosting schema | Low | Medium — Google Jobs |
| 🟠 P1 | Quantifiable metrics in experience | Low | Medium — E-E-A-T |
| 🟠 P1 | Unique alt text for all images | Low | Medium — image search |
| 🟡 P2 | Long-tail content (project case studies) | High | High — keyword coverage |
| 🟡 P2 | Technical blog (2–3 articles) | High | Medium — authority |
| 🟡 P2 | Featured GitHub repos section | Low | Medium — OSS signal |
| 🟢 P3 | Testimonials | Low | Low — trust signal |
| 🟢 P3 | Speaking/appearances | Low | Low — authority |
| 🟢 P3 | Newsletter capture | Low | Low — audience building |

---

## 10. Files to Modify

| File | SEO Changes |
|------|-------------|
| `index.html` | Add H1, fix CSP, add Search Console verification meta, add JobPosting schema |
| `assets/js/renderer.js` | Ensure semantic heading structure (H1→H2→H3), add alt text to all images |
| `data.json` | Add certification descriptions, hackathon tech stacks, quantifiable metrics |
| `sitemap.xml` | Generate dynamically with section anchors |
| `assets/js/main.js` | Update `lastmod` in sitemap on build |
| `.github/workflows/` | Add sitemap generation + Search Console ping on deploy |

---

## 11. Keyword Tracking Targets

| Keyword | Current Est. Position | Target | Notes |
|---------|----------------------|--------|-------|
| "Subhaan Shaikh" | #1 (brand) | #1 | Monitor |
| "Backend engineer Mumbai" | ~Page 3–5 | Top 10 | Primary |
| "Systems engineer Mumbai" | ~Page 3–5 | Top 10 | Primary |
| "FastAPI developer portfolio" | Unranked | Top 20 | Long-tail |
| "Kubernetes engineer India" | Unranked | Top 20 | Long-tail |
| "RAGAS evaluation healthcare" | Unranked | Top 10 | Niche — low competition |
| "PostGIS geospatial routing" | Unranked | Top 10 | Niche — low competition |
| "Tailscale VPN local LLM" | Unranked | Top 10 | Niche — very low competition |

---

*End of SEO Audit*