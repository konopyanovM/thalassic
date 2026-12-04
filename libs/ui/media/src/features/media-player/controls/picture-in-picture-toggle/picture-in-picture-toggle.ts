import { Component, inject, Signal } from '@angular/core';
import { Icon, systemIcon } from '@thalassic/ui';
import { FullscreenController } from '../../fullscreen-controller';
import { MEDIA_PLAYER_CONFIG } from '../../media-player.token';

/**
 * Moves the video into, and back out of, a picture-in-picture window through
 * the player's {@link FullscreenController}. Renders nothing where the browser
 * offers no such window.
 */
@Component({
  selector: 'tls-media-picture-in-picture-toggle',
  imports: [Icon],
  templateUrl: './picture-in-picture-toggle.html',
  styleUrl: './picture-in-picture-toggle.scss',
  host: {
    class: 'tls-media-picture-in-picture-toggle',
    '[class.tls-media-picture-in-picture-toggle--empty]': '!supported()',
  },
})
export class MediaPictureInPictureToggle {
  // Injections
  /** The player's picture-in-picture state and the call that changes it. */
  private readonly _fullscreenController = inject(FullscreenController);
  /** Source of the button's accessible name. */
  private readonly _config = inject(MEDIA_PLAYER_CONFIG);

  /** Holds the button's accessible name. */
  protected readonly labels = this._config.labels;
  /** The button's glyph, the same in and out of the window. */
  protected readonly iconName: systemIcon = 'picture-in-picture';

  // Computed
  /** Whether the browser offers a picture-in-picture window for the video. */
  protected readonly supported: Signal<boolean> =
    this._fullscreenController.pictureInPictureSupported;

  // Protected methods
  /** Moves the video into a picture-in-picture window, or back out of one. */
  protected toggle(): void {
    this._fullscreenController.togglePictureInPicture();
  }
}
