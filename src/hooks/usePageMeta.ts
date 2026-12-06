import { useEffect } from 'react';

interface PageMetaOptions {
  title: string;
  description: string;
  noIndex?: boolean;
}

function upsertMetaTag(
  selector: string,
  attrName: 'name' | 'property',
  attrValue: string,
  content: string
) {
  let tag = document.querySelector<HTMLMetaElement>(selector);
  if (!tag) {
    tag = document.createElement('meta');
    tag.setAttribute(attrName, attrValue);
    document.head.appendChild(tag);
  }
  tag.setAttribute('content', content);
}

function upsertCanonicalLink(href: string) {
  let link = document.querySelector<HTMLLinkElement>('link[rel="canonical"]');
  if (!link) {
    link = document.createElement('link');
    link.setAttribute('rel', 'canonical');
    document.head.appendChild(link);
  }
  link.setAttribute('href', href);
}

export function usePageMeta({
  title,
  description,
  noIndex = false,
}: PageMetaOptions) {
  useEffect(() => {
    const fullTitle = title.includes('QuettaSoft')
      ? title
      : `${title} — QuettaSoft`;
    document.title = fullTitle;

    const canonicalUrl = `${window.location.origin}${window.location.pathname}`;
    const robotsDirective = noIndex ? 'noindex, nofollow' : 'index, follow';

    upsertMetaTag('meta[name="description"]', 'name', 'description', description);
    upsertMetaTag('meta[name="robots"]', 'name', 'robots', robotsDirective);

    upsertMetaTag('meta[property="og:title"]', 'property', 'og:title', fullTitle);
    upsertMetaTag(
      'meta[property="og:description"]',
      'property',
      'og:description',
      description
    );
    upsertMetaTag('meta[property="og:url"]', 'property', 'og:url', canonicalUrl);

    upsertMetaTag('meta[name="twitter:title"]', 'name', 'twitter:title', fullTitle);
    upsertMetaTag(
      'meta[name="twitter:description"]',
      'name',
      'twitter:description',
      description
    );

    upsertCanonicalLink(canonicalUrl);
  }, [title, description, noIndex]);
}
