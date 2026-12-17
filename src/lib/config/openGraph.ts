import type { Metadata } from 'next';
import { site } from './site';

interface PreviewInput {
  title: string;
  description: string;
  /** Path from the site root, e.g. `/projects/adrah`. */
  path: string;
  type?: 'website' | 'article';
}

/**
 * The link preview for one page, complete.
 *
 * Next merges metadata shallowly: a page that declares its own `openGraph`
 * replaces the layout's whole object, including the generated preview image.
 * Pages that set only a title and description therefore shared as a bare link.
 * Building the object here means a page cannot leave the image behind.
 */
export function openGraphFor({
  title,
  description,
  path,
  type = 'website',
}: PreviewInput): NonNullable<Metadata['openGraph']> {
  return {
    type,
    title,
    description,
    url: `${site.url}${path}`,
    siteName: site.name,
    locale: site.locale,
    images: [
      {
        url: `${site.url}/opengraph-image`,
        width: 1200,
        height: 630,
        alt: `${site.owner} | ${site.title}`,
      },
    ],
  };
}
