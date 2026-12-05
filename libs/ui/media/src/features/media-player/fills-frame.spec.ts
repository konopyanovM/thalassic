import { fillsFrame } from './fills-frame';

describe('fillsFrame', () => {
  const FRAME = 16 / 9;

  it('lets footage of exactly the frame’s shape fill it', () => {
    expect(fillsFrame(1920 / 1080, FRAME, 0.03)).toBe(true);
  });

  it('lets footage a little wider or a little narrower than the frame fill it', () => {
    expect(fillsFrame(1936 / 1072, FRAME, 0.03)).toBe(true); // 1.6% wider
    expect(fillsFrame(1904 / 1088, FRAME, 0.03)).toBe(true); // 1.6% narrower
  });

  it('keeps footage of another shape whole', () => {
    expect(fillsFrame(4 / 3, FRAME, 0.03)).toBe(false);
    expect(fillsFrame(9 / 16, FRAME, 0.03)).toBe(false);
    expect(fillsFrame(21 / 9, FRAME, 0.03)).toBe(false);
  });

  it('measures the difference against the frame, so the bound is the same either side', () => {
    // Just inside and just outside the bound: at the bound itself the answer
    // would hang on how the two ratios happen to round.
    expect(fillsFrame(FRAME * 1.029, FRAME, 0.03)).toBe(true);
    expect(fillsFrame(FRAME * 1.031, FRAME, 0.03)).toBe(false);
    expect(fillsFrame(FRAME * 0.971, FRAME, 0.03)).toBe(true);
    expect(fillsFrame(FRAME * 0.969, FRAME, 0.03)).toBe(false);
  });

  it('keeps everything but an exact match whole where no difference is tolerated', () => {
    expect(fillsFrame(1936 / 1072, FRAME, 0)).toBe(false);
    expect(fillsFrame(FRAME, FRAME, 0)).toBe(true);
  });

  it('keeps the footage whole while either shape is unknown', () => {
    expect(fillsFrame(null, FRAME, 0.03)).toBe(false);
    expect(fillsFrame(FRAME, null, 0.03)).toBe(false);
  });
});
