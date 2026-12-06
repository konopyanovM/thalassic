import { argsToTemplate, Meta, moduleMetadata, StoryObj } from '@storybook/angular';
import {
  STORY_ORIENTATION_OPTIONS,
  STORY_TABS_HEADER_ALIGN_OPTIONS,
  STORY_TABS_ITEMS_ALIGN_OPTIONS,
  STORY_TABS_VARIANT_OPTIONS,
} from '../../../.storybook/constants';
import { Tab as TabComponent } from './tab/tab';
import { Tabs as TabsComponent } from './tabs';

const meta: Meta<TabsComponent> = {
  component: TabsComponent,
  subcomponents: { TabComponent },
  decorators: [
    moduleMetadata({
      imports: [TabComponent],
    }),
  ],
  title: 'Tabs',
  args: {
    selected: '1',
    variant: 'flat',
    orientation: 'horizontal',
    headerPosition: 'start',
    headerAlign: 'stretch',
    itemsAlign: 'start',
    rounded: false,
    stickyHeader: false,
  },
  argTypes: {
    variant: {
      control: { type: 'select' },
      options: STORY_TABS_VARIANT_OPTIONS,
    },
    orientation: {
      control: { type: 'select' },
      options: STORY_ORIENTATION_OPTIONS,
    },
    headerPosition: {
      control: { type: 'inline-radio' },
      options: ['start', 'end'],
    },
    headerAlign: {
      control: { type: 'select' },
      options: STORY_TABS_HEADER_ALIGN_OPTIONS,
    },
    itemsAlign: {
      control: { type: 'select' },
      options: STORY_TABS_ITEMS_ALIGN_OPTIONS,
    },
    rounded: {
      control: { type: 'boolean' },
    },
    stickyHeader: {
      control: { type: 'boolean' },
    },
  },
  render: args => ({
    props: args,
    template: `
    <tls-tabs ${argsToTemplate(args)}>
       <tls-tab value="0" label="label1">Content 1</tls-tab>
       <tls-tab value="1" label="label2">Content 2</tls-tab>
       <tls-tab value="2" label="label3" disabled>Content 3</tls-tab>
       <tls-tab value="3" label="label4">Content 4</tls-tab>
    </tls-tabs>
    `,
  }),
};
export default meta;

type Story = StoryObj<TabsComponent>;

export const Tabs: Story = {
  args: {},
};

export const CustomHeaderTemplate: Story = {
  args: {},
  render: args => ({
    props: args,
    template: `
    <tls-tabs ${argsToTemplate(args)}>
       <tls-tab value="0" label="label1">
         <ng-template #tabHeader>🏠 Home</ng-template>
         Content 1
       </tls-tab>
       <tls-tab value="1" label="label2">
         <ng-template #tabHeader>⚙️ Settings</ng-template>
         Content 2
       </tls-tab>
       <tls-tab value="2" label="label3">Content 3</tls-tab>
    </tls-tabs>
    `,
  }),
};

/**
 * The header held at the top of a scroller while long panels scroll beneath
 * it. Scroll down, then choose another tab: the new panel opens at its start.
 */
export const StickyHeader: Story = {
  args: { stickyHeader: true, variant: 'segmented', selected: '0' },
  render: args => ({
    props: { ...args, paragraphs: Array.from({ length: 24 }, (_, index) => index + 1) },
    template: `
    <div style="height: 480px; overflow: auto; padding: 16px;">
      <p style="height: 240px;">Content above the tabs</p>
      <tls-tabs ${argsToTemplate(args)}>
        <tls-tab value="0" label="First">
          @for (paragraph of paragraphs; track paragraph) {
            <p>First panel, paragraph {{ paragraph }}</p>
          }
        </tls-tab>
        <tls-tab value="1" label="Second">
          @for (paragraph of paragraphs; track paragraph) {
            <p>Second panel, paragraph {{ paragraph }}</p>
          }
        </tls-tab>
      </tls-tabs>
    </div>
    `,
  }),
};
