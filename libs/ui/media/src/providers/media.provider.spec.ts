import { TestBed } from '@angular/core/testing';
import { MEDIA_PLAYER_CONFIG } from '../features/media-player/media-player.token';
import {
  DEFAULT_COMPACT_VIDEO_PLAYER_LAYOUT,
  DEFAULT_MEDIA_PLAYER_CONFIG,
} from '../features/media-player/media-player.config';
import { provideThalassicMediaConfig } from './media.provider';

describe('provideThalassicMediaConfig', () => {
  it('deep-merges a partial config over the defaults', () => {
    TestBed.configureTestingModule({
      providers: [provideThalassicMediaConfig({ seekStep: 10, labels: { play: 'Go' } })],
    });

    const config = TestBed.inject(MEDIA_PLAYER_CONFIG);

    expect(config.seekStep).toBe(10);
    expect(config.labels.play).toBe('Go');
    expect(config.labels.pause).toBe(DEFAULT_MEDIA_PLAYER_CONFIG.labels.pause);
    expect(config.rateOptions).toEqual(DEFAULT_MEDIA_PLAYER_CONFIG.rateOptions);
  });

  it('resolves a video layout override against the default layout', () => {
    TestBed.configureTestingModule({
      providers: [
        provideThalassicMediaConfig({
          video: { scrubber: 'edge', controls: { topEnd: ['settings'] } },
        }),
      ],
    });

    const config = TestBed.inject(MEDIA_PLAYER_CONFIG);

    expect(config.video.scrubber).toBe('edge');
    expect(config.video.controls.topEnd).toEqual(['settings']);
    expect(config.video.controls.bottomEnd).toEqual([]);
    expect(config.labels.play).toBe(DEFAULT_MEDIA_PLAYER_CONFIG.labels.play);
  });

  it('leaves the compact layout off, and its default in place, unless configured', () => {
    TestBed.configureTestingModule({ providers: [provideThalassicMediaConfig()] });

    const config = TestBed.inject(MEDIA_PLAYER_CONFIG);

    expect(config.video.compactBelow).toBeNull();
    expect(config.video.compact).toEqual(DEFAULT_COMPACT_VIDEO_PLAYER_LAYOUT);
  });

  it('arranges the default compact layout as phones are used to: play in the centre, settings above, the scrubber along the edge', () => {
    expect(DEFAULT_COMPACT_VIDEO_PLAYER_LAYOUT).toEqual({
      scrubber: 'edge',
      controls: {
        topEnd: ['settings'],
        center: ['play'],
        bottomStart: ['time'],
        bottomEnd: ['fullscreen'],
      },
    });
  });

  it("takes a compact layout and its breakpoint, the layout replacing the default's whole", () => {
    TestBed.configureTestingModule({
      providers: [
        provideThalassicMediaConfig({
          video: { compact: { scrubber: 'edge' }, compactBelow: 'sm' },
        }),
      ],
    });

    const config = TestBed.inject(MEDIA_PLAYER_CONFIG);

    expect(config.video.compactBelow).toBe('sm');
    expect(config.video.compact).toEqual({ scrubber: 'edge' });
    expect(config.video.scrubber).toBe('above');
  });

  it('lets nearly fitting footage fill the frame by default, within a tolerance an app may change', () => {
    TestBed.configureTestingModule({ providers: [provideThalassicMediaConfig()] });
    expect(TestBed.inject(MEDIA_PLAYER_CONFIG).video.fillTolerance).toBe(0.03);

    TestBed.resetTestingModule();
    TestBed.configureTestingModule({
      providers: [provideThalassicMediaConfig({ video: { fillTolerance: 0 } })],
    });
    expect(TestBed.inject(MEDIA_PLAYER_CONFIG).video.fillTolerance).toBe(0);
  });
});
