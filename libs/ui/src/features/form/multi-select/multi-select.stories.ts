import { applicationConfig, type Meta, type StoryObj } from '@storybook/angular';
import { provideViewport } from '@thalassic/core';
import { STORY_FORM_CONTROL_ARGS, STORY_SIZE_OPTIONS } from '../../../../.storybook/constants';
import { MultiSelect as MultiSelectComponent } from './multi-select';
import { DEFAULT_MULTI_SELECT_CONFIG } from './multi-select.config';
import { MULTI_SELECT_CONFIG } from './multi-select.token';

const meta: Meta<
  MultiSelectComponent<{ label: string; value: string; disabled?: boolean; group?: string }>
> = {
  component: MultiSelectComponent,
  title: 'Form/MultiSelect',
  args: {
    value: [],
    placeholder: 'Select options',
    size: 'md',
    fluid: false,
    clearable: false,
    tabindex: 0,
    maxLabels: 2,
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
    inputId: { control: false },
  },
};
export default meta;

type Story = StoryObj<MultiSelectComponent<unknown>>;

export const MultiSelect: Story = {};

export const OptionGroups: StoryObj<
  MultiSelectComponent<{ label: string; value: string; group: string }>
> = {
  args: {
    placeholder: 'Select equipment',
    optionGroup: 'group',
    options: [
      { label: 'Barbell', value: 'barbell', group: 'Free weights' },
      { label: 'Dumbbell', value: 'dumbbell', group: 'Free weights' },
      { label: 'Kettlebell', value: 'kettlebell', group: 'Free weights' },
      { label: 'Flat bench', value: 'flat-bench', group: 'Benches' },
      { label: 'Adjustable bench', value: 'adjustable-bench', group: 'Benches' },
      { label: 'Treadmill', value: 'treadmill', group: 'Cardio' },
      { label: 'Rowing machine', value: 'rowing-machine', group: 'Cardio' },
    ],
  },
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

/**
 * A long list opened as a bottom sheet: narrow the viewport to the `sm` breakpoint or below, and
 * the list rises from the bottom edge, scrolls inside the sheet and drags shut from its top.
 */
export const Sheet: Story = {
  decorators: [
    applicationConfig({
      providers: [
        provideViewport(),
        {
          provide: MULTI_SELECT_CONFIG,
          useValue: { ...DEFAULT_MULTI_SELECT_CONFIG, sheetBelow: 'sm' },
        },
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
