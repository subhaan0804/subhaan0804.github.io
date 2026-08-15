const fs = require('fs');
const path = require('path');

const sitemapFile = path.join(__dirname, '../sitemap.xml');
const baseUrl = 'https://subhaan0804.github.io';

const sections = [
  '',
  '#achievements',
  '#about',
  '#projects',
  '#experience',
  '#skills',
  '#education',
  '#certifications',
  '#hackathons',
  '#contact'
];

const today = new Date().toISOString().split('T')[0];

const urls = sections.map(section => `
  <url>
    <loc>${baseUrl}/${section}</loc>
    <lastmod>${today}</lastmod>
    <changefreq>weekly</changefreq>
    <priority>${section === '' ? '1.0' : '0.8'}</priority>
  </url>`).join('');

const xmlContent = `<?xml version="1.0" encoding="UTF-8"?>
<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">
${urls}
</urlset>`;

fs.writeFileSync(sitemapFile, xmlContent, 'utf8');
console.log('Created dynamic sitemap.xml with updated lastmod and section deep links.');
