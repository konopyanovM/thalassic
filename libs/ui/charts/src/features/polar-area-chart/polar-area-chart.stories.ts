import { argsToTemplate, Meta, StoryObj } from '@storybook/angular';
import { PolarAreaChart } from './polar-area-chart';

const meta: Meta<PolarAreaChart> = {
  component: PolarAreaChart,
  title: 'Charts/PolarAreaChart',
  render: (args) => ({
    props: args,
    template: `<tls-polar-area-chart style="height: 320px" ${argsToTemplate(args)} />`,
  }),
};
export default meta;

type Story = StoryObj<PolarAreaChart>;

/** Equal-angle slices reaching as far as their values. */
export const Slices: Story = {
  args: {
    ariaLabel: 'Sessions by weekday',
    slices: [
      { label: 'Mon', value: 6 },
      { label: 'Wed', value: 4 },
      { label: 'Fri', value: 7 },
      { label: 'Sat', value: 3 },
    ],
  },
};
