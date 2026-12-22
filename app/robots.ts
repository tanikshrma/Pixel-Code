import type { MetadataRoute } from 'next';
import { STUDIO_CONFIG } from '@/lib/studio-config';

export default function robots(): MetadataRoute.Robots {
  return {
    rules: {
      userAgent: '*',
      allow: '/',
      disallow: ['/api/', '/admin/'],
    },
    sitemap: `${STUDIO_CONFIG.siteUrl}/sitemap.xml`,
  };
}
