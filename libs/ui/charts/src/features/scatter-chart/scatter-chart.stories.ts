import { argsToTemplate, Meta, StoryObj } from '@storybook/angular';
import { ScatterChart } from './scatter-chart';

const meta: Meta<ScatterChart> = {
  component: ScatterChart,
  title: 'Charts/ScatterChart',
  render: (args) => ({
    props: args,
    template: `<tls-scatter-chart style="height: 320px" ${argsToTemplate(args)} />`,
  }),
};
export default meta;

type Story = StoryObj<ScatterChart>;

/** Points placed by two numbers. */
export const Points: Story = {
  args: {
    ariaLabel: 'Reps against weight',
    series: [
      { label: 'Squat', points: [{ x: 60, y: 12 }, { x: 80, y: 8 }, { x: 100, y: 5 }, { x: 110, y: 3 }] },
      { label: 'Bench', points: [{ x: 40, y: 12 }, { x: 55, y: 8 }, { x: 70, y: 5 }] },
    ],
  },
};
