import { argsToTemplate, Meta, StoryObj } from '@storybook/angular';
import { PieChart } from './pie-chart';

const meta: Meta<PieChart> = {
  component: PieChart,
  title: 'Charts/PieChart',
  render: (args) => ({
    props: args,
    template: `<tls-pie-chart style="height: 320px" ${argsToTemplate(args)} />`,
  }),
};
export default meta;

type Story = StoryObj<PieChart>;

/** Shares of a whole, each named in the legend. */
export const Slices: Story = {
  args: {
    ariaLabel: 'Sets by muscle group',
    slices: [
      { label: 'Chest', value: 14 },
      { label: 'Back', value: 16 },
      { label: 'Legs', value: 20 },
      { label: 'Shoulders', value: 10 },
    ],
  },
};
