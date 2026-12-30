import { describe, expect, it } from 'vitest';
import { paginateText } from './paginate';

describe('print pagination', () => {
  it('wraps long rows and retains every character across pages', () => {
    const content = Array.from({ length: 21 }, (_, index) => `${index}:abcdefghij`).join('\n');
    const pages = paginateText(content, 8, 5);
    expect(pages).toHaveLength(9);
    expect(pages.flat().every((line) => line.length <= 8)).toBe(true);
    expect(pages.flat().join('\n')).toBe(content.split('\n').flatMap((line) => [line.slice(0, 8), line.slice(8)]).join('\n'));
  });
  it('rejects invalid page geometry and oversized documents', () => {
    expect(() => paginateText('x', 0, 20)).toThrow(/positive integers/);
    expect(() => paginateText('x'.repeat(2_000_001), 80, 40)).toThrow(/2 MB/);
    expect(() => paginateText('x\n'.repeat(20), 80, 2, 5)).toThrow(/5-page/);
  });
});
