import tailwindcss from '@tailwindcss/vite';
import react from '@vitejs/plugin-react';
import fs from 'fs';
import path from 'path';
import { defineConfig, type Plugin } from 'vite';
import { ALL_PAGES, normalizeSlug } from './src/data/routesData';
import { BLOG_POSTS, CASE_STUDIES } from './src/data/contentData';

interface StaticRouteHeadMeta {
  canonicalUrl: string;
  title: string;
  description: string;
}

const CANONICAL_ORIGIN = 'https://www.udmideasusa.com';

const CASE_STUDY_SEO_META: Record<string, { title: string; description: string }> = {
  'cross-border-b2b-medical-supplies-portal': {
    title: 'Cross-Border B2B Medical Portal Case Study | UDMIDEAS',
    description:
      'Custom-coded multilingual catalog and B2B pricing portal serving hospitals across USA, Germany, and Switzerland with automated VAT & regulatory compliance.'
  },
  'luxury-real-estate-investment-advisory': {
    title: 'Luxury Real Estate Portal Case Study | UDMIDEAS NYC',
    description:
      'Ultra-fast multilingual real estate portal connecting investors in Dubai, Riyadh, Paris, and Miami with native RTL Arabic, French, and English layouts.'
  },
  'multi-country-fashion-apparel-retailer': {
    title: 'Multi-Country Fashion eCommerce Case Study | UDMIDEAS',
    description:
      'Tailored Magento commerce engine supporting Portuguese, Spanish, and English catalogs with localized payment gateways (MercadoPago, Pix, Stripe).'
  },
  'fintech-cross-border-compliance-advisory': {
    title: 'Fintech Cross-Border Compliance Case Study | UDMIDEAS',
    description:
      'Bilingual Hebrew and English lead-generation platform built for enterprise cybersecurity and compliance firms scaling between Tel Aviv and New York.'
  }
};

function escapeHtml(value: string): string {
  return value
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;');
}

function buildRouteHtml(baseHtml: string, meta: StaticRouteHeadMeta): string {
  const safeTitleText = escapeHtml(meta.title);
  const safeDescAttr = escapeHtml(meta.description);
  const safeCanonicalAttr = escapeHtml(meta.canonicalUrl);

  let html = baseHtml
    .replace(/<title>[\s\S]*?<\/title>/i, `<title>${safeTitleText}</title>`)
    .replace(
      /<meta\s+name="description"\s+content="[^"]*"\s*\/?>/i,
      `<meta name="description" content="${safeDescAttr}">`
    )
    .replace(
      /<meta\s+property="og:title"\s+content="[^"]*"\s*\/?>/i,
      `<meta property="og:title" content="${safeTitleText}">`
    )
    .replace(
      /<meta\s+property="og:description"\s+content="[^"]*"\s*\/?>/i,
      `<meta property="og:description" content="${safeDescAttr}">`
    )
    .replace(
      /<meta\s+name="twitter:title"\s+content="[^"]*"\s*\/?>/i,
      `<meta name="twitter:title" content="${safeTitleText}">`
    )
    .replace(
      /<meta\s+name="twitter:description"\s+content="[^"]*"\s*\/?>/i,
      `<meta name="twitter:description" content="${safeDescAttr}">`
    );

  // Remove any pre-existing canonical, og:url, or robots tags before inserting exact route tags
  html = html
    .replace(/\s*<link\s+rel="canonical"\s+href="[^"]*"\s*\/?>/gi, '')
    .replace(/\s*<meta\s+property="og:url"\s+content="[^"]*"\s*\/?>/gi, '')
    .replace(/\s*<meta\s+name="robots"\s+content="[^"]*"\s*\/?>/gi, '');

  const seoHeadTags = [
    `    <link rel="canonical" href="${safeCanonicalAttr}">`,
    `    <meta property="og:url" content="${safeCanonicalAttr}">`,
    `    <meta name="robots" content="index, follow">`
  ].join('\n');

  return html.replace('  </head>', `${seoHeadTags}\n  </head>`);
}

function buildNotFoundHtml(baseHtml: string): string {
  let html = baseHtml
    .replace(/<title>[\s\S]*?<\/title>/i, '<title>404 Page Not Found | UDMIDEAS</title>')
    .replace(/\s*<link\s+rel="canonical"\s+href="[^"]*"\s*\/?>/gi, '')
    .replace(/\s*<meta\s+property="og:url"\s+content="[^"]*"\s*\/?>/gi, '')
    .replace(/\s*<meta\s+name="robots"\s+content="[^"]*"\s*\/?>/gi, '');

  return html.replace('  </head>', '    <meta name="robots" content="noindex, nofollow">\n  </head>');
}

/**
 * Post-build Vite plugin for Cloudflare Pages HTTP 200 static route generation & true HTTP 404 SEO handling:
 * 1. Emits physical static `dist/<route>/index.html` files for every one of the 129 whitelisted canonical URLs
 *    so Cloudflare Pages serves HTTP 200 directly from the edge without hitting `_redirects` 200-rewrite limits
 *    or `/index.html` pretty-URL normalization conflicts.
 * 2. Emits `dist/404.html` (`noindex, nofollow`, no canonical) so Cloudflare Pages serves a true HTTP 404 status code
 *    for any unknown/non-whitelisted URL or legacy Blogger URL.
 * 3. Emits `dist/_redirects` containing ONLY valid static 301 redirect rules (legacy policy, aliases,
 *    duplicate `/blog/:slug` -> root `customUrl`, and non-trailing-slash `/slug` -> `/slug/`).
 */
function cloudflarePages404AndRedirectsPlugin(): Plugin {
  let outDir = 'dist';

  return {
    name: 'cloudflare-pages-404-and-redirects',
    apply: 'build',
    configResolved(config) {
      outDir = path.resolve(config.root, config.build.outDir);
    },
    closeBundle() {
      const indexHtmlPath = path.join(outDir, 'index.html');
      const notFoundHtmlPath = path.join(outDir, '404.html');
      const redirectsPath = path.join(outDir, '_redirects');

      if (!fs.existsSync(indexHtmlPath)) {
        return;
      }

      const baseIndexHtml = fs.readFileSync(indexHtmlPath, 'utf8');

      // 1. Build clean noindex dist/404.html before modifying root dist/index.html
      fs.writeFileSync(notFoundHtmlPath, buildNotFoundHtml(baseIndexHtml), 'utf8');

      // 2. Collect every strictly whitelisted canonical route, its static SEO metadata, and 301 redirects
      const routeMetaMap = new Map<string, StaticRouteHeadMeta>();
      const extraRedirects = new Map<string, string>();

      routeMetaMap.set('blog', {
        canonicalUrl: `${CANONICAL_ORIGIN}/blog/`,
        title: 'SEO, AEO, GEO & Multilingual Web Blog | UDMIDEAS NYC',
        description:
          'Explore UDMIDEAS expert guides on multilingual SEO, AEO, GEO, AI search visibility, custom React & PHP web development, and high-ROI PPC growth.'
      });

      routeMetaMap.set('case-studies', {
        canonicalUrl: `${CANONICAL_ORIGIN}/case-studies/`,
        title: 'Case Studies | UDMIDEAS Multilingual Web & Digital Marketing Agency',
        description:
          'Explore UDMIDEAS verified multilingual web development, eCommerce, SEO, AEO, GEO, SMM, and PPC case studies across USA, Europe, LATAM, Israel, and the Arab World.'
      });

      // All explicit standalone pages (services, USA states, countries, regions, core, legal)
      for (const [key, page] of Object.entries(ALL_PAGES)) {
        const clean = normalizeSlug(key);
        if (clean && clean !== '404') {
          routeMetaMap.set(clean, {
            canonicalUrl: `${CANONICAL_ORIGIN}/${clean}/`,
            title: page.title,
            description: page.description
          });
        }
      }

      // All blog detail pages: root customUrl is primary canonical; /blog/:slug redirects 301 if customUrl exists
      for (const post of BLOG_POSTS) {
        const slug = normalizeSlug(post.slug);
        const custom = post.customUrl ? normalizeSlug(post.customUrl) : '';
        const title = post.metaTitle || `${post.title} | UDMIDEAS NYC Digital Marketing Agency`;
        const description = post.metaDescription || post.excerpt;

        if (custom && custom !== '404') {
          routeMetaMap.set(custom, {
            canonicalUrl: `${CANONICAL_ORIGIN}/${custom}/`,
            title,
            description
          });
          if (slug) {
            extraRedirects.set(`/blog/${slug}`, `/${custom}/`);
            extraRedirects.set(`/blog/${slug}/`, `/${custom}/`);
          }
        } else if (slug) {
          routeMetaMap.set(`blog/${slug}`, {
            canonicalUrl: `${CANONICAL_ORIGIN}/blog/${slug}/`,
            title,
            description
          });
        }
      }

      // All case study detail pages (/case-study/:slug)
      for (const study of CASE_STUDIES) {
        const slug = normalizeSlug(study.slug || study.id);
        if (slug) {
          const mapped = CASE_STUDY_SEO_META[slug];
          const fallbackDesc =
            study.summary.length > 155
              ? `${study.summary.slice(0, 152).trim()}...`
              : study.summary;
          routeMetaMap.set(`case-study/${slug}`, {
            canonicalUrl: `${CANONICAL_ORIGIN}/case-study/${slug}/`,
            title: mapped?.title || `${study.title.slice(0, 35).trim()} Case Study | UDMIDEAS`,
            description: mapped?.description || fallbackDesc
          });
        }
      }

      // 3. Emit static HTTP 200 HTML entry files for root `/` and all 128 non-root canonical routes (129 total)
      fs.writeFileSync(
        indexHtmlPath,
        buildRouteHtml(baseIndexHtml, {
          canonicalUrl: `${CANONICAL_ORIGIN}/`,
          title: 'UDMIDEAS Multilingual Website Design, Development & SEO Digital Marketing Agency',
          description:
            'UDMIDEAS builds custom-coded multilingual websites and delivers international digital marketing (SEO, AEO, GEO, SMM, PPC) for service & eCommerce businesses across USA, LATAM, EU, Israel & Arabic World.'
        }),
        'utf8'
      );

      const sortedSlugs = Array.from(routeMetaMap.keys()).sort();
      for (const slug of sortedSlugs) {
        const meta = routeMetaMap.get(slug)!;
        const routeDir = path.join(outDir, ...slug.split('/'));
        fs.mkdirSync(routeDir, { recursive: true });
        fs.writeFileSync(path.join(routeDir, 'index.html'), buildRouteHtml(baseIndexHtml, meta), 'utf8');
      }

      // 4. Preserve valid static 301 rules from public/_redirects (zero dynamic * splats, zero 404 lines, zero 200 rewrites)
      const publicRedirectsPath = path.resolve(outDir, '..', 'public', '_redirects');
      const static301Rules: string[] = [];
      const seenSources = new Set<string>();
      if (fs.existsSync(publicRedirectsPath)) {
        const rawRules = fs.readFileSync(publicRedirectsPath, 'utf8').split(/\r?\n/);
        for (const line of rawRules) {
          const trimmed = line.trim();
          if (!trimmed || trimmed.startsWith('#')) continue;
          const parts = trimmed.split(/\s+/);
          const src = parts[0];
          const status = parts[2];
          if (status === '404' || src.includes('*')) continue;
          if (!seenSources.has(src)) {
            seenSources.add(src);
            static301Rules.push(trimmed);
          }
        }
      }

      // Add 301 redirects for duplicate /blog/:slug paths that have a root customUrl
      for (const [src, dest] of Array.from(extraRedirects.entries()).sort((a, b) => a[0].localeCompare(b[0]))) {
        if (!seenSources.has(src)) {
          seenSources.add(src);
          static301Rules.push(`${src} ${dest} 301`);
        }
      }

      // Add explicit 301 redirects from non-trailing-slash paths to canonical trailing-slash URLs
      for (const slug of sortedSlugs) {
        const noSlash = `/${slug}`;
        if (!seenSources.has(noSlash)) {
          seenSources.add(noSlash);
          static301Rules.push(`${noSlash} /${slug}/ 301`);
        }
      }

      const lines: string[] = [
        '# Auto-generated at build time by vite.config.ts for Cloudflare Pages',
        '# Static 301 redirects only (all 129 canonical routes have pre-rendered dist/<route>/index.html for direct edge HTTP 200;',
        '# unmatched non-whitelisted URLs & legacy Blogger URLs serve dist/404.html with true HTTP 404)',
        ...static301Rules
      ];

      fs.writeFileSync(redirectsPath, `${lines.join('\n')}\n`, 'utf8');
    }
  };
}

export default defineConfig(() => {
  return {
    plugins: [react(), tailwindcss(), cloudflarePages404AndRedirectsPlugin()],
    resolve: {
      alias: {
        '@': path.resolve(import.meta.dirname || '.', '.'),
      },
    },
    server: {
      port: 3000,
      host: '0.0.0.0',
      // HMR is disabled in AI Studio via DISABLE_HMR env var.
      // Do not modify—file watching is disabled to prevent flickering during agent edits.
      hmr: process.env.DISABLE_HMR !== 'true',
      // Disable file watching when DISABLE_HMR is true to save CPU during agent edits.
      watch: process.env.DISABLE_HMR === 'true' ? null : {},
    },
  };
});
