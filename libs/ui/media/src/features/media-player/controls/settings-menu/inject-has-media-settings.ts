import { computed, inject, Signal } from '@angular/core';
import { MediaController } from '../../media-controller';
import { MEDIA_PLAYER_CONFIG } from '../../media-player.token';
import { MEDIA_SOURCE_ENGINE } from '../../media-source-engine';

/**
 * Whether a player has anything for a settings menu to offer: more than one
 * playback rate, a caption track, or a quality rendition reported by the source
 * engine. A menu holding a single fixed choice configures nothing, so both the
 * menu and whatever lays it out read this before taking up space for it.
 *
 * Reads the player's own controller, so it is called in the injection context
 * of the player or of a control inside it.
 */
export const injectHasMediaSettings = (): Signal<boolean> => {
  const controller = inject(MediaController);
  const config = inject(MEDIA_PLAYER_CONFIG);
  const engine = inject(MEDIA_SOURCE_ENGINE, { optional: true });

  return computed(() => {
    if (config.rateOptions.length > 1) return true;
    if (controller.textTracks().length > 0) return true;
    if (engine && engine.levels && engine.levels().length > 0) return true;
    return false;
  });
};
