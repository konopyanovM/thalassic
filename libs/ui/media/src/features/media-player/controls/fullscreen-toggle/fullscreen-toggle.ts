import { computed, Component, inject, Signal } from '@angular/core';
import { Icon, systemIcon } from '@thalassic/ui';
import { FullscreenController } from '../../fullscreen-controller';
import { MEDIA_PLAYER_CONFIG } from '../../media-player.token';

/**
 * Enters and leaves fullscreen through the player's {@link FullscreenController},
 * swapping its icon and accessible name with the state. Renders nothing where
 * the browser cannot put the player in fullscreen.
 */
@Component({
  selector: 'tls-media-fullscreen-toggle',
  imports: [Icon],
  templateUrl: './fullscreen-toggle.html',
  styleUrl: './fullscreen-toggle.scss',
  host: {
    class: 'tls-media-fullscreen-toggle',
    '[class.tls-media-fullscreen-toggle--empty]': '!supported()',
  },
})
export class MediaFullscreenToggle {
  // Injections
  /** The player's fullscreen state and the calls that change it. */
  private readonly _fullscreenController = inject(FullscreenController);
  /** Source of the button's accessible names. */
  private readonly _config = inject(MEDIA_PLAYER_CONFIG);

  /** Accessible names for the button's two states. */
  protected readonly labels = this._config.labels;

  // Computed
  /** Whether the browser can put the player in fullscreen at all. */
  protected readonly supported: Signal<boolean> = this._fullscreenController.fullscreenSupported;
  /** The button's accessible name: what pressing it does from the present state. */
  protected readonly label: Signal<string> = computed(() =>
    this._fullscreenController.fullscreen() ? this.labels.exitFullscreen : this.labels.fullscreen,
  );
  /** The glyph for what pressing the button does from the present state. */
  protected readonly iconName: Signal<systemIcon> = computed(() =>
    this._fullscreenController.fullscreen() ? 'fullscreen-exit' : 'fullscreen',
  );

  // Protected methods
  /** Enters fullscreen, or leaves it when the player already fills the screen. */
  protected toggle(): void {
    this._fullscreenController.toggleFullscreen();
  }
}
