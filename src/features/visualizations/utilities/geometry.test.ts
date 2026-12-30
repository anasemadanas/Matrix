import { describe, expect, it } from 'vitest';
import { interpolateMatrix2, lineSegmentInBox, prepareSvdStages, spanParallelogram, transformPoint2 } from './geometry';

describe('visualization geometry', () => {
  it('transforms points with row-major matrix convention', () => { expect(transformPoint2([[0, -1], [1, 0]], [2, 1])).toEqual([-1, 2]); });
  it('interpolates from identity to a singular matrix with clamped domain', () => { expect(interpolateMatrix2([[1, 0], [0, 1]], [[0, 0], [0, 0]], 0.5)).toEqual([[0.5, 0], [0, 0.5]]); expect(() => interpolateMatrix2([[1, 0], [0, 1]], [[0, 0], [0, 0]], 1.1)).toThrow(); });
  it('clips lines and rejects degenerate equations', () => { expect(lineSegmentInBox(1, 0, 2)).toEqual([[2, -5], [2, 5]]); expect(lineSegmentInBox(0, 0, 1)).toBeUndefined(); });
  it('shows the ordered V transpose, Sigma, U stages and rank truncation', () => { const [rotate,collapse,final]=prepareSvdStages([[0,-1],[1,0]],[2,0.5],[[1,0],[0,1]],1,4); expect(rotate[0]).toEqual([1,0]); expect(collapse[0]).toEqual([2,0]); expect(final[0]).toEqual([0,2]); expect(final).toHaveLength(4); });
  it('prepares the span region from a 2D basis', () => { expect(spanParallelogram([[1,0],[0,1]])).toEqual([[-2,-2],[2,-2],[2,2],[-2,2]]); expect(spanParallelogram([[1,2]])).toBeUndefined(); });
});
