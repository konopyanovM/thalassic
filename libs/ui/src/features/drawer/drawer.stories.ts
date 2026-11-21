import { DIALOG_DATA } from '@angular/cdk/dialog';
import { Component, inject, input } from '@angular/core';
import { Meta, moduleMetadata, StoryObj } from '@storybook/angular';
import { Button } from '../button';
import { DialogBody, DialogFooter, DialogHeader, DialogTitleDirective } from '../dialog';
import { DrawerRef } from './drawer-ref';
import { DrawerService } from './drawer.service';
import { drawerSide, drawerSize } from './drawer.types';

interface DrawerData {
  title: string;
  message: string;
}

@Component({
  selector: 'tls-story-drawer-content',
  // A drawer lays its content out with the dialog's parts, so content shown as
  // a dialog on one screen and a drawer on another is written once.
  template: `
    <tls-dialog-header>
      <h2 tlsDialogTitle>{{ data.title }}</h2>
    </tls-dialog-header>
    <tls-dialog-body>
      <p>{{ data.message }}</p>
    </tls-dialog-body>
    <tls-dialog-footer>
      <tls-button variant="text" (click)="drawerRef.close(false)">Cancel</tls-button>
      <tls-button (click)="drawerRef.close(true)">Confirm</tls-button>
    </tls-dialog-footer>
  `,
  imports: [Button, DialogBody, DialogFooter, DialogHeader, DialogTitleDirective],
})
class DrawerContentComponent {
  protected readonly drawerRef = inject<DrawerRef<boolean>>(DrawerRef);
  protected readonly data = inject<DrawerData>(DIALOG_DATA);
}

@Component({
  selector: 'tls-story-drawer-trigger',
  template: `<tls-button (click)="openDrawer()">Open drawer</tls-button>`,
  imports: [Button],
})
class DrawerTriggerComponent {
  private readonly drawerService = inject(DrawerService);

  readonly side = input<drawerSide>('end');
  readonly size = input<drawerSize | string>('md');
  readonly closeable = input(true);
  readonly backdropClose = input(true);
  readonly escapeClose = input(true);
  readonly rounded = input(false);
  readonly grabber = input(false);

  openDrawer(): void {
    this.drawerService.open<boolean, DrawerData>(DrawerContentComponent, {
      side: this.side(),
      size: this.size(),
      closeable: this.closeable(),
      backdropClose: this.backdropClose(),
      escapeClose: this.escapeClose(),
      rounded: this.rounded(),
      grabber: this.grabber(),
      data: { title: 'Drawer title', message: 'Content slides in from the chosen edge.' },
    });
  }
}

const meta: Meta<DrawerTriggerComponent> = {
  component: DrawerTriggerComponent,
  title: 'Drawer',
  decorators: [
    moduleMetadata({
      imports: [DrawerContentComponent],
    }),
  ],
  args: {
    side: 'end',
    size: 'md',
    closeable: true,
    backdropClose: true,
    escapeClose: true,
    rounded: false,
    grabber: false,
  },
  argTypes: {
    side: {
      control: { type: 'select' },
      options: ['start', 'end', 'top', 'bottom'] satisfies drawerSide[],
    },
    size: {
      control: { type: 'select' },
      options: ['sm', 'md', 'lg', 'full', 'auto'] satisfies drawerSize[],
    },
  },
  render: args => ({
    props: args,
    template: `
      <div style="display: flex; justify-content: center; align-items: center; height: 200px;">
        <tls-story-drawer-trigger
          [side]="side"
          [size]="size"
          [closeable]="closeable"
          [backdropClose]="backdropClose"
          [escapeClose]="escapeClose"
          [rounded]="rounded"
          [grabber]="grabber"
        />
      </div>
    `,
  }),
};
export default meta;

type Story = StoryObj<DrawerTriggerComponent>;

export const Drawer: Story = {};

/**
 * `grabber` both draws the pill and makes the panel draggable toward its pinned
 * edge to dismiss. The gesture is touch and pen only, so exercising it in a
 * desktop browser needs touch emulation (DevTools device toolbar).
 */
export const BottomSheet: Story = {
  args: {
    side: 'bottom',
    size: 'auto',
    rounded: true,
    grabber: true,
    closeable: false,
  },
};
