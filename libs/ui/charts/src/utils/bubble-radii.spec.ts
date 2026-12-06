import { bubbleRadii } from './bubble-radii';

describe('bubbleRadii', () => {
  it('draws area in proportion to size, the largest at the maximum radius', () => {
    const [large, quarter] = bubbleRadii([100, 25], 20);

    expect(large).toBe(20);
    // A quarter of the area is half the radius.
    expect(quarter).toBe(10);
  });

  it('draws nothing for a size of zero or less', () => {
    expect(bubbleRadii([0, -4, 16], 8)).toEqual([0, 0, 8]);
  });

  it('draws no bubbles when every size is zero', () => {
    expect(bubbleRadii([0, 0], 8)).toEqual([0, 0]);
  });
});
