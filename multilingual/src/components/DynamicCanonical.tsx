import React from 'react';
import { useLocation } from 'react-router-dom';

export const CANONICAL_ORIGIN = 'https://www.udmideasusa.com';

export const STATIC_FILE_REGEX =
  /\.(xml|txt|png|jpg|jpeg|gif|webp|ico|svg|js|css|json|woff2?|ttf|map)$/i;

/**
 * Normalizes any pathname to lowercase with a leading and trailing slash (`/`),
 * stripping query parameters (`?...`), hash fragments (`#...`), and duplicate slashes.
 * Preserves `/` as `/` and never appends a trailing slash to static file assets.
 */
export function normalizeCanonicalPath(rawPathname: string): string {
  const withoutHashOrQuery = (rawPathname || '/')
    .split('#')[0]
    .split('?')[0]
    .trim();

  if (!withoutHashOrQuery || withoutHashOrQuery === '/') {
    return '/';
  }

  if (STATIC_FILE_REGEX.test(withoutHashOrQuery)) {
    return withoutHashOrQuery.startsWith('/')
      ? withoutHashOrQuery
      : `/${withoutHashOrQuery}`;
  }

  const stripped = withoutHashOrQuery
    .replace(/^\/+|\/+$/g, '')
    .replace(/\/{2,}/g, '/')
    .toLowerCase();

  if (!stripped) {
    return '/';
  }

  return `/${stripped}/`;
}

/**
 * Builds an absolute, W3C-valid, self-referencing canonical URL:
 * - Homepage: https://www.udmideasusa.com/
 * - Inner pages: https://www.udmideasusa.com/slug/
 */
export function buildCanonicalUrl(pathname: string): string {
  const normalizedPath = normalizeCanonicalPath(pathname);
  return `${CANONICAL_ORIGIN}${normalizedPath}`;
}

interface DynamicCanonicalProps {
  /** When true (404 NotFound page), omits canonical and og:url tags completely. */
  isNotFound?: boolean;
}

/**
 * Automatic, self-referencing dynamic <link rel="canonical"> and <meta property="og:url">
 * manager powered by React Router's useLocation() hook and React 19 native <head> hoisting.
 *
 * Renders strictly ONE canonical <link> and matching og:url <meta> tag across every valid
 * page in the app, and excludes them entirely on 404 pages.
 */
export const DynamicCanonical: React.FC<DynamicCanonicalProps> = ({
  isNotFound = false
}) => {
  const { pathname } = useLocation();

  if (isNotFound) {
    return null;
  }

  const canonicalUrl = buildCanonicalUrl(pathname);

  return (
    <>
      <link rel="canonical" href={canonicalUrl} />
      <meta property="og:url" content={canonicalUrl} />
    </>
  );
};
