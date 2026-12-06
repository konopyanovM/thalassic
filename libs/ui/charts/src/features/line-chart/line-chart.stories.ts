import { argsToTemplate, Meta, StoryObj } from '@storybook/angular';
import { LineChart } from './line-chart';

const meta: Meta<LineChart> = {
  component: LineChart,
  title: 'Charts/LineChart',
  render: (args) => ({
    props: args,
    template: `<tls-line-chart style="height: 320px" ${argsToTemplate(args)} />`,
  }),
};
export default meta;

type Story = StoryObj<LineChart>;

const weeks = ['Wk 1', 'Wk 2', 'Wk 3', 'Wk 4', 'Wk 5', 'Wk 6'];

/** One series over named categories. */
export const SingleSeries: Story = {
  args: {
    ariaLabel: 'Estimated max',
    categories: weeks,
    series: [{ label: 'Estimated max', points: [92, 94, 93, 97, 99, 101], color: 'tertiary' }],
  },
};

/** Several series, named in the legend, which shows and hides each. */
export const SeveralSeries: Story = {
  args: {
    ariaLabel: 'Lifts',
    categories: weeks,
    series: [
      { label: 'Squat', points: [100, 102, 105, 104, 108, 110] },
      { label: 'Bench', points: [70, 71, 72, 74, 73, 75] },
      { label: 'Deadlift', points: [130, 132, 135, 137, 140, 141] },
    ],
  },
};

/** Moments on a calendar time axis; a two-month gap reads as one. */
export const TimeAxis: Story = {
  args: {
    ariaLabel: 'Estimated max over time',
    xAxis: 'time',
    series: [
      {
        label: 'Estimated max',
        color: 'tertiary',
        points: [
          { x: '2026-06-02', y: 88 },
          { x: '2026-06-16', y: 90 },
          { x: '2026-09-01', y: 91 },
          { x: '2026-10-06', y: 95 },
          { x: '2026-11-17', y: 98 },
          { x: '2026-12-05', y: 100 },
        ],
      },
    ],
  },
};
