/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState, useEffect } from 'react';
import { Navbar } from './components/Navbar';
import { HeroSection } from './components/HeroSection';
import { AboutUsSection } from './components/AboutUsSection';
import { MultilingualServicesSection } from './components/MultilingualServicesSection';
import { ReviewsSlider } from './components/ReviewsSlider';
import { SmmServicesSection } from './components/SmmServicesSection';
import { EmpoweredBySlider } from './components/EmpoweredBySlider';
import { LatestBlogsSection } from './components/LatestBlogsSection';
import { FaqSection } from './components/FaqSection';
import { Footer } from './components/Footer';
import { FloatingWhatsApp } from './components/FloatingWhatsApp';
import { BlogPage } from './components/BlogPage';
import { BlogDetailPage } from './components/BlogDetailPage';
import { CaseStudiesPage } from './components/CaseStudiesPage';
import { CaseStudyDetailPage } from './components/CaseStudyDetailPage';
import { StandalonePageView } from './components/StandalonePageView';
import { NotFound } from './components/NotFound';
import { ContactModal } from './components/ContactModal';
import { BLOG_POSTS, CASE_STUDIES } from './data/contentData';
import { findPageMetadata, isLegacyBloggerPath, normalizeSlug } from './data/routesData';

const STATIC_FILE_REGEX = /\.(xml|txt|png|jpg|jpeg|gif|webp|ico|svg|js|css|json|woff2?|ttf|map)$/i;
const STRICT_SLUG_REGEX = /^[a-z0-9-]+$/;
const LEGACY_REDIRECT_EXCLUSION_REGEX =
  /^(\/search(\/|$)|\/p(\/|$)|\/20(1[6-9]|2[0-6])(\/|$))|\.(html?|xml|txt)\/?$/i;
const CANONICAL_PATH_ALIASES: Record<string, string> = {
  '/about/': '/about-us/',
  '/contact/': '/contact-us/'
};
const CONTROL_CHAR_REGEX = /[\u0000-\u001F\u007F]/;
const UNSAFE_URL_SCHEME_OR_REDIRECT_REGEX =
  /(?:^\/\/|^[a-zA-Z][a-zA-Z0-9+.-]*:|:\/\/|\\|(?:^|\/)(?:javascript|data|vbscript|blob|file)\s*:)/i;

/**
 * Returns true if a candidate URL/path contains protocol schemes (`://`, `http:`, `https:`,
 * `javascript:`, `data:`, `vbscript:`, etc.), leading protocol-relative slashes (`//`),
 * backslashes (`\`), or ASCII control characters.
 */
function isUnsafeUrlOrProtocol(rawPath: string): boolean {
  if (typeof rawPath !== 'string') return true;
  if (CONTROL_CHAR_REGEX.test(rawPath)) return true;
  const trimmed = rawPath.trim();
  if (!trimmed) return false;
  return UNSAFE_URL_SCHEME_OR_REDIRECT_REGEX.test(trimmed);
}

/**
 * Returns true only for safe relative internal paths starting with a single `/`
 * (never `//`, never containing protocol schemes or backslashes).
 */
function isSafeRelativeInternalPath(pathname: string): boolean {
  if (typeof pathname !== 'string') return false;
  const trimmed = pathname.trim();
  if (!trimmed.startsWith('/') || trimmed.startsWith('//')) return false;
  return !isUnsafeUrlOrProtocol(trimmed);
}

/**
 * Returns true if the URL query string contains legacy/parameterized search or mobile
 * parameters (`?s=`, `?m=1`, `?m=0`) that should be `noindex, follow` with a clean canonical.
 */
function hasParameterizedQuery(search: string): boolean {
  if (!search) return false;
  const params = new URLSearchParams(search);
  for (const [rawKey, rawVal] of params.entries()) {
    const key = rawKey.toLowerCase();
    const val = rawVal.trim();
    if (key === 's') return true;
    if (key === 'm' && (val === '1' || val === '0')) return true;
  }
  return false;
}

/**
 * Returns true for static assets, legacy Blogger URLs (`/search`, `/p/`, `/2016/`–`/2026/`,
 * `.html`/`.html/`), or explicit `/404` paths that must NEVER trigger a trailing-slash redirect.
 */
function isLegacyOrExcludedPath(rawPathname: string): boolean {
  if (!rawPathname || rawPathname === '/') return false;
  const cleanPath = rawPathname.split('#')[0].split('?')[0].trim();
  if (!cleanPath || cleanPath === '/') return false;
  return (
    STATIC_FILE_REGEX.test(cleanPath) ||
    LEGACY_REDIRECT_EXCLUSION_REGEX.test(cleanPath) ||
    isLegacyBloggerPath(cleanPath)
  );
}

/**
 * Resolves whether a raw pathname matches an explicitly whitelisted active route in the app.
 */
function isWhitelistedActiveRoute(rawPathname: string): boolean {
  if (!rawPathname || rawPathname === '/') return true;
  if (isUnsafeUrlOrProtocol(rawPathname) || isLegacyOrExcludedPath(rawPathname)) return false;

  const normalizedFull = normalizeSlug(rawPathname);
  if (!normalizedFull) return true;
  if (normalizedFull === 'blog' || normalizedFull === 'case-studies') return true;

  const segments = normalizedFull.split('/');

  if (segments.length === 2 && segments[0] === 'blog') {
    const slug = segments[1];
    return STRICT_SLUG_REGEX.test(slug) && BLOG_POSTS.some((b) => normalizeSlug(b.slug) === slug);
  }

  if (segments.length === 2 && segments[0] === 'case-study') {
    const slug = segments[1];
    return (
      STRICT_SLUG_REGEX.test(slug) &&
      CASE_STUDIES.some((cs) => normalizeSlug(cs.slug || cs.id) === slug)
    );
  }

  if (segments.length === 1 && STRICT_SLUG_REGEX.test(segments[0])) {
    const slug = segments[0];
    if (BLOG_POSTS.some((b) => Boolean(b.customUrl) && normalizeSlug(b.customUrl!) === slug)) {
      return true;
    }
    return findPageMetadata(slug) !== null;
  }

  return false;
}

/**
 * Enforces lowercase + trailing slash (`/`) for valid active non-root paths.
 * Never adds trailing slashes to `/`, static files (`.xml`, `.txt`, etc.),
 * legacy Blogger paths (`/search`, `/p/`, `/2016/`–`/2026/`, `.html`/`.html/`), or 404 paths.
 */
function getCanonicalPathname(rawPathname: string): string {
  if (!rawPathname || isUnsafeUrlOrProtocol(rawPathname)) return '/';

  const cleanPath = rawPathname.split('#')[0].split('?')[0].trim();
  if (!cleanPath || cleanPath === '/' || isUnsafeUrlOrProtocol(cleanPath)) return '/';
  if (isLegacyOrExcludedPath(cleanPath)) {
    return isSafeRelativeInternalPath(cleanPath) ? cleanPath : '/';
  }

  const stripped = cleanPath
    .replace(/^\/+|\/+$/g, '')
    .replace(/\/{2,}/g, '/')
    .toLowerCase();

  if (!stripped || isUnsafeUrlOrProtocol(stripped)) return '/';
  const canonical = `/${stripped}/`;
  return isSafeRelativeInternalPath(canonical) ? canonical : '/';
}

/**
 * Resolves the primary canonical pathname for any valid active route:
 * - Maps duplicate `/blog/:slug/` URLs to the post's primary root `customUrl` when defined.
 * - Maps shorthand alias routes (`/about/` -> `/about-us/`, `/contact/` -> `/contact-us/`,
 *   and any standalone alias whose `PageSEO.path` differs) to their primary sitemap path.
 * - Keeps all other valid routes self-referencing with lowercase + trailing slash.
 */
function resolvePrimaryCanonicalPathname(rawPathname: string): string {
  const normalizedPath = getCanonicalPathname(rawPathname);
  if (!normalizedPath || normalizedPath === '/' || isLegacyOrExcludedPath(normalizedPath)) {
    return normalizedPath;
  }

  if (Object.prototype.hasOwnProperty.call(CANONICAL_PATH_ALIASES, normalizedPath)) {
    return CANONICAL_PATH_ALIASES[normalizedPath];
  }

  const normalizedFull = normalizeSlug(normalizedPath);
  const segments = normalizedFull ? normalizedFull.split('/') : [];

  // Consolidate `/blog/:slug/` to primary root `customUrl` when the blog post owns a root customUrl
  if (segments.length === 2 && segments[0] === 'blog' && STRICT_SLUG_REGEX.test(segments[1])) {
    const post = BLOG_POSTS.find((b) => normalizeSlug(b.slug) === segments[1]);
    if (post?.customUrl) {
      return getCanonicalPathname(post.customUrl);
    }
    return normalizedPath;
  }

  // Consolidate standalone page aliases to their primary `PageSEO.path`
  if (segments.length === 1 && STRICT_SLUG_REGEX.test(segments[0])) {
    const hasRootBlog = BLOG_POSTS.some(
      (b) => Boolean(b.customUrl) && normalizeSlug(b.customUrl!) === segments[0]
    );
    if (!hasRootBlog) {
      const pageMeta = findPageMetadata(segments[0]);
      if (pageMeta?.path) {
        return getCanonicalPathname(pageMeta.path);
      }
    }
  }

  return normalizedPath;
}

/**
 * Synchronizes window.location.pathname to its primary canonical lowercase + trailing-slash URL
 * ONLY for valid active whitelisted routes via window.history.replaceState (preserving search and hash).
 * Legacy Blogger URLs, static files, and unmatched 404 routes are left untouched without redirect hops.
 */
function enforceCanonicalBrowserUrl(): string {
  if (typeof window === 'undefined') return '/';

  const rawPathname = window.location.pathname;
  if (isLegacyOrExcludedPath(rawPathname) || !isWhitelistedActiveRoute(rawPathname)) {
    return rawPathname;
  }

  const canonicalPath = resolvePrimaryCanonicalPathname(rawPathname);
  if (!isSafeRelativeInternalPath(canonicalPath)) {
    return '/';
  }

  if (rawPathname !== canonicalPath) {
    window.history.replaceState(
      window.history.state,
      '',
      `${canonicalPath}${window.location.search}${window.location.hash}`
    );
  }

  return canonicalPath;
}

interface CanonicalHeadProps {
  canonicalPath: string;
  currentSearch: string;
  isNotFound: boolean;
}

/**
 * Centrally manages `<link rel="canonical">`, `<meta property="og:url">`, and `<meta name="robots">`.
 * Removes canonical & og:url completely and sets `noindex, nofollow` when `isNotFound` is true.
 */
function CanonicalHead({ canonicalPath, currentSearch, isNotFound }: CanonicalHeadProps) {
  useEffect(() => {
    const allCanonicals = Array.from(document.querySelectorAll('link[rel="canonical"]'));
    const allOgUrls = Array.from(document.querySelectorAll('meta[property="og:url"]'));
    const allRobots = Array.from(document.querySelectorAll('meta[name="robots"]'));

    // Keep at most one <meta name="robots"> tag in <head>
    const setRobotsMeta = (content: string) => {
      allRobots.slice(1).forEach((el) => el.remove());
      let robotsTag = allRobots[0] as HTMLMetaElement | undefined;
      if (!robotsTag) {
        robotsTag = document.createElement('meta');
        robotsTag.setAttribute('name', 'robots');
        document.head.appendChild(robotsTag);
      }
      robotsTag.setAttribute('content', content);
    };

    // On 404 or any legacy Blogger path: remove canonical & og:url completely and set noindex, nofollow
    if (isNotFound) {
      allCanonicals.forEach((el) => el.remove());
      allOgUrls.forEach((el) => el.remove());
      setRobotsMeta('noindex, nofollow');
      return;
    }

    const safeCanonicalPath = isSafeRelativeInternalPath(canonicalPath) ? canonicalPath : '/';
    const canonicalUrl = `https://www.udmideasusa.com${safeCanonicalPath}`;

    allCanonicals.slice(1).forEach((el) => el.remove());
    let canonicalTag = allCanonicals[0] as HTMLLinkElement | undefined;
    if (!canonicalTag) {
      canonicalTag = document.createElement('link');
      canonicalTag.setAttribute('rel', 'canonical');
      document.head.appendChild(canonicalTag);
    }
    canonicalTag.setAttribute('href', canonicalUrl);

    allOgUrls.slice(1).forEach((el) => el.remove());
    let ogUrlTag = allOgUrls[0] as HTMLMetaElement | undefined;
    if (!ogUrlTag) {
      ogUrlTag = document.createElement('meta');
      ogUrlTag.setAttribute('property', 'og:url');
      document.head.appendChild(ogUrlTag);
    }
    ogUrlTag.setAttribute('content', canonicalUrl);

    // Parameterized URLs (?s=, ?m=1, ?m=0) get noindex, follow; clean active routes get index, follow
    const isParameterized = hasParameterizedQuery(currentSearch);
    setRobotsMeta(isParameterized ? 'noindex, follow' : 'index, follow');
  }, [canonicalPath, currentSearch, isNotFound]);

  return null;
}

export default function App() {
  const [currentPath, setCurrentPath] = useState<string>(() => enforceCanonicalBrowserUrl());
  const [currentSearch, setCurrentSearch] = useState<string>(() =>
    typeof window !== 'undefined' ? window.location.search : ''
  );
  const [isContactModalOpen, setIsContactModalOpen] = useState(false);

  // Enforce canonical lowercase + trailing slash URL on initial load and popstate changes
  useEffect(() => {
    const syncAndNormalizeLocation = () => {
      const canonical = enforceCanonicalBrowserUrl();
      setCurrentPath(canonical);
      setCurrentSearch(typeof window !== 'undefined' ? window.location.search : '');
    };

    syncAndNormalizeLocation();
    window.addEventListener('popstate', syncAndNormalizeLocation);
    return () => window.removeEventListener('popstate', syncAndNormalizeLocation);
  }, []);

  const navigateTo = (path: string, newTab: boolean = false) => {
    if (typeof path !== 'string' || !path.trim() || isUnsafeUrlOrProtocol(path)) {
      return;
    }

    const sanitizedInput = path.trim().replace(/%20/gi, '-').replace(/ /g, '-');
    if (isUnsafeUrlOrProtocol(sanitizedInput)) {
      return;
    }

    const normalized = resolvePrimaryCanonicalPathname(sanitizedInput);
    if (!isSafeRelativeInternalPath(normalized)) {
      return;
    }

    if (newTab) {
      window.open(normalized, '_blank', 'noopener');
      return;
    }

    if (window.location.pathname !== normalized || window.location.search) {
      window.history.pushState({}, '', normalized);
    }
    setCurrentPath(normalized);
    setCurrentSearch('');
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  // Strict slash-stripped path normalization for whitelist matching
  const normalizedFullPath = normalizeSlug(currentPath);
  const pathSegments = normalizedFullPath ? normalizedFullPath.split('/') : [];
  const isLegacyOrExplicit404 =
    normalizedFullPath === '404' ||
    isLegacyOrExcludedPath(currentPath) ||
    isLegacyBloggerPath(currentPath);

  const isHome = !isLegacyOrExplicit404 && normalizedFullPath === '';
  const isBlogListing = !isLegacyOrExplicit404 && normalizedFullPath === 'blog';
  const isCaseStudiesListing = !isLegacyOrExplicit404 && normalizedFullPath === 'case-studies';

  // Strict whitelist check for Blog detail routes: `/blog/:slug/` OR explicit root `customUrl`
  const matchedBlog = (() => {
    if (isLegacyOrExplicit404 || isHome || isBlogListing || isCaseStudiesListing) {
      return undefined;
    }

    if (pathSegments.length === 2 && pathSegments[0] === 'blog') {
      const slug = pathSegments[1];
      if (!STRICT_SLUG_REGEX.test(slug)) return undefined;
      return BLOG_POSTS.find((b) => normalizeSlug(b.slug) === slug);
    }

    if (pathSegments.length === 1 && STRICT_SLUG_REGEX.test(pathSegments[0])) {
      const slug = pathSegments[0];
      return BLOG_POSTS.find(
        (b) => Boolean(b.customUrl) && normalizeSlug(b.customUrl!) === slug
      );
    }

    return undefined;
  })();

  // Strict whitelist check for Case Study detail routes: `/case-study/:slug/`
  const matchedCaseStudy = (() => {
    if (isLegacyOrExplicit404 || pathSegments.length !== 2 || pathSegments[0] !== 'case-study') {
      return undefined;
    }

    const slug = pathSegments[1];
    if (!STRICT_SLUG_REGEX.test(slug)) return undefined;
    return CASE_STUDIES.find((cs) => normalizeSlug(cs.slug || cs.id) === slug);
  })();

  // Strict whitelist check for Standalone pages (explicit entries in ALL_PAGES only)
  const matchedStandalonePage =
    !isLegacyOrExplicit404 &&
    !isHome &&
    !isBlogListing &&
    !isCaseStudiesListing &&
    !matchedBlog &&
    !matchedCaseStudy &&
    pathSegments.length === 1
      ? findPageMetadata(pathSegments[0])
      : null;

  const isNotFound =
    isLegacyOrExplicit404 ||
    (!isCaseStudiesListing &&
      !matchedCaseStudy &&
      !matchedBlog &&
      !isBlogListing &&
      !isHome &&
      !matchedStandalonePage);

  // Resolve primary canonical pathname (consolidating root-customUrl blogs & /about/, /contact/ aliases)
  const primaryCanonicalPath = matchedBlog?.customUrl
    ? getCanonicalPathname(matchedBlog.customUrl)
    : matchedStandalonePage?.path
    ? getCanonicalPathname(matchedStandalonePage.path)
    : resolvePrimaryCanonicalPathname(currentPath);

  useEffect(() => {
    if (isHome) {
      const homeTitle =
        'UDMIDEAS Multilingual Website Design, Development & SEO Digital Marketing Agency';
      document.title = homeTitle;
      const ogTitle = document.querySelector('meta[property="og:title"]');
      if (ogTitle) {
        ogTitle.setAttribute('content', homeTitle);
      }
    }
  }, [isHome]);

  return (
    <div className="min-h-screen bg-white text-[#475569] flex flex-col font-sans selection:bg-[#1D4ED8] selection:text-white">
      <CanonicalHead
        canonicalPath={primaryCanonicalPath}
        currentSearch={currentSearch}
        isNotFound={isNotFound || isLegacyOrExplicit404}
      />

      {/* Universal Top Navigation with Mega/Submenus & New Tab Links */}
      <Navbar currentPath={currentPath} />

      {/* Strict Whitelist View Router */}
      {isCaseStudiesListing ? (
        <main className="flex-grow">
          <CaseStudiesPage
            onBackToHome={() => navigateTo('/')}
            onSelectCaseStudy={(cs) => navigateTo(`/case-study/${cs.slug || cs.id}/`)}
            onOpenContact={() => setIsContactModalOpen(true)}
          />
        </main>
      ) : matchedCaseStudy ? (
        <main className="flex-grow">
          <CaseStudyDetailPage
            caseStudy={matchedCaseStudy}
            onBack={() => navigateTo('/case-studies/')}
            onSelectCaseStudy={(cs) => navigateTo(`/case-study/${cs.slug || cs.id}/`)}
            onOpenContact={() => setIsContactModalOpen(true)}
          />
        </main>
      ) : matchedBlog ? (
        <main className="flex-grow">
          <BlogDetailPage
            blog={matchedBlog}
            onBack={() => navigateTo('/blog/')}
            onSelectBlog={(b) => navigateTo(b.customUrl || `/blog/${b.slug}/`)}
            onOpenContact={() => setIsContactModalOpen(true)}
          />
        </main>
      ) : isBlogListing ? (
        <main className="flex-grow">
          <BlogPage
            onBackToHome={() => navigateTo('/')}
            onOpenContact={() => setIsContactModalOpen(true)}
            onSelectBlog={(b) => navigateTo(b.customUrl || `/blog/${b.slug}/`, true)}
          />
        </main>
      ) : isHome ? (
        <main className="flex-grow">
          {/* 1. Hero Header Section */}
          <HeroSection
            onOpenContact={() => setIsContactModalOpen(true)}
            onExploreServices={() => {
              const el = document.getElementById('multilingual-services');
              if (el) el.scrollIntoView({ behavior: 'smooth' });
            }}
          />

          {/* 2. About Us UDMIDEAS Section */}
          <AboutUsSection
            onOpenTeam={() => navigateTo('/team/', true)}
            onOpenContact={() => setIsContactModalOpen(true)}
          />

          {/* 3. Multilingual UDMIDEAS Services Section (7 Core Services) */}
          <MultilingualServicesSection
            onOpenContact={() => setIsContactModalOpen(true)}
          />

          {/* 4. Reviews Section Slider with 10 reviews moving in 5 seconds */}
          <ReviewsSlider />

          {/* 5. SMM Services Section with all social media marketing services */}
          <SmmServicesSection onOpenContact={() => setIsContactModalOpen(true)} />

          {/* 6. Empowers By Companies Slider */}
          <EmpoweredBySlider />

          {/* 7. Our Latest Blogs Section (4 Blogs in Slider) */}
          <LatestBlogsSection
            onOpenBlogReader={(b) => navigateTo(b.customUrl || `/blog/${b.slug}/`, true)}
            onOpenBlogPage={() => navigateTo('/blog/', true)}
          />

          {/* 8. Frequently Asked Questions Section */}
          <FaqSection onOpenContact={() => setIsContactModalOpen(true)} />
        </main>
      ) : matchedStandalonePage ? (
        /* Verified Whitelisted Standalone Page */
        <main className="flex-grow">
          <StandalonePageView
            path={matchedStandalonePage.path}
            onNavigateHome={() => navigateTo('/')}
            onNavigateTo={(p) => navigateTo(p)}
          />
        </main>
      ) : (
        /* Render 404 NotFound directly on any non-existent URL (no redirect to /) */
        <main className="flex-grow">
          <NotFound
            requestedPath={currentPath}
            onGoHome={() => navigateTo('/')}
            onGoServices={() => navigateTo('/services/')}
            onNavigateTo={(p) => navigateTo(p)}
          />
        </main>
      )}

      {/* Footer Menu with all required links to separate web pages */}
      <Footer />

      {/* Persistent WhatsApp Button at Bottom Right Corner */}
      <FloatingWhatsApp />

      {/* Contact Modal (Direct Email Notification to info@udmideasusa.com) */}
      <ContactModal
        isOpen={isContactModalOpen}
        onClose={() => setIsContactModalOpen(false)}
      />
    </div>
  );
}