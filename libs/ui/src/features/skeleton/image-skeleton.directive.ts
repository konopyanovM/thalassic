import { afterNextRender, Directive, DestroyRef, ElementRef, inject, signal } from '@angular/core';
import { SkeletonConfig } from './skeleton.config';
import { SKELETON_CONFIG } from './skeleton.token';

/**
 * Draws a skeleton in an image's own box while its picture is on its way, and
 * clears it once the picture is decoded and ready to paint, so an image coming
 * in over the network reads as content still to come rather than as an empty
 * hole. An image the browser already holds is ready at once and never shows the
 * placeholder.
 *
 * ```html
 * <img tlsImageSkeleton src="beach.jpg" alt="Beach" width="320" height="200" />
 * ```
 *
 * The placeholder is the image's own background, as the framework's optimized
 * image draws its blurred placeholder, so it takes the image's size, shape and
 * radius with no element of its own. The image therefore needs a size before
 * its picture arrives — width and height attributes, or a size given by its
 * layout; a box that waits for the picture to size it has nothing to draw on.
 *
 * A picture that fails to load clears the placeholder too and leaves the
 * browser's own broken-image rendering; listen to the image's native `error`
 * event to show a fallback in its place. A new source shows the placeholder
 * again until that picture is ready.
 *
 * The fill and its sweep follow the skeleton's: the same colours, the sweep
 * only at the `full` motion level, and no sweep where the skeleton config turns
 * `animate` off.
 */
@Directive({
  selector: 'img[tlsImageSkeleton]',
  host: {
    class: 'tls-image-skeleton',
    '[class.tls-image-skeleton--loading]': 'loading()',
    '[class.tls-image-skeleton--no-animate]': '!animate',
    '(load)': 'onLoad()',
    '(error)': 'onError()',
  },
})
export class ImageSkeletonDirective {
  // Injections
  private readonly _elementRef = inject<ElementRef<HTMLImageElement>>(ElementRef);
  private readonly _destroyRef = inject(DestroyRef);
  private readonly _config: SkeletonConfig = inject(SKELETON_CONFIG);

  // State
  /**
   * Whether the picture is still on its way. True until the first render
   * reads the image, so a page rendered ahead of the browser (on a server)
   * shows the placeholder rather than a blank box.
   */
  protected readonly loading = signal(true);
  /** Whether the placeholder sweeps, read once from the skeleton config. */
  protected readonly animate: boolean = this._config.animate;
  /**
   * Counts the sources the image has been given, so a picture decoded after
   * the source changed again does not clear the placeholder of its successor.
   */
  private _sourceGeneration = 0;

  // Constructor
  constructor() {
    afterNextRender(() => {
      // Read once every binding has set the source, which the image's own
      // events cannot report when the picture was ready before they were
      // listened to.
      this.loading.set(!this._elementRef.nativeElement.complete);
      this._observeSource();
    });
  }

  // Protected methods
  /**
   * Waits for the picture to be decoded before clearing the placeholder: an
   * image decoded off the main thread can fire `load` a frame before it paints,
   * and clearing on `load` would show a blank box for that frame.
   */
  protected onLoad(): void {
    const generation = this._sourceGeneration;
    const settle = (): void => {
      if (generation === this._sourceGeneration) this.loading.set(false);
    };

    // A picture that loaded but cannot be decoded is the browser's to render
    // as it will; the placeholder clears either way.
    this._elementRef.nativeElement.decode().then(settle, settle);
  }

  protected onError(): void {
    this.loading.set(false);
  }

  // Private methods
  /**
   * Shows the placeholder again whenever the image is given a source it does
   * not yet hold. A source can be set by any binding — a plain `src`, a
   * `srcset`, or a directive that writes them — so the attributes themselves
   * are watched rather than an input of this directive's.
   */
  private _observeSource(): void {
    const image = this._elementRef.nativeElement;
    const observer = new MutationObserver(() => {
      this._sourceGeneration += 1;
      // A picture the browser already holds is complete at once; its `load`
      // still follows and settles it.
      if (!image.complete) this.loading.set(true);
    });

    observer.observe(image, { attributeFilter: ['src', 'srcset'] });
    this._destroyRef.onDestroy(() => observer.disconnect());
  }
}
