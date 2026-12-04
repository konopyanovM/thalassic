import { TestBed } from '@angular/core/testing';
import { MediaChromeController } from './media-chrome-controller';

describe('MediaChromeController', () => {
  let chrome: MediaChromeController;

  beforeEach(() => {
    TestBed.configureTestingModule({ providers: [MediaChromeController] });
    chrome = TestBed.inject(MediaChromeController);
  });

  it('is not held until something holds it', () => {
    expect(chrome.held()).toBe(false);
  });

  it('is held while any hold is outstanding', () => {
    const first = chrome.hold();
    const second = chrome.hold();
    expect(chrome.held()).toBe(true);

    first();
    expect(chrome.held()).toBe(true);

    second();
    expect(chrome.held()).toBe(false);
  });

  it('ignores a release called twice', () => {
    const release = chrome.hold();
    const other = chrome.hold();

    release();
    release();
    expect(chrome.held()).toBe(true);

    other();
    expect(chrome.held()).toBe(false);
  });
});
