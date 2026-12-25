import { useEffect } from 'react';
import { sanitizeImageSrc } from '../utils/sanitize';

interface SeoHeadProps {
  title: string;
  description: string;
  faviconUrl?: string;
  ogImageUrl?: string;
  keywords?: string;
}

function setMetaTag(selector: string, attribute: 'name' | 'property', key: string, content: string) {
  if (!content) return;
  let el = document.querySelector(selector);
  if (!el) {
    el = document.createElement('meta');
    el.setAttribute(attribute, key);
    document.head.appendChild(el);
  }
  el.setAttribute('content', content);
}

export function SeoHead({ title, description, faviconUrl, ogImageUrl, keywords }: SeoHeadProps) {
  useEffect(() => {
    if (title) document.title = title;
    setMetaTag('meta[name="description"]', 'name', 'description', description);
    setMetaTag('meta[property="og:title"]', 'property', 'og:title', title);
    setMetaTag('meta[property="og:description"]', 'property', 'og:description', description);
    if (keywords) {
      setMetaTag('meta[name="keywords"]', 'name', 'keywords', keywords);
    }
    const safeOg = sanitizeImageSrc(ogImageUrl);
    if (safeOg) {
      setMetaTag('meta[property="og:image"]', 'property', 'og:image', safeOg);
    }
    const safeFavicon = sanitizeImageSrc(faviconUrl);
    if (safeFavicon) {
      let link = document.querySelector('link[rel="icon"]') as HTMLLinkElement | null;
      if (!link) {
        link = document.createElement('link');
        link.rel = 'icon';
        document.head.appendChild(link);
      }
      link.href = safeFavicon;
    }
  }, [title, description, faviconUrl, ogImageUrl, keywords]);

  return null;
}
