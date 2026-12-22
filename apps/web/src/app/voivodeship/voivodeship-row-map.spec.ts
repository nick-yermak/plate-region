import { voivodeshipView } from './voivodeship-view';
import { voivodeshipRowMapTarget } from './voivodeship-row-map';

function foundView(slug: string) {
  const view = voivodeshipView(slug);
  if (view.status !== 'found') {
    throw new Error(`expected found view for ${slug}`);
  }
  return view;
}

describe('voivodeshipRowMapTarget', () => {
  it('maps DW to a voivodeship target filled with Wrocław', () => {
    const view = foundView('dolnoslaskie');
    const row = view.rows.find((entry) => entry.codes[0] === 'DW');
    if (row === undefined) {
      throw new Error('no DW row');
    }
    expect(voivodeshipRowMapTarget(view.region1, row)).toEqual({
      kind: 'voivodeship',
      region1: view.region1,
      filled: row.region2,
    });
    expect(row.region2.name).toBe('Wrocław');
    expect(row.region2.kind).toBe('city');
  });

  it('maps WW to a Warsaw target with Rembertów, Wilanów and Włochy', () => {
    const view = foundView('mazowieckie');
    const row = view.rows.find((entry) => entry.codes[0] === 'WW');
    if (row === undefined) {
      throw new Error('no WW row');
    }
    expect(voivodeshipRowMapTarget(view.region1, row)).toEqual({
      kind: 'warsaw',
      region1: view.region1,
      districts: ['Rembertów', 'Wilanów', 'Włochy'],
      filled: row.region2,
    });
  });
});
