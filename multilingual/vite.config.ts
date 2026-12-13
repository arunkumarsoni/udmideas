import tailwindcss from '@tailwindcss/vite';
import react from '@vitejs/plugin-react';
import fs from 'fs';
import path from 'path';
import { defineConfig, type Plugin } from 'vite';
import { ALL_PAGES, normalizeSlug } from './src/data/routesData';
import { BLOG_POSTS, CASE_STUDIES } from './src/data/contentData';

/**
 * Post-build Vite plugin for Cloudflare Pages true HTTP 404 SEO handling:
 * 1. Copies dist/index.html -> dist/404.html so Cloudflare Pages serves the React SPA
 *    with a true HTTP 404 status code for any non-whitelisted URL (rendering <NotFound />).
 * 2. Generates dist/_redirects with explicit HTTP 200 rewrite rules ONLY for valid
 *    whitelisted routes (both with and without trailing slash, plus /), with NO /* catch-all.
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

      // 1. Copy dist/index.html to dist/404.html for true edge HTTP 404 responses
      fs.copyFileSync(indexHtmlPath, notFoundHtmlPath);

      // 2. Collect every strictly whitelisted canonical route & duplicate-to-canonical 301 redirects
      const canonicalRouteSlugs = new Set<string>([
        'blog',
        'case-studies'
      ]);
      const extraRedirects = new Map<string, string>();

      // All explicit standalone pages (services, USA states, countries, regions, core, legal)
      for (const key of Object.keys(ALL_PAGES)) {
        const clean = normalizeSlug(key);
        if (clean && clean !== '404') {
          canonicalRouteSlugs.add(clean);
        }
      }

      // All blog detail pages: root customUrl is primary canonical; /blog/:slug redirects 301 if customUrl exists
      for (const post of BLOG_POSTS) {
        const slug = normalizeSlug(post.slug);
        const custom = post.customUrl ? normalizeSlug(post.customUrl) : '';
        if (custom && custom !== '404') {
          canonicalRouteSlugs.add(custom);
          if (slug) {
            extraRedirects.set(`/blog/${slug}`, `/${custom}/`);
            extraRedirects.set(`/blog/${slug}/`, `/${custom}/`);
          }
        } else if (slug) {
          canonicalRouteSlugs.add(`blog/${slug}`);
        }
      }

      // All case study detail pages (/case-study/:slug)
      for (const study of CASE_STUDIES) {
        const slug = normalizeSlug(study.slug || study.id);
        if (slug) {
          canonicalRouteSlugs.add(`case-study/${slug}`);
        }
      }

      // 3. Preserve valid static 301 rules from public/_redirects first (zero dynamic * splats, zero invalid 404 lines)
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
          // Skip invalid Cloudflare 404 status lines or dynamic splats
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

      // Convert non-trailing-slash valid routes into edge 301 redirects to their trailing-slash canonical URL
      const sortedSlugs = Array.from(canonicalRouteSlugs).sort();
      for (const slug of sortedSlugs) {
        const noSlash = `/${slug}`;
        if (!seenSources.has(noSlash)) {
          seenSources.add(noSlash);
          static301Rules.push(`${noSlash} /${slug}/ 301`);
        }
      }

      // 4. Emit static 301 redirects FIRST, followed by static HTTP 200 rewrites ONLY for canonical trailing-slash routes
      const lines: string[] = [
        '# Auto-generated at build time by vite.config.ts for Cloudflare Pages',
        '# 1. Static 301 redirects (legacy privacy policy, aliases, duplicate blog slugs, and non-trailing-slash URLs)',
        ...static301Rules,
        '',
        '# 2. Static HTTP 200 rewrites ONLY for valid canonical trailing-slash routes (no /* catch-all; unmatched paths serve 404.html with HTTP 404)',
        '/ /index.html 200'
      ];

      for (const slug of sortedSlugs) {
        lines.push(`/${slug}/ /index.html 200`);
      }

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
