import { argsToTemplate, Meta, StoryObj } from '@storybook/angular';
import { BubbleChart } from './bubble-chart';

const meta: Meta<BubbleChart> = {
  component: BubbleChart,
  title: 'Charts/BubbleChart',
  render: (args) => ({
    props: args,
    template: `<tls-bubble-chart style="height: 320px" ${argsToTemplate(args)} />`,
  }),
};
export default meta;

type Story = StoryObj<BubbleChart>;

/** Bubbles whose area stands for a third value. */
export const Bubbles: Story = {
  args: {
    ariaLabel: 'Sessions by length and effort',
    series: [
      {
        label: 'Sessions',
        points: [
          { x: 45, y: 6, size: 8000 },
          { x: 60, y: 7, size: 12000 },
          { x: 30, y: 8, size: 4000 },
          { x: 75, y: 5, size: 15000 },
        ],
      },
    ],
  },
};
