import { EnvironmentInjector } from '@angular/core';
import { TestBed } from '@angular/core/testing';
import { provideThalassicUIConfig } from './ui-config.provider';

describe('provideThalassicUIConfig', () => {
  const root = document.documentElement;
  const origin = (): string | null => root.getAttribute('data-focus-origin');

  /** A real press: a screen reader's synthetic click reports no buttons and counts as keyboard. */
  const press = (): boolean =>
    document.dispatchEvent(new MouseEvent('mousedown', { bubbles: true, buttons: 1, detail: 1 }));
  const key = (name: string): boolean =>
    document.dispatchEvent(new KeyboardEvent('keydown', { bubbles: true, key: name }));
  const focusMoves = (): boolean =>
    document.body.dispatchEvent(new FocusEvent('focusin', { bubbles: true }));

  beforeEach(() => {
    TestBed.configureTestingModule({ providers: [provideThalassicUIConfig()] });
    // Runs the environment initializers.
    TestBed.inject(EnvironmentInjector);
  });

  afterEach(() => root.removeAttribute('data-focus-origin'));

  it('marks the document root with how focus arrived', () => {
    press();
    focusMoves();
    expect(origin()).toBe('mouse');

    key('Tab');
    focusMoves();
    expect(origin()).toBe('keyboard');
  });

  it('keeps how focus arrived while keys are typed into the focused field', () => {
    press();
    focusMoves();

    key('a');
    key('Escape');

    expect(origin()).toBe('mouse');
  });
});
