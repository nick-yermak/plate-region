import { registry, type Region1, type Region2 } from '@plate-region/plate-data';

import { targetAreaId } from './dialog-map';
import type { MapTarget } from './dialog-map.types';

function region1ByLetter(letter: string): Region1 {
  const found = registry.region1.find((region) => region.letters[0] === letter);
  if (found === undefined) {
    throw new Error(`no region1 ${letter}`);
  }
  return found;
}

function region2ByName(name: string, region1Letter: string): Region2 {
  const found = registry.region2.find(
    (region) => region.name === name && region.region1Letter === region1Letter,
  );
  if (found === undefined) {
    throw new Error(`no region2 ${name} under ${region1Letter}`);
  }
  return found;
}

describe('targetAreaId', () => {
  it('gives GMB for malborski', () => {
    const target: MapTarget = {
      kind: 'voivodeship',
      region1: region1ByLetter('G'),
      filled: region2ByName('malborski', 'G'),
    };
    expect(targetAreaId(target)).toBe('GMB');
  });

  it('gives Rembertów for the WW target', () => {
    const target: MapTarget = {
      kind: 'warsaw',
      region1: region1ByLetter('W'),
      districts: ['Rembertów', 'Wilanów', 'Włochy'],
      filled: region2ByName('m.st. Warszawa', 'W'),
    };
    expect(targetAreaId(target)).toBe('Rembertów');
  });

  it('gives undefined without filled', () => {
    const target: MapTarget = {
      kind: 'voivodeship',
      region1: region1ByLetter('G'),
      filled: undefined,
    };
    expect(targetAreaId(target)).toBeUndefined();
  });
});
