/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState, useEffect } from 'react';
import { BrowserRouter, useLocation, useNavigate } from 'react-router-dom';
import { Navbar } from './components/Navbar';
import { HeroSection } from './components/HeroSection';
import { AboutUsSection } from './components/AboutUsSection';
import { MultilingualServicesSection } from './components/MultilingualServicesSection';
import { ReviewsSlider } from './components/ReviewsSlider';
import { SmmServicesSection } from './components/SmmServicesSection';
import { EmpoweredBySlider } from './components/EmpoweredBySlider';
import { LatestBlogsSection } from './components/LatestBlogsSection';
import { MapUsaSection } from './components/MapUsaSection';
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
import {
  DynamicCanonical,
  STATIC_FILE_REGEX,
  normalizeCanonicalPath
} from './components/DynamicCanonical';
import { BLOG_POSTS, CASE_STUDIES } from './data/contentData';
import { findPageMetadata, isLegacyBloggerPath, normalizeSlug } from './data/routesData';

const STRICT_SLUG_REGEX = /^[a-z0-9-]+$/;

function AppContent() {
  const location = useLocation();
  const navigate = useNavigate();
  const [isContactModalOpen, setIsContactModalOpen] = useState(false);

  const currentPath = normalizeCanonicalPath(location.pathname);

  // Enforce canonical lowercase + trailing slash URL on initial load and route changes
  useEffect(() => {
    if (
      !STATIC_FILE_REGEX.test(location.pathname) &&
      location.pathname !== currentPath
    ) {
      navigate(`${currentPath}${location.search}${location.hash}`, {
        replace: true
      });
    }
  }, [location.pathname, location.search, location.hash, currentPath, navigate]);

  const navigateTo = (path: string, newTab: boolean = false) => {
    const normalized = normalizeCanonicalPath(
      path.replace(/%20/g, '-').replace(/ /g, '-')
    );

    if (newTab) {
      window.open(normalized, '_blank');
      return;
    }

    if (location.pathname !== normalized) {
      navigate(normalized);
    }
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  // Strict slash-stripped path normalization for whitelist matching
  const normalizedFullPath = normalizeSlug(currentPath);
  const pathSegments = normalizedFullPath ? normalizedFullPath.split('/') : [];
  const isLegacyOrExplicit404 =
    normalizedFullPath === '404' || isLegacyBloggerPath(currentPath);

  const isHome = normalizedFullPath === '';
  const isBlogListing = normalizedFullPath === 'blog';
  const isCaseStudiesListing = normalizedFullPath === 'case-studies';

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
    !isCaseStudiesListing &&
    !matchedCaseStudy &&
    !matchedBlog &&
    !isBlogListing &&
    !isHome &&
    !matchedStandalonePage;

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
      {/* Automatic Self-Referencing Dynamic Canonical & og:url (excluded on 404) */}
      <DynamicCanonical isNotFound={isNotFound} />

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

          {/* 8. Map USA with Location NYC 10001 */}
          <MapUsaSection
            onSelectState={(stateName) => {
              const slug = '/' + stateName.toLowerCase().replace(/\s+/g, '-') + '/';
              navigateTo(slug, true);
            }}
            onOpenContact={() => setIsContactModalOpen(true)}
          />

          {/* 9. Frequently Asked Questions Section */}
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

export default function App() {
  return (
    <BrowserRouter>
      <AppContent />
    </BrowserRouter>
  );
}

