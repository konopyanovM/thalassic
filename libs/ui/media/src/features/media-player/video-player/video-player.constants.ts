import { Type } from '@angular/core';
import { MediaFullscreenToggle } from '../controls/fullscreen-toggle/fullscreen-toggle';
import { MediaPictureInPictureToggle } from '../controls/picture-in-picture-toggle/picture-in-picture-toggle';
import { MediaPlayToggle } from '../controls/play-toggle/play-toggle';
import { MediaSettingsMenu } from '../controls/settings-menu/settings-menu';
import { MediaTimeDisplay } from '../controls/time-display/time-display';
import { MediaVolumeControl } from '../controls/volume-control/volume-control';
import { videoControlId } from '../media-player.types';

/**
 * The component drawn for each control a layout names by its id. Every entry
 * reaches the player through injection alone, taking no inputs, which is what
 * lets a layout place it by naming it.
 */
export const VIDEO_CONTROL_COMPONENTS: Record<videoControlId, Type<unknown>> = {
  play: MediaPlayToggle,
  volume: MediaVolumeControl,
  time: MediaTimeDisplay,
  settings: MediaSettingsMenu,
  pictureInPicture: MediaPictureInPictureToggle,
  fullscreen: MediaFullscreenToggle,
};
