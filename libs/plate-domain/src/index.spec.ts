import * as api from './index';

describe('plate-domain public API', () => {
  it('exports only the intended runtime symbols', () => {
    expect(Object.keys(api).sort()).toEqual([
      'candidatesFor',
      'codeCountsByRegion1',
      'examplePlateForCode',
      'examplePlateForRegion1',
      'normalisePlateInput',
      'parsePlate',
      'stableExamplePlateForCode',
      'variantCountsForCode',
      'variantCountsForRegion1',
      'voivodeshipSlug',
      'warsawDistrictsForCode',
    ]);
  });
});
