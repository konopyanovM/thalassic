import { Component, signal } from '@angular/core';
import { ComponentFixture, TestBed } from '@angular/core/testing';
import { MotionService } from '@thalassic/core';
import { CHART_FACTORY } from '../config';
import { LineChart } from '../features/line-chart/line-chart';
import { createFakeChartFactory, FakeChart } from '../testing/fake-chart-factory';
import { ChartSeries } from '../types';

@Component({
  imports: [LineChart],
  template: `<tls-line-chart ariaLabel="Weekly sets" [series]="series()" [categories]="['Mon', 'Tue']" />`,
})
class LineHost {
  readonly series = signal<ChartSeries[]>([{ label: 'Sets', points: [3, 4] }]);
}

describe('ChartBase', () => {
  let fixture: ComponentFixture<LineHost>;
  let charts: FakeChart[];
  const motionLevel = signal<'none' | 'essential' | 'full'>('full');

  const host = (): HTMLElement => fixture.nativeElement;
  const lastData = () => {
    const chart = charts[0];
    if (!chart) throw new Error('No chart was drawn');
    return chart.data;
  };

  beforeEach(async () => {
    motionLevel.set('full');
    const fake = createFakeChartFactory();
    charts = fake.charts;
    await TestBed.configureTestingModule({
      imports: [LineHost],
      providers: [
        { provide: CHART_FACTORY, useValue: fake.factory },
        { provide: MotionService, useValue: { currentMotionLevel: motionLevel } },
      ],
    }).compileComponents();

    fixture = TestBed.createComponent(LineHost);
    await fixture.whenStable();
  });

  it('draws once, naming the canvas for assistive technology', () => {
    expect(charts.length).toBe(1);
    const canvas = host().querySelector('canvas');
    if (!canvas) throw new Error('No canvas');
    expect(canvas.getAttribute('role')).toBe('img');
    expect(canvas.getAttribute('aria-label')).toBe('Weekly sets');
  });

  it('redraws in place when its data changes', async () => {
    fixture.componentInstance.series.set([{ label: 'Sets', points: [5, 6] }]);
    await fixture.whenStable();

    expect(charts.length).toBe(1);
    expect(charts[0]?.updates.length).toBeGreaterThan(0);
    expect(lastData().datasets[0]?.data).toEqual([5, 6]);
  });

  it('redraws without animation below the full motion level', async () => {
    motionLevel.set('essential');
    await fixture.whenStable();

    expect(charts[0]?.updates.at(-1)).toBe('none');
    expect(charts[0]?.options).toMatchObject({ animation: false });
  });

  it('leaves a single series unnamed by a legend, and names two', async () => {
    expect(host().querySelector('.tls-chart__legend')).toBeNull();

    fixture.componentInstance.series.set([
      { label: 'Sets', points: [3, 4] },
      { label: 'Target', points: [4, 4] },
    ]);
    await fixture.whenStable();

    const labels = Array.from(host().querySelectorAll('.tls-chart__legend-item')).map((item) =>
      (item.textContent ?? '').trim(),
    );
    expect(labels).toEqual(['Sets', 'Target']);
  });

  it('hides a series from its legend entry, which says so', async () => {
    fixture.componentInstance.series.set([
      { label: 'Sets', points: [3, 4] },
      { label: 'Target', points: [4, 4] },
    ]);
    await fixture.whenStable();

    const target = host().querySelectorAll<HTMLButtonElement>('.tls-chart__legend-item')[1];
    if (!target) throw new Error('No legend entry for the second series');
    target.click();
    await fixture.whenStable();

    expect(target.getAttribute('aria-pressed')).toBe('false');
    expect(lastData().datasets[1]?.hidden).toBe(true);
  });

  it('holds its values in a table captioned with its name', () => {
    const caption = host().querySelector('caption');
    const cells = Array.from(host().querySelectorAll('tbody td')).map((cell) => cell.textContent);

    expect(caption?.textContent).toBe('Weekly sets');
    expect(cells).toEqual(['3', '4']);
  });

  it('releases the chart with the component', () => {
    fixture.destroy();

    expect(charts[0]?.destroyed).toBe(true);
  });

  it('keeps the dataset objects Chart.js tracks when it redraws, so nothing replays', async () => {
    const before = lastData().datasets[0];

    fixture.componentInstance.series.set([{ label: 'Sets', points: [7, 8] }]);
    await fixture.whenStable();

    expect(lastData().datasets[0]).toBe(before);
  });

  it('keeps a hidden series hidden by name when the series around it change', async () => {
    fixture.componentInstance.series.set([
      { label: 'Sets', points: [3, 4] },
      { label: 'Target', points: [4, 4] },
    ]);
    await fixture.whenStable();
    const target = host().querySelectorAll<HTMLButtonElement>('.tls-chart__legend-item')[1];
    if (!target) throw new Error('No legend entry for the second series');
    target.click();
    await fixture.whenStable();

    fixture.componentInstance.series.set([
      { label: 'Target', points: [4, 4] },
      { label: 'Sets', points: [3, 4] },
    ]);
    await fixture.whenStable();

    expect(lastData().datasets.map((dataset) => dataset.hidden)).toEqual([true, false]);
  });
});
