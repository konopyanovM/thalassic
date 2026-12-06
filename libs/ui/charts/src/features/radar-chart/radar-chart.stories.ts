import { argsToTemplate, Meta, StoryObj } from '@storybook/angular';
import { RadarChart } from './radar-chart';

const meta: Meta<RadarChart> = {
  component: RadarChart,
  title: 'Charts/RadarChart',
  render: (args) => ({
    props: args,
    template: `<tls-radar-chart style="height: 320px" ${argsToTemplate(args)} />`,
  }),
};
export default meta;

type Story = StoryObj<RadarChart>;

/** Profiles compared across several measures. */
export const Profiles: Story = {
  args: {
    ariaLabel: 'Fitness profile',
    axes: ['Strength', 'Endurance', 'Mobility', 'Power', 'Balance'],
    series: [
      { label: 'Now', values: [8, 6, 4, 7, 5] },
      { label: 'Three months ago', values: [6, 5, 4, 5, 5] },
    ],
  },
};
