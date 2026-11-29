import { applicationConfig, type Meta, moduleMetadata, type StoryObj } from '@storybook/angular';
import { provideViewport } from '@thalassic/core';
import { STORY_FORM_CONTROL_ARGS, STORY_SIZE_OPTIONS } from '../../../../.storybook/constants';
import { InputNumber } from '../input-number';
import { Select as SelectComponent } from './select';
import { DEFAULT_SELECT_CONFIG } from './select.config';
import { SELECT_CONFIG } from './select.token';

const meta: Meta<SelectComponent<{ label: string; value: string; disabled?: boolean }>> = {
  component: SelectComponent,
  title: 'Form/Select',
  args: {
    value: '',
    placeholder: 'Select an option',
    size: 'md',
    variant: 'outlined',
    fluid: false,
    clearable: false,
    tabindex: 0,
    options: [
      { label: 'Option 1', value: 'option1' },
      { label: 'Option 2', value: 'option2' },
      { label: 'Option 3', value: 'option3' },
      { label: 'Option 4 (disabled)', value: 'option4', disabled: true },
    ],
    optionLabel: 'label',
    optionValue: 'value',
    optionDisabled: 'disabled',
    ...STORY_FORM_CONTROL_ARGS,
  },
  argTypes: {
    size: {
      control: { type: 'select' },
      options: STORY_SIZE_OPTIONS,
    },
    variant: {
      control: { type: 'select' },
      options: ['outlined', 'plain'],
    },
    inputId: { control: false },
  },
};
export default meta;

type Story = StoryObj<SelectComponent<unknown>>;

export const Select: Story = {};

export const Plain: Story = {
  args: { variant: 'plain', clearable: true, value: 'option2' },
};

/**
 * A plain select among plain number fields in a dense row: each control shows its fill only
 * under the pointer or while it holds focus, and all take their type from the row.
 */
export const PlainAmongPlainFields: Story = {
  decorators: [moduleMetadata({ imports: [InputNumber] })],
  render: () => ({
    props: {
      efforts: Array.from({ length: 9 }, (_, index) => {
        const effort = 6 + index / 2;
        return { label: String(effort), value: effort };
      }),
    },
    template: `
      <div style="display: flex; align-items: center; gap: 8px;">
        <tls-input-number variant="plain" size="sm" ariaLabel="Weight" [value]="60" [step]="0.5" style="--tls-input-number-width: 80px;" />
        <tls-input-number variant="plain" size="sm" ariaLabel="Reps" [value]="8" style="--tls-input-number-width: 64px;" />
        <tls-select
          variant="plain"
          size="sm"
          clearable
          ariaLabel="Effort"
          placeholder="RPE"
          [options]="efforts"
          optionLabel="label"
          optionValue="value"
          [value]="8.5"
          style="--tls-select-width: 96px;"
        />
      </div>
    `,
  }),
};

export const VirtualScroll: Story = {
  args: {
    virtualScroll: true,
    options: Array.from({ length: 10000 }, (_, index) => ({
      label: `Option ${index + 1}`,
      value: `option${index + 1}`,
    })),
  },
};

export const VirtualScrollCustomOptionTemplate: Story = {
  render: () => ({
    props: {
      options: Array.from({ length: 10000 }, (_, index) => ({
        label: `Option ${index + 1}`,
        value: `option${index + 1}`,
      })),
    },
    template: `
      <tls-select
        [options]="options"
        optionLabel="label"
        optionValue="value"
        virtualScroll="true"
        placeholder="Select an option"
      >
        <ng-template #option let-context>
          <span style="display: inline-flex; align-items: center; gap: 8px;">
            <span style="width: 8px; height: 8px; border-radius: 50%; background: var(--color-primary);"></span>
            {{ context.label }}
          </span>
        </ng-template>
      </tls-select>
    `,
  }),
};

export const CustomOptionTemplate: Story = {
  render: args => ({
    props: args,
    template: `
      <tls-select
        [options]="options"
        optionLabel="label"
        optionValue="value"
        optionDisabled="disabled"
        placeholder="Select an option"
      >
        <ng-template #option let-context>
          <span style="display: inline-flex; align-items: center; gap: 8px;">
            <span style="width: 8px; height: 8px; border-radius: 50%; background: var(--color-primary);"></span>
            {{ context.label }}
            @if (context.selected) {
              <em>(selected)</em>
            }
          </span>
        </ng-template>
      </tls-select>
    `,
  }),
};

/**
 * A long list opened as a bottom sheet: narrow the viewport to the `sm` breakpoint or below, and
 * the list rises from the bottom edge, scrolls inside the sheet and drags shut from its top.
 */
export const Sheet: Story = {
  decorators: [
    applicationConfig({
      providers: [
        provideViewport(),
        { provide: SELECT_CONFIG, useValue: { ...DEFAULT_SELECT_CONFIG, sheetBelow: 'sm' } },
      ],
    }),
  ],
  args: {
    sheet: true,
    options: Array.from({ length: 30 }, (_, index) => ({
      label: `Option ${index + 1}`,
      value: `option${index + 1}`,
    })),
  },
};
