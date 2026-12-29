import { barChartOption } from './bar-chart-option';

describe('barChartOption', () => {
  it('uses raw counts and dataMax for one series', () => {
    const option = barChartOption(
      [
        { name: 'A', counts: [8], label: '8' },
        { name: 'B', counts: [5], label: '5' },
      ],
      ['Codes'],
      'Inter',
    );

    expect(option.series).toEqual([
      expect.objectContaining({
        data: [8, 5],
        label: expect.objectContaining({ show: true }),
      }),
    ]);
    expect(option.xAxis).toEqual(expect.objectContaining({ max: 'dataMax' }));
  });

  it('normalises several series and shows the label only on the last', () => {
    const option = barChartOption(
      [
        { name: 'A', counts: [1, 3], label: '25%' },
        { name: 'B', counts: [4, 4], label: '50%' },
      ],
      ['Two', 'Three'],
      'Inter',
    );

    expect(option.series).toEqual([
      expect.objectContaining({
        data: [0.25, 0.5],
        label: expect.objectContaining({ show: false }),
      }),
      expect.objectContaining({
        data: [0.75, 0.5],
        label: expect.objectContaining({ show: true }),
      }),
    ]);
    expect(option.xAxis).toEqual(expect.objectContaining({ max: 1 }));
  });
});
