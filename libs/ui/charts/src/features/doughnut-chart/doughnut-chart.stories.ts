import { argsToTemplate, Meta, StoryObj } from '@storybook/angular';
import { DoughnutChart } from './doughnut-chart';

const meta: Meta<DoughnutChart> = {
  component: DoughnutChart,
  title: 'Charts/DoughnutChart',
  render: (args) => ({
    props: args,
    template: `<tls-doughnut-chart style="height: 320px" ${argsToTemplate(args)} />`,
  }),
};
export default meta;

type Story = StoryObj<DoughnutChart>;

/** Shares of a whole as arcs around an open middle. */
export const Slices: Story = {
  args: {
    ariaLabel: 'Sets by muscle group',
    slices: [
      { label: 'Chest', value: 14 },
      { label: 'Back', value: 16 },
      { label: 'Legs', value: 20 },
    ],
  },
};
