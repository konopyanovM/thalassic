import { Type } from '@angular/core';
import { TestBed } from '@angular/core/testing';
import { CHART_FACTORY } from '../config';
import { createFakeChartFactory, FakeChart } from './fake-chart-factory';

/** Renders a host component around one chart and answers with the chart it drew. */
export async function renderChart<THost>(host: Type<THost>): Promise<{ chart: FakeChart; element: HTMLElement }> {
  const fake = createFakeChartFactory();
  await TestBed.configureTestingModule({
    imports: [host],
    providers: [{ provide: CHART_FACTORY, useValue: fake.factory }],
  }).compileComponents();

  const fixture = TestBed.createComponent(host);
  await fixture.whenStable();
  const [chart] = fake.charts;
  if (!chart) throw new Error('No chart was drawn');
  return { chart, element: fixture.nativeElement };
}
