import { parsePlate } from '@plate-region/plate-domain';
import { countySeatsProvenance } from '@plate-region/plate-data';

import { COUNTY_SEATS_ACT, EXAMPLE_PLATE } from './about.constants';

describe('about constants', () => {
  it('parses the example plate as Kraków', () => {
    expect(parsePlate(EXAMPLE_PLATE)).toMatchObject({
      status: 'resolved',
      code: 'KR',
      region1: { name: 'małopolskie', letters: ['K', 'J'] },
      region2: { name: 'Kraków' },
    });
  });

  it('parses KWA 12345 as Wadowice County', () => {
    expect(parsePlate('KWA 12345')).toMatchObject({
      status: 'resolved',
      code: 'KWA',
      region1: { name: 'małopolskie', letters: ['K', 'J'] },
      region2: { name: 'wadowicki' },
    });
  });

  it('pins the county-seat act in the provenance title', () => {
    expect(countySeatsProvenance.title).toContain(`(${COUNTY_SEATS_ACT})`);
  });
});
