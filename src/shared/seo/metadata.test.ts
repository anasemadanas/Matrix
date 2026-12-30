import { describe, expect, it } from 'vitest';
import { buildStructuredData, resolvePageMetadata } from './metadata';

describe('route SEO metadata', () => {
  it('provides distinct metadata and canonical paths for tools and lessons', async () => {
    expect(resolvePageMetadata('/determinant').title).toContain('Determinant');
    expect(resolvePageMetadata('/decomposition').kind).toBe('website');
    expect(resolvePageMetadata('/about').title).toContain('About');
    expect(resolvePageMetadata('/help').title).toContain('Help');
    expect(resolvePageMetadata('/inverse').description).not.toBe(resolvePageMetadata('/determinant').description);
    const { findLesson } = await import('../../features/learn/content/lessons');
    const lesson = resolvePageMetadata('/learn/matrix-multiplication', findLesson('matrix-multiplication'));
    expect(lesson.kind).toBe('article');
    expect(lesson.canonicalPath).toBe('/learn/matrix-multiplication');
  });

  it('marks local workspace and unknown routes private or missing', () => {
    expect(resolvePageMetadata('/history').kind).toBe('private');
    expect(resolvePageMetadata('/learn/not-a-lesson').kind).toBe('not-found');
    expect(buildStructuredData(resolvePageMetadata('/history'))).toEqual([]);
  });

  it('emits learning resource and breadcrumb data without inventing a site URL', async () => {
    const { findLesson } = await import('../../features/learn/content/lessons');
    const lesson = resolvePageMetadata('/learn/determinant-properties', findLesson('determinant-properties'));
    const data = buildStructuredData(lesson);
    expect(data.some((item) => item['@type'] === 'LearningResource')).toBe(true);
    expect(JSON.stringify(data)).not.toContain('https://example.com');
  });
});
