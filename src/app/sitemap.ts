import type { MetadataRoute } from 'next';
import { ACADEMY_COURSES, PRODUCTION_SERVICES } from '@/lib/cms/catalog';

const BASE_URL = process.env.NEXT_PUBLIC_SITE_URL || 'http://localhost:3000';

export default function sitemap(): MetadataRoute.Sitemap {
  const staticPaths = [
    '',
    '/about',
    '/music-production',
    '/recording-studio',
    '/academy',
    '/courses',
    '/artists',
    '/faculty',
    '/facilities',
    '/portfolio',
    '/player',
    '/videos',
    '/gallery',
    '/student-performances',
    '/testimonials',
    '/pricing',
    '/book-studio',
    '/book-demo',
    '/admission',
    '/events',
    '/blog',
    '/careers',
    '/faq',
    '/contact',
    '/privacy-policy',
    '/terms',
    '/refund-policy',
  ];

  const now = new Date();

  const entries: MetadataRoute.Sitemap = [];
  for (const path of staticPaths) {
    entries.push({
      url: `${BASE_URL}${path}`,
      lastModified: now,
      changeFrequency: path === '' ? 'weekly' : 'monthly',
      priority: path === '' ? 1.0 : path === '/courses' || path === '/admission' ? 0.9 : 0.7,
    });
  }
  for (const svc of PRODUCTION_SERVICES) {
    entries.push({
      url: `${BASE_URL}/music-production/${svc.slug}`,
      lastModified: now,
      changeFrequency: 'monthly',
      priority: 0.65,
    });
  }
  for (const course of ACADEMY_COURSES) {
    entries.push({
      url: `${BASE_URL}/courses/${course.slug}`,
      lastModified: now,
      changeFrequency: 'monthly',
      priority: 0.75,
    });
  }
  return entries;
}
