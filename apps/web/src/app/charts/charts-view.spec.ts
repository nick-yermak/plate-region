import { chartsView } from './charts-view';

describe('chartsView', () => {
  it('totals county codes in Poland', () => {
    expect(chartsView('pl').totals).toEqual({
      codes: 689,
      two: 158,
      three: 531,
    });
  });

  it('sorts Polish code bars by total descending', () => {
    expect(
      chartsView('pl').codeBars.map((bar) => [bar.name, bar.counts, bar.label]),
    ).toEqual([
      ['mazowieckie', [124], '124'],
      ['śląskie', [86], '86'],
      ['wielkopolskie', [80], '80'],
      ['dolnośląskie', [64], '64'],
      ['podkarpackie', [54], '54'],
      ['małopolskie', [50], '50'],
      ['pomorskie', [46], '46'],
      ['kujawsko-pomorskie', [26], '26'],
      ['lubelskie', [25], '25'],
      ['łódzkie', [25], '25'],
      ['warmińsko-mazurskie', [25], '25'],
      ['zachodniopomorskie', [22], '22'],
      ['podlaskie', [18], '18'],
      ['świętokrzyskie', [17], '17'],
      ['lubuskie', [14], '14'],
      ['opolskie', [13], '13'],
    ]);
  });

  it('sorts Polish share bars by two-character share descending', () => {
    const shareBars = chartsView('pl').shareBars;
    expect(
      shareBars.slice(0, 4).map((bar) => [bar.name, bar.counts, bar.label]),
    ).toEqual([
      ['śląskie', [34, 52], '40%'],
      ['mazowieckie', [48, 76], '39%'],
      ['opolskie', [3, 10], '23%'],
      ['wielkopolskie', [18, 62], '23%'],
    ]);
    expect(shareBars.at(-1)).toEqual({
      name: 'świętokrzyskie',
      counts: [1, 16],
      label: '6%',
    });
  });

  it('lists English rows with the first Masovian entry', () => {
    const rows = chartsView('en').rows;
    expect(rows).toHaveLength(16);
    expect(rows[0]).toEqual({
      name: 'Masovian',
      codes: 124,
      twoCharacter: 48,
      twoCharacterShare: '39%',
    });
  });
});
