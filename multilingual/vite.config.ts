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

      // 2. Collect every strictly whitelisted valid route
      const validRouteSlugs = new Set<string>([
        'blog',
        'case-studies',
        'about',
        'contact'
      ]);

      // All explicit standalone pages (services, USA states, countries, regions, core, legal)
      for (const key of Object.keys(ALL_PAGES)) {
        const clean = normalizeSlug(key);
        if (clean && clean !== '404') {
          validRouteSlugs.add(clean);
        }
      }

      // All blog detail pages (/blog/:slug) and explicit root-level customUrls
      for (const post of BLOG_POSTS) {
        const slug = normalizeSlug(post.slug);
        if (slug) {
          validRouteSlugs.add(`blog/${slug}`);
        }
        if (post.customUrl) {
          const custom = normalizeSlug(post.customUrl);
          if (custom && custom !== '404') {
            validRouteSlugs.add(custom);
          }
        }
      }

      // All case study detail pages (/case-study/:slug)
      for (const study of CASE_STUDIES) {
        const slug = normalizeSlug(study.slug || study.id);
        if (slug) {
          validRouteSlugs.add(`case-study/${slug}`);
        }
      }

      // 3. Preserve explicit redirect & legacy 404 rules from public/_redirects first
      const publicRedirectsPath = path.resolve(outDir, '..', 'public', '_redirects');
      const staticRedirectRules: string[] = [];
      if (fs.existsSync(publicRedirectsPath)) {
        const rawRules = fs.readFileSync(publicRedirectsPath, 'utf8').split(/\r?\n/);
        for (const line of rawRules) {
          const trimmed = line.trim();
          if (trimmed && !trimmed.startsWith('#')) {
            staticRedirectRules.push(trimmed);
          }
        }
      }

      // 4. Emit explicit rules: legacy 301s & immediate 404s first, then HTTP 200 rewrites ONLY for valid whitelisted routes
      const lines: string[] = [
        '# Auto-generated at build time by vite.config.ts for Cloudflare Pages',
        '# 1. Legacy Blogger 301 redirects & immediate HTTP 404 rules (from public/_redirects)',
        ...staticRedirectRules,
        '',
        '# 2. Explicit HTTP 200 rewrites ONLY for valid whitelisted routes (no /* catch-all)',
        '/ /index.html 200'
      ];

      const sortedSlugs = Array.from(validRouteSlugs).sort();
      for (const slug of sortedSlugs) {
        lines.push(`/${slug}/ /index.html 200`);
        lines.push(`/${slug} /index.html 200`);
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
