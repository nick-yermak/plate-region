import { countCodeRows } from '../shared/codes/code-rows';
import { registryRows, searchRegistryRows } from './registry-search';

function joinedCodes(
  rows: readonly { readonly codes: readonly string[] }[],
): string[] {
  return rows.map((row) => row.codes.join(','));
}

describe('registryRows', () => {
  it('has 394 rows, 689 codes and 380 counties', () => {
    const { countyCount, codeCount } = countCodeRows(registryRows);
    expect(registryRows).toHaveLength(394);
    expect(codeCount).toBe(689);
    expect(countyCount).toBe(380);
  });
});

describe('searchRegistryRows', () => {
  it.each(['', 'powiat'] as const)('%s → 394 rows', (query) => {
    expect(searchRegistryRows(query)).toHaveLength(394);
  });

  it.each(['nowy sacz', 'NOWY SĄCZ'] as const)(
    '%s → KN,JN and KNS,JNS',
    (query) => {
      expect(joinedCodes(searchRegistryRows(query))).toEqual([
        'KN,JN',
        'KNS,JNS',
      ]);
    },
  );

  it.each(['lodz', 'Łódź'] as const)('%s → EL,ED and ELW', (query) => {
    expect(joinedCodes(searchRegistryRows(query))).toEqual(['EL,ED', 'ELW']);
  });

  it('el → codes starting with EL, and the Elbląg and Ełk counties', () => {
    expect(joinedCodes(searchRegistryRows('el'))).toEqual([
      'EL,ED',
      'ELA',
      'ELE',
      'ELC',
      'ELW',
      'NE',
      'NEB',
      'NEL',
    ]);
  });

  it.each(['powiat świdnicki', 'świdnicki county'] as const)(
    '%s → DSW,VSW and LSW',
    (query) => {
      expect(joinedCodes(searchRegistryRows(query))).toEqual([
        'DSW,VSW',
        'LSW',
      ]);
    },
  );

  it('wilanow → WW,AW', () => {
    expect(joinedCodes(searchRegistryRows('wilanow'))).toEqual(['WW,AW']);
  });

  it('acz → no rows because matching is the start of a word', () => {
    expect(joinedCodes(searchRegistryRows('acz'))).toEqual([]);
  });

  it.each(['ww 4pn15', 'zzz'] as const)('%s → no rows', (query) => {
    expect(joinedCodes(searchRegistryRows(query))).toEqual([]);
  });
});
