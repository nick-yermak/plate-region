import { SVGRenderer } from 'echarts/renderers';
import { BarChart as BarSeries } from 'echarts/charts';
import { init, use, type EChartsType } from 'echarts/core';
import { GridComponent, TooltipComponent } from 'echarts/components';
import {
  afterRenderEffect,
  Component,
  DestroyRef,
  ElementRef,
  inject,
  input,
  viewChild,
} from '@angular/core';

import type { ChartBar } from '../charts.types';
import { barChartOption, SERIES_COLORS } from '../bar-chart-option';

use([BarSeries, GridComponent, SVGRenderer, TooltipComponent]);

@Component({
  selector: 'app-bar-chart',
  imports: [],
  templateUrl: './bar-chart.html',
  styleUrl: './bar-chart.less',
})
export class BarChart {
  private readonly destroyRef = inject(DestroyRef);

  readonly bars = input.required<readonly ChartBar[]>();
  readonly seriesNames = input.required<readonly string[]>();
  readonly label = input.required<string>();

  protected readonly seriesColors = SERIES_COLORS;

  private readonly plot = viewChild.required<ElementRef<HTMLElement>>('plot');

  private chart: EChartsType | undefined;
  private resizeObserver: ResizeObserver | undefined;

  constructor() {
    afterRenderEffect(() => {
      const element = this.plot().nativeElement;
      if (this.chart === undefined) {
        this.chart = init(element, undefined, { renderer: 'svg' });
        this.resizeObserver = new ResizeObserver(() => {
          this.chart?.resize();
        });
        this.resizeObserver.observe(element);
      }
      this.chart.setOption(
        barChartOption(
          this.bars(),
          this.seriesNames(),
          getComputedStyle(element).fontFamily,
        ),
      );
    });

    this.destroyRef.onDestroy(() => {
      this.resizeObserver?.disconnect();
      this.chart?.dispose();
    });
  }
}
