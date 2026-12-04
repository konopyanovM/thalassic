import { Component, signal } from '@angular/core';
import { ComponentFixture, TestBed } from '@angular/core/testing';
import { FullscreenController } from '../../fullscreen-controller';
import { MediaPictureInPictureToggle } from './picture-in-picture-toggle';

/** The slice of {@link FullscreenController} the toggle reads and calls, with its state writable. */
const stubController = {
  pictureInPictureSupported: signal(true),
  togglePictureInPicture: vi.fn(() => Promise.resolve()),
};

@Component({
  imports: [MediaPictureInPictureToggle],
  providers: [{ provide: FullscreenController, useValue: stubController }],
  template: '<tls-media-picture-in-picture-toggle />',
})
class PictureInPictureToggleHost {}

const setup = (): ComponentFixture<PictureInPictureToggleHost> => {
  const fixture = TestBed.createComponent(PictureInPictureToggleHost);
  fixture.detectChanges();
  return fixture;
};

describe('MediaPictureInPictureToggle', () => {
  beforeEach(() => {
    stubController.pictureInPictureSupported.set(true);
    stubController.togglePictureInPicture.mockClear();
  });

  it('names itself for picture in picture', () => {
    const fixture = setup();
    const button = fixture.nativeElement.querySelector('button') as HTMLButtonElement;

    expect(button.getAttribute('aria-label')).toBe('Picture in picture');
  });

  it('toggles picture in picture when pressed', () => {
    const fixture = setup();

    (fixture.nativeElement.querySelector('button') as HTMLButtonElement).click();

    expect(stubController.togglePictureInPicture).toHaveBeenCalledTimes(1);
  });

  it('renders nothing and marks itself empty where picture in picture is unsupported', () => {
    stubController.pictureInPictureSupported.set(false);
    const fixture = setup();
    const host = fixture.nativeElement.querySelector(
      'tls-media-picture-in-picture-toggle',
    ) as HTMLElement;

    expect(host.querySelector('button')).toBeNull();
    expect(host.classList).toContain('tls-media-picture-in-picture-toggle--empty');
  });
});
