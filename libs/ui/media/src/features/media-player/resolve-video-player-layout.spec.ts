import { DEFAULT_VIDEO_PLAYER_LAYOUT } from './media-player.config';
import { VideoPlayerLayout } from './media-player.types';
import { resolveVideoPlayerLayout } from './resolve-video-player-layout';

class OwnControl {}

describe('resolveVideoPlayerLayout', () => {
  it('returns the base when there is no override', () => {
    expect(resolveVideoPlayerLayout(DEFAULT_VIDEO_PLAYER_LAYOUT, undefined)).toEqual(
      DEFAULT_VIDEO_PLAYER_LAYOUT,
    );
  });

  it('replaces controls whole, leaving unnamed zones empty', () => {
    const layout = resolveVideoPlayerLayout(DEFAULT_VIDEO_PLAYER_LAYOUT, {
      controls: { topEnd: ['settings'] },
    });

    expect(layout.controls).toEqual({
      topStart: [],
      topEnd: ['settings'],
      center: [],
      bottomStart: [],
      bottomEnd: [],
    });
    expect(layout.scrubber).toBe('above');
  });

  it('keeps the base controls when only the scrubber is overridden', () => {
    const layout = resolveVideoPlayerLayout(DEFAULT_VIDEO_PLAYER_LAYOUT, { scrubber: 'edge' });

    expect(layout.scrubber).toBe('edge');
    expect(layout.controls).toEqual(DEFAULT_VIDEO_PLAYER_LAYOUT.controls);
  });

  it('carries a component entry and a chrome component by reference', () => {
    const layout = resolveVideoPlayerLayout(DEFAULT_VIDEO_PLAYER_LAYOUT, {
      controls: { bottomEnd: [OwnControl, 'fullscreen'] },
      chrome: OwnControl,
    });

    expect(layout.controls.bottomEnd[0]).toBe(OwnControl);
    expect(layout.chrome).toBe(OwnControl);
  });

  it('clears an inherited chrome with an explicit null', () => {
    const base: VideoPlayerLayout = { ...DEFAULT_VIDEO_PLAYER_LAYOUT, chrome: OwnControl };

    expect(resolveVideoPlayerLayout(base, { chrome: null }).chrome).toBeNull();
  });

  it('keeps an inherited chrome when the override does not name one', () => {
    const base: VideoPlayerLayout = { ...DEFAULT_VIDEO_PLAYER_LAYOUT, chrome: OwnControl };

    expect(resolveVideoPlayerLayout(base, { scrubber: 'edge' }).chrome).toBe(OwnControl);
  });

  it('carries controls for the centre of the picture like those of any other zone', () => {
    const layout = resolveVideoPlayerLayout(DEFAULT_VIDEO_PLAYER_LAYOUT, {
      controls: { center: ['play'], bottomEnd: ['fullscreen'] },
    });

    expect(layout.controls.center).toEqual(['play']);
    expect(layout.controls.bottomStart).toEqual([]);
  });

  it('keeps the centre empty by default', () => {
    expect(DEFAULT_VIDEO_PLAYER_LAYOUT.controls.center).toEqual([]);
  });
});
