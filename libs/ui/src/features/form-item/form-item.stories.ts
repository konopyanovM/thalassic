import { argsToTemplate, Meta, moduleMetadata, StoryObj } from '@storybook/angular';
import { Checkbox as CheckboxComponent } from '../form/checkbox';
import { Input as InputComponent } from '../form/input';
import { RadioButton as RadioButtonComponent } from '../form/radio-button';
import { Switch as SwitchComponent } from '../form/switch';
import { FormItem } from './form-item';

const meta: Meta<FormItem> = {
  component: FormItem,
  subcomponents: { InputComponent },
  title: 'Form/FormItem',
  decorators: [
    moduleMetadata({
      imports: [InputComponent, SwitchComponent, CheckboxComponent, RadioButtonComponent],
    }),
  ],
  args: {
    label: 'Email',
    labelPosition: 'top',
    spread: false,
    reserveErrorSpace: true,
    reserveLabelSpace: false,
    displayErrors: true,
    showRequiredMarker: true,
  },
  argTypes: {
    labelPosition: {
      control: { type: 'inline-radio' },
      options: ['top', 'start', 'end'],
    },
    group: {
      control: { type: 'inline-radio' },
      options: [null, 'group', 'radiogroup'],
    },
  },
};
export default meta;

type Story = StoryObj<FormItem>;

type renderConfig = {
  control: string;
  props?: Record<string, unknown>;
};

const renderFormItem =
  ({ control, props }: renderConfig): NonNullable<Story['render']> =>
  args => ({
    props: { ...args, ...props },
    template: `
      <tls-form-item ${argsToTemplate(args)}>
        ${control}
      </tls-form-item>
    `,
  });

export const Default: Story = {
  render: renderFormItem({
    control: `<tls-input placeholder="you@example.com" />`,
  }),
};

export const Fluid: Story = {
  render: renderFormItem({
    control: `<tls-input placeholder="you@example.com" fluid />`,
  }),
};

export const Required: Story = {
  render: renderFormItem({
    control: `<tls-input placeholder="you@example.com" [required]="true" />`,
  }),
};

export const Invalid: Story = {
  render: renderFormItem({
    control: `
      <tls-input
        value="not-an-email"
        placeholder="you@example.com"
        [required]="true"
        [invalid]="true"
        [touched]="true"
        [errors]="errors"
      />
    `,
    props: { errors: [{ kind: 'email' }] },
  }),
};

export const CustomErrorMessage: Story = {
  render: renderFormItem({
    control: `
      <tls-input
        value="taken@example.com"
        placeholder="you@example.com"
        [invalid]="true"
        [touched]="true"
        [errors]="errors"
      />
    `,
    props: { errors: [{ kind: 'unique', message: 'This email is already taken' }] },
  }),
};

export const WithHint: Story = {
  args: {
    label: 'Password',
    hint: 'Use at least 8 characters, with an uppercase letter, a lowercase letter and a number.',
  },
  render: renderFormItem({
    control: `<tls-input type="password" autocomplete="new-password" />`,
  }),
};

export const OptionalMarker: Story = {
  args: {
    showRequiredMarker: false,
    optionalText: '(optional)',
  },
  render: renderFormItem({
    control: `<tls-input placeholder="you@example.com" />`,
  }),
};

export const WithoutLabel: Story = {
  args: {
    label: undefined,
  },
  render: renderFormItem({
    control: `<tls-input placeholder="you@example.com" />`,
  }),
};

export const WithoutReservedErrorSpace: Story = {
  args: {
    reserveErrorSpace: false,
  },
  render: renderFormItem({
    control: `<tls-input placeholder="you@example.com" />`,
  }),
};

export const InlineSwitch: Story = {
  args: {
    label: 'Enable notifications',
    labelPosition: 'end',
  },
  render: renderFormItem({
    control: `<tls-switch [checked]="true" />`,
  }),
};

export const InlineCheckbox: Story = {
  args: {
    label: 'I accept the terms',
    labelPosition: 'end',
  },
  render: renderFormItem({
    control: `<tls-checkbox />`,
  }),
};

export const LabelStart: Story = {
  args: {
    label: 'Dark mode',
    labelPosition: 'start',
  },
  render: renderFormItem({
    control: `<tls-switch />`,
  }),
};

export const Spread: Story = {
  args: {
    label: 'Dark mode',
    labelPosition: 'start',
    spread: true,
  },
  render: renderFormItem({
    control: `<tls-switch />`,
  }),
};

export const CustomLabelTemplate: Story = {
  args: {
    label: 'API key',
  },
  render: args => ({
    props: args,
    template: `
      <tls-form-item ${argsToTemplate(args)}>
        <ng-template #labelTemplate let-label let-required="required" let-optionalText="optionalText">
          <span style="display: flex; align-items: center; gap: 6px;">
            <span style="font-weight: 700;">{{ label }}</span>
            <span style="padding: 1px 6px; border-radius: 6px; background: gold; font-size: 11px; font-weight: 700;">
              BETA
            </span>
            @if (required) {
              <span style="color: tomato;">required</span>
            } @else if (optionalText) {
              <span style="opacity: 0.6;">{{ optionalText }}</span>
            }
          </span>
        </ng-template>
        <tls-input placeholder="sk-…" [required]="true" />
      </tls-form-item>
    `,
  }),
};

/**
 * A label naming a set of options rather than one control: the item takes the `radiogroup`
 * role with the label as its name, and each option keeps its own item and label.
 */
export const RadioGroup: Story = {
  args: {
    label: 'Plan',
    group: 'radiogroup',
  },
  render: args => ({
    props: { ...args, plan: 'monthly' },
    template: `
      <tls-form-item ${argsToTemplate(args)}>
        <tls-form-item label="Monthly" labelPosition="end">
          <tls-radio-button radioValue="monthly" name="plan" [(value)]="plan" />
        </tls-form-item>
        <tls-form-item label="Yearly" labelPosition="end">
          <tls-radio-button radioValue="yearly" name="plan" [(value)]="plan" />
        </tls-form-item>
      </tls-form-item>
    `,
  }),
};

/**
 * A label naming several fields that answer one question. A group has no single control to
 * read its markers from, so `required` says whether it may be left unanswered.
 */
export const FieldGroup: Story = {
  args: {
    label: 'Phone numbers',
    group: 'group',
    required: false,
    optionalText: '(optional)',
  },
  render: args => ({
    props: args,
    template: `
      <tls-form-item ${argsToTemplate(args)}>
        <tls-form-item>
          <tls-input ariaLabel="Phone 1" placeholder="+1 555 000 0000" fluid />
        </tls-form-item>
        <tls-form-item>
          <tls-input ariaLabel="Phone 2" placeholder="+1 555 000 0000" fluid />
        </tls-form-item>
      </tls-form-item>
    `,
  }),
};
