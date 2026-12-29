import type { ComposeOption } from 'echarts/core';
import type { BarSeriesOption } from 'echarts/charts';
import type {
  GridComponentOption,
  TooltipComponentOption,
} from 'echarts/components';

import type { ChartBar } from './charts.types';

export type BarChartOption = ComposeOption<
  BarSeriesOption | GridComponentOption | TooltipComponentOption
>;

// SVG renderer writes these custom properties as is, so a theme switch needs no redraw.
export const SERIES_COLORS = [
  'var(--pr-chart-accent)',
  'var(--pr-chart-muted)',
] as const;

export function barChartOption(
  bars: readonly ChartBar[],
  seriesNames: readonly string[],
  fontFamily: string,
): BarChartOption {
  const severalSeries = seriesNames.length > 1;
  return {
    animation: false,
    textStyle: { fontFamily },
    grid: {
      left: 0,
      right: 40,
      top: 0,
      bottom: 0,
      outerBoundsMode: 'same',
      outerBoundsContain: 'axisLabel',
    },
    tooltip: {
      trigger: 'axis',
      axisPointer: { type: 'none' },
      confine: true,
      backgroundColor: 'var(--pr-surface)',
      borderColor: 'var(--pr-border)',
      textStyle: { color: 'var(--pr-text)' },
    },
    xAxis: {
      type: 'value',
      show: false,
      max: severalSeries ? 1 : 'dataMax',
    },
    yAxis: {
      type: 'category',
      inverse: true,
      data: bars.map((bar) => bar.name),
      axisLine: { show: false },
      axisTick: { show: false },
      axisLabel: {
        color: 'var(--pr-text)',
        fontSize: 14,
        interval: 0,
      },
    },
    series: seriesNames.map((name, index) => ({
      type: 'bar',
      name,
      stack: 'bar',
      barWidth: '60%',
      emphasis: { disabled: true },
      itemStyle: {
        color: index === 0 ? SERIES_COLORS[0] : SERIES_COLORS[1],
        borderColor: 'var(--pr-surface)',
        borderWidth: 1,
      },
      label: {
        show: index === seriesNames.length - 1,
        position: 'right',
        color: 'var(--pr-text)',
        fontSize: 14,
        formatter: ({ dataIndex }) => bars[dataIndex].label,
      },
      tooltip: {
        valueFormatter: (_, dataIndex) => String(bars[dataIndex].counts[index]),
      },
      data: bars.map((bar) => {
        const count = bar.counts[index] ?? 0;
        if (!severalSeries) {
          return count;
        }
        const sum = bar.counts.reduce((total, value) => total + value, 0);
        return count / sum;
      }),
    })),
  };
}
