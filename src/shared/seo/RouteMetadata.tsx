import { useEffect } from 'react';
import { useLocation } from 'react-router-dom';
import { buildStructuredData, resolvePageMetadata } from './metadata';

const siteUrl = import.meta.env.VITE_SITE_URL?.replace(/\/$/, '');

function setMeta(name: string, content: string, property = false) {
  const selector = property ? `meta[property="${name}"]` : `meta[name="${name}"]`;
  let element = document.head.querySelector<HTMLMetaElement>(selector);
  if (!element) {
    element = document.createElement('meta');
    if (property) element.setAttribute('property', name);
    else element.name = name;
    document.head.append(element);
  }
  element.content = content;
}

export function RouteMetadata() {
  const { pathname } = useLocation();
  useEffect(() => {
    let active = true;
    const update = (metadata: ReturnType<typeof resolvePageMetadata>) => {
      if (!active) return;
      document.title = metadata.title;
      setMeta('description', metadata.description);
      setMeta('robots', metadata.kind === 'private' || metadata.kind === 'not-found' ? 'noindex, nofollow' : 'index, follow');
      setMeta('og:type', metadata.kind === 'article' ? 'article' : 'website', true);
      setMeta('og:site_name', 'Matrix Workspace', true);
      setMeta('og:title', metadata.title, true);
      setMeta('og:description', metadata.description, true);
      setMeta('twitter:card', 'summary');
      setMeta('twitter:title', metadata.title);
      setMeta('twitter:description', metadata.description);

      let canonical = document.head.querySelector<HTMLLinkElement>('link[rel="canonical"]');
      if (siteUrl) {
        canonical ??= Object.assign(document.createElement('link'), { rel: 'canonical' });
        canonical.href = `${siteUrl}${metadata.canonicalPath}`;
        if (!canonical.isConnected) document.head.append(canonical);
        setMeta('og:url', canonical.href, true);
      } else {
        canonical?.remove();
        document.head.querySelector('meta[property="og:url"]')?.remove();
      }

      document.getElementById('route-structured-data')?.remove();
      const structuredData = buildStructuredData(metadata, siteUrl);
      if (structuredData.length) {
        const script = document.createElement('script');
        script.id = 'route-structured-data';
        script.type = 'application/ld+json';
        script.textContent = JSON.stringify(structuredData).replaceAll('<', '\\u003c');
        document.head.append(script);
      }
    };
    if (pathname.startsWith('/learn/')) {
      const slug = pathname.slice('/learn/'.length);
      void import('../../features/learn/content/lessons').then(({ findLesson }) => {
        if (!active) return;
        const lesson = findLesson(slug);
        update(resolvePageMetadata(pathname, lesson));
      }).catch(() => update(resolvePageMetadata(pathname)));
    } else update(resolvePageMetadata(pathname));
    return () => { active = false; };
  }, [pathname]);
  return null;
}
