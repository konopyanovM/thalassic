import { argsToTemplate, Meta, StoryObj } from '@storybook/angular';
import { BarChart } from './bar-chart';

const meta: Meta<BarChart> = {
  component: BarChart,
  title: 'Charts/BarChart',
  render: (args) => ({
    props: args,
    template: `<tls-bar-chart style="height: 320px" ${argsToTemplate(args)} />`,
  }),
};
export default meta;

type Story = StoryObj<BarChart>;

const weeks = ['Wk 1', 'Wk 2', 'Wk 3', 'Wk 4', 'Wk 5'];

/** Bars rising from zero, rounded at the end away from the baseline. */
export const Vertical: Story = {
  args: {
    ariaLabel: 'Weekly volume',
    categories: weeks,
    series: [{ label: 'Volume', points: [12, 15, 11, 18, 16], color: 'tertiary' }],
  },
};

/** Stacked bars with a target line over the stack, on the one value axis. */
export const StackedWithTarget: Story = {
  args: {
    ariaLabel: 'Sets per week',
    stacked: true,
    categories: weeks,
    series: [
      { label: 'Upper body', points: [8, 10, 7, 12, 9] },
      { label: 'Lower body', points: [6, 6, 8, 7, 9] },
      { label: 'Target', points: [16, 16, 16, 16, 16], mark: 'line' },
    ],
  },
};

/** Bars running sideways, for long category names. */
export const Horizontal: Story = {
  args: {
    ariaLabel: 'Sets by muscle',
    orientation: 'horizontal',
    categories: ['Chest', 'Back', 'Quadriceps', 'Hamstrings', 'Shoulders'],
    series: [{ label: 'Sets', points: [14, 16, 12, 8, 10] }],
  },
};
