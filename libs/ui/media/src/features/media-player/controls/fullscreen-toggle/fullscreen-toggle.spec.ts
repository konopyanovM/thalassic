import { Component, signal } from '@angular/core';
import { ComponentFixture, TestBed } from '@angular/core/testing';
import { FullscreenController } from '../../fullscreen-controller';
import { MediaFullscreenToggle } from './fullscreen-toggle';

/** The slice of {@link FullscreenController} the toggle reads and calls, with its state writable. */
const stubController = {
  fullscreen: signal(false),
  fullscreenSupported: signal(true),
  toggleFullscreen: vi.fn(() => Promise.resolve()),
};

@Component({
  imports: [MediaFullscreenToggle],
  providers: [{ provide: FullscreenController, useValue: stubController }],
  template: '<tls-media-fullscreen-toggle />',
})
class FullscreenToggleHost {}

const setup = (): ComponentFixture<FullscreenToggleHost> => {
  const fixture = TestBed.createComponent(FullscreenToggleHost);
  fixture.detectChanges();
  return fixture;
};

describe('MediaFullscreenToggle', () => {
  beforeEach(() => {
    stubController.fullscreen.set(false);
    stubController.fullscreenSupported.set(true);
    stubController.toggleFullscreen.mockClear();
  });

  it('names itself for entering, then for leaving, fullscreen', () => {
    const fixture = setup();
    const button = fixture.nativeElement.querySelector('button') as HTMLButtonElement;
    expect(button.getAttribute('aria-label')).toBe('Enter fullscreen');

    stubController.fullscreen.set(true);
    fixture.detectChanges();

    expect(button.getAttribute('aria-label')).toBe('Exit fullscreen');
  });

  it('toggles fullscreen when pressed', () => {
    const fixture = setup();

    (fixture.nativeElement.querySelector('button') as HTMLButtonElement).click();

    expect(stubController.toggleFullscreen).toHaveBeenCalledTimes(1);
  });

  it('renders nothing and marks itself empty where fullscreen is unsupported', () => {
    stubController.fullscreenSupported.set(false);
    const fixture = setup();
    const host = fixture.nativeElement.querySelector('tls-media-fullscreen-toggle') as HTMLElement;

    expect(host.querySelector('button')).toBeNull();
    expect(host.classList).toContain('tls-media-fullscreen-toggle--empty');
  });

  it('is not marked empty where fullscreen is supported', () => {
    const fixture = setup();
    const host = fixture.nativeElement.querySelector('tls-media-fullscreen-toggle') as HTMLElement;

    expect(host.classList).not.toContain('tls-media-fullscreen-toggle--empty');
  });
});
