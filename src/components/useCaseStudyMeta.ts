import { useEffect } from 'react';

/** Describe a case study to browsers and restore the site's defaults on the way out. */
export function useCaseStudyMeta(title: string, description: string, route: string) {
  useEffect(() => {
    const values: Record<string, string> = {
      'meta[name="description"]': description,
      'meta[property="og:title"]': `${title} | Anthony Mercadante`,
      'meta[property="og:description"]': description,
      'meta[property="og:url"]': `https://anthonymercadante.github.io${route}`,
    };
    const originals = Object.entries(values).map(([selector, value]) => {
      const element = document.querySelector(selector);
      const previous = element?.getAttribute('content') ?? '';
      element?.setAttribute('content', value);
      return { element, previous };
    });
    return () =>
      originals.forEach(({ element, previous }) => element?.setAttribute('content', previous));
  }, [title, description, route]);
}
