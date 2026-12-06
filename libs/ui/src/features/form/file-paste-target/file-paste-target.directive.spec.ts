import { Component, signal } from '@angular/core';
import { ComponentFixture, TestBed } from '@angular/core/testing';
import { FilePasteTargetDirective } from './file-paste-target.directive';

const file = (name: string, type: string): File => new File([new Uint8Array([0])], name, { type });

@Component({
  imports: [FilePasteTargetDirective],
  template: `<div
    [tlsFilePasteTarget]="accept()"
    [disabled]="disabled()"
    (filesPasted)="pasted.set($event)"
  >
    <textarea></textarea>
  </div>`,
})
class HostComponent {
  readonly accept = signal<string>('image/*');
  readonly disabled = signal<boolean>(false);
  readonly pasted = signal<File[] | null>(null);
}

describe('FilePasteTargetDirective', () => {
  let fixture: ComponentFixture<HostComponent>;
  let host: HostComponent;
  let field: HTMLTextAreaElement;

  // A clipboard stand-in: jsdom builds no clipboard events of its own.
  const paste = (files: File[]): Event => {
    const event = new Event('paste', { bubbles: true, cancelable: true });
    Object.defineProperty(event, 'clipboardData', { value: { files } });
    field.dispatchEvent(event);
    fixture.detectChanges();

    return event;
  };

  beforeEach(async () => {
    await TestBed.configureTestingModule({ imports: [HostComponent] }).compileComponents();

    fixture = TestBed.createComponent(HostComponent);
    host = fixture.componentInstance;
    field = fixture.nativeElement.querySelector('textarea');
    fixture.detectChanges();
  });

  it('takes the files a paste inside it holds, keeping them out of the field', () => {
    const screenshot = file('screen.png', 'image/png');

    const event = paste([screenshot]);

    expect(host.pasted()).toEqual([screenshot]);
    expect(event.defaultPrevented).toBe(true);
  });

  it('keeps only the files the rule set admits', () => {
    const screenshot = file('screen.png', 'image/png');

    paste([file('notes.txt', 'text/plain'), screenshot]);

    expect(host.pasted()).toEqual([screenshot]);
  });

  it('lets a paste with no admitted file reach the field', () => {
    const event = paste([file('notes.txt', 'text/plain')]);

    expect(host.pasted()).toBeNull();
    expect(event.defaultPrevented).toBe(false);
  });

  it('lets a paste of text alone reach the field', () => {
    const event = paste([]);

    expect(host.pasted()).toBeNull();
    expect(event.defaultPrevented).toBe(false);
  });

  it('takes nothing while disabled', () => {
    host.disabled.set(true);
    fixture.detectChanges();

    const event = paste([file('screen.png', 'image/png')]);

    expect(host.pasted()).toBeNull();
    expect(event.defaultPrevented).toBe(false);
  });
});
