import {
  DEFAULT_VIDEO_PLAYER_CONFIG,
  DEFAULT_VIDEO_PLAYER_LAYOUT,
  VideoPlayerConfig,
} from './media-player.config';
import { selectVideoPlayerLayout } from './select-video-player-layout';

const CONFIG: VideoPlayerConfig = {
  ...DEFAULT_VIDEO_PLAYER_CONFIG,
  compact: { scrubber: 'edge', controls: { bottomStart: ['play'], bottomEnd: ['fullscreen'] } },
  compactBelow: 'sm',
};

describe('selectVideoPlayerLayout', () => {
  it('leaves every compact part out on a screen that is not compact', () => {
    const layout = selectVideoPlayerLayout(
      CONFIG,
      { scrubber: 'above', compact: { controls: { topEnd: ['settings'] } } },
      false,
    );

    expect(layout.scrubber).toBe('above');
    expect(layout.controls).toEqual(DEFAULT_VIDEO_PLAYER_LAYOUT.controls);
  });

  it("applies the configuration's compact layout on a compact screen", () => {
    const layout = selectVideoPlayerLayout(CONFIG, undefined, true);

    expect(layout.scrubber).toBe('edge');
    expect(layout.controls).toEqual({
      topStart: [],
      topEnd: [],
      center: [],
      bottomStart: ['play'],
      bottomEnd: ['fullscreen'],
    });
  });

  it("puts a player's own override above the configuration's compact layout", () => {
    const layout = selectVideoPlayerLayout(CONFIG, { controls: { bottomStart: ['time'] } }, true);

    expect(layout.scrubber).toBe('edge');
    expect(layout.controls.bottomStart).toEqual(['time']);
    expect(layout.controls.bottomEnd).toEqual([]);
  });

  it("applies a player's own compact override last", () => {
    const layout = selectVideoPlayerLayout(
      CONFIG,
      { controls: { bottomStart: ['time'] }, compact: { scrubber: 'above' } },
      true,
    );

    expect(layout.scrubber).toBe('above');
    expect(layout.controls.bottomStart).toEqual(['time']);
  });

  it('keeps the wide layout on a compact screen when no compact layout says otherwise', () => {
    const layout = selectVideoPlayerLayout({ ...CONFIG, compact: {} }, undefined, true);

    expect(layout.scrubber).toBe('above');
    expect(layout.controls).toEqual(DEFAULT_VIDEO_PLAYER_LAYOUT.controls);
  });
});
