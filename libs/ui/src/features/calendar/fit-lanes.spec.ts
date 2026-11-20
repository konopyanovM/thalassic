import { fitLanes } from './fit-lanes';

describe('fitLanes', () => {
  it('fits as many lanes as the space holds, gaps only between them', () => {
    // Three 24px lanes and two 4px gaps make exactly 80px.
    expect(fitLanes(80, 24, 4)).toBe(3);
    expect(fitLanes(79, 24, 4)).toBe(2);
  });

  it('fits none in less than one lane', () => {
    expect(fitLanes(23, 24, 4)).toBe(0);
    expect(fitLanes(0, 24, 4)).toBe(0);
  });
});
