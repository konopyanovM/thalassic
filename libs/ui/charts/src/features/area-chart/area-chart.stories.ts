import { argsToTemplate, Meta, StoryObj } from '@storybook/angular';
import { AreaChart } from './area-chart';

const meta: Meta<AreaChart> = {
  component: AreaChart,
  title: 'Charts/AreaChart',
  render: (args) => ({
    props: args,
    template: `<tls-area-chart style="height: 320px" ${argsToTemplate(args)} />`,
  }),
};
export default meta;

type Story = StoryObj<AreaChart>;

/** Stacked areas, the top edge reading as the total. */
export const Stacked: Story = {
  args: {
    ariaLabel: 'Training load',
    stacked: true,
    categories: ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun'],
    series: [
      { label: 'Easy', points: [20, 10, 25, 15, 30, 40, 10] },
      { label: 'Moderate', points: [15, 25, 10, 20, 15, 25, 5] },
      { label: 'Hard', points: [5, 15, 5, 20, 10, 15, 0] },
    ],
  },
};
