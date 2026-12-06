import { ChartConfiguration, ChartOptions, UpdateMode } from 'chart.js';
import { chartFactory, ChartHandle } from '../config';

/** A stand-in for a Chart.js chart that records what it was given and asked. */
export interface FakeChart extends ChartHandle {
  /** The configuration it was created with. */
  readonly created: ChartConfiguration;
  /** The animation mode of every update, in order. */
  readonly updates: (UpdateMode | undefined)[];
  /** Whether it was destroyed. */
  destroyed: boolean;
}

/** A chart factory recording every chart it makes, for asserting how a component drives Chart.js. */
export function createFakeChartFactory(): { factory: chartFactory; charts: FakeChart[] } {
  const charts: FakeChart[] = [];
  const factory: chartFactory = (_canvas, configuration) => {
    const chart: FakeChart = {
      created: configuration,
      data: configuration.data,
      options: configuration.options ?? ({} satisfies ChartOptions),
      updates: [],
      destroyed: false,
      update(mode) {
        if (typeof mode !== 'function') chart.updates.push(mode);
      },
      destroy() {
        chart.destroyed = true;
      },
    };
    charts.push(chart);
    return chart;
  };
  return { factory, charts };
}
