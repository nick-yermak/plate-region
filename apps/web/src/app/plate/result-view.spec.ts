import { county, voivodeship } from './plate.testing';
import { carPlate, resultPlateCode, resultView } from './result-view';

describe('resultPlateCode', () => {
  it('resolved → its code', () => {
    expect(resultPlateCode(resultView('VX12345', 'en'))).toBe('VX');
  });

  it('ambiguous with a powiat → its code', () => {
    expect(resultPlateCode(resultView('WOO1A', 'en'))).toBe('WO');
  });

  it('candidates with an answer → the normalised input that selected it', () => {
    expect(resultPlateCode(resultView('VX', 'en'))).toBe('VX');
  });

  it('candidates without an answer → undefined', () => {
    const view = resultView('GK', 'en');
    expect(view.kind).toBe('candidates');
    if (view.kind !== 'candidates') {
      throw new Error('expected candidates');
    }
    expect(view.link).toBeUndefined();
    expect(view.candidates.answer).toBeUndefined();
    expect(resultPlateCode(view)).toBeUndefined();
  });

  it('incomplete → GMB', () => {
    expect(resultPlateCode(resultView('GMB3837', 'en'))).toBe('GMB');
  });

  it('otherwise undefined', () => {
    expect(resultPlateCode(resultView('WA12', 'en'))).toBeUndefined();
    expect(resultPlateCode(resultView('2A12345', 'en'))).toBeUndefined();
  });
});

describe('carPlate', () => {
  it('DJA → DJA 5753V', () => {
    expect(carPlate('DJA', resultView('DJA', 'en'))).toEqual({
      text: 'DJA 5753V',
      isExample: true,
    });
  });

  it('VJA → VJA 836JF', () => {
    expect(carPlate('VJA', resultView('VJA', 'en'))).toEqual({
      text: 'VJA 836JF',
      isExample: true,
    });
  });

  it('g d → GD 16743', () => {
    expect(carPlate('g d', resultView('g d', 'en'))).toEqual({
      text: 'GD 16743',
      isExample: true,
    });
  });

  it('GK → GK', () => {
    expect(carPlate('GK', resultView('GK', 'en'))).toEqual({
      text: 'GK',
      isExample: false,
    });
  });

  it('GD 1 → GD 1', () => {
    expect(carPlate('GD 1', resultView('GD 1', 'en'))).toEqual({
      text: 'GD 1',
      isExample: false,
    });
  });

  it('dw-12345 → DW 12345', () => {
    expect(carPlate('dw-12345', resultView('dw-12345', 'en'))).toEqual({
      text: 'DW 12345',
      isExample: false,
    });
  });

  it('HA12345 → HA12345', () => {
    expect(carPlate('HA12345', resultView('HA12345', 'en'))).toEqual({
      text: 'HA12345',
      isExample: false,
    });
  });
});

describe('resultView', () => {
  it('resolved DW 12345 → city reading with DW anchor', () => {
    expect(resultView('DW 12345', 'en')).toEqual({
      kind: 'readings',
      heading: {
        key: 'county.heading.cityShared',
        params: { seat: 'Wrocław' },
      },
      noteKey: undefined,
      readings: [
        {
          captionKey: undefined,
          powiat: { name: county('DW').name, kindKey: 'plate.kind.city' },
          voivodeshipName: voivodeship('D').nameEn.value,
          types: {
            labelKey: 'plate.reading.type',
            plateTypes: ['ordinary'],
          },
          districts: undefined,
          link: { slug: 'dolnoslaskie', fragment: 'DW' },
        },
      ],
    });
  });

  it('resolved WW12345 → mazowieckie fragment WW', () => {
    const view = resultView('WW12345', 'en');
    expect(view.kind).toBe('readings');
    if (view.kind !== 'readings') {
      throw new Error('expected readings');
    }
    expect(view.readings[0].link).toEqual({
      slug: 'mazowieckie',
      fragment: 'WW',
    });
  });

  it('candidates WW → mazowieckie fragment WW', () => {
    const view = resultView('WW', 'en');
    expect(view.kind).toBe('candidates');
    if (view.kind !== 'candidates') {
      throw new Error('expected candidates');
    }
    expect(view.link).toEqual({ slug: 'mazowieckie', fragment: 'WW' });
  });

  it('region1-only WA12 → voivodeship heading and possible types', () => {
    expect(resultView('WA12', 'en')).toEqual({
      kind: 'readings',
      heading: {
        key: 'plate.heading.voivodeship',
        params: { name: voivodeship('W').nameEn.value },
      },
      noteKey: 'plate.notes.region1Only',
      readings: [
        {
          captionKey: undefined,
          powiat: undefined,
          voivodeshipName: voivodeship('W').nameEn.value,
          types: {
            labelKey: 'plate.reading.possibleTypes',
            plateTypes: ['ordinary', 'vintage', 'temporary'],
          },
          districts: undefined,
          link: { slug: 'mazowieckie', fragment: undefined },
        },
      ],
    });
  });

  it('ambiguous WOO1A → with-county and without-county readings', () => {
    expect(resultView('WOO1A', 'en')).toEqual({
      kind: 'readings',
      heading: {
        key: 'plate.heading.voivodeship',
        params: { name: voivodeship('W').nameEn.value },
      },
      noteKey: 'plate.notes.ambiguous',
      readings: [
        {
          captionKey: 'plate.reading.withCounty',
          powiat: { name: county('WO').name, kindKey: 'plate.kind.city' },
          voivodeshipName: voivodeship('W').nameEn.value,
          types: {
            labelKey: 'plate.reading.type',
            plateTypes: ['vintage'],
          },
          districts: undefined,
          link: { slug: 'mazowieckie', fragment: 'WO' },
        },
        {
          captionKey: 'plate.reading.withoutCounty',
          powiat: undefined,
          voivodeshipName: voivodeship('W').nameEn.value,
          types: {
            labelKey: 'plate.reading.type',
            plateTypes: ['individual'],
          },
          districts: undefined,
          link: { slug: 'mazowieckie', fragment: undefined },
        },
      ],
    });
  });

  it('region2-not-in-registry DA12345 → note and link without fragment', () => {
    expect(resultView('DA12345', 'en')).toEqual({
      kind: 'readings',
      heading: {
        key: 'plate.heading.voivodeship',
        params: { name: voivodeship('D').nameEn.value },
      },
      noteKey: 'plate.notes.region2NotInRegistry',
      readings: [
        {
          captionKey: undefined,
          powiat: undefined,
          voivodeshipName: voivodeship('D').nameEn.value,
          types: {
            labelKey: 'plate.reading.type',
            plateTypes: ['ordinary'],
          },
          districts: undefined,
          link: { slug: 'dolnoslaskie', fragment: undefined },
        },
      ],
    });
  });

  it('not-in-registry HA12345 → message', () => {
    expect(resultView('HA12345', 'en')).toEqual({
      kind: 'message',
      heading: { key: 'plate.messages.notInRegistry' },
    });
  });

  it.each([
    {
      input: 'UA 12345',
      key: 'plate.series.armedForces',
    },
    {
      input: 'HBA 12AA',
      key: 'plate.series.stateProtectionService',
    },
    {
      input: 'HPN 12AA',
      key: 'plate.series.police',
    },
    {
      input: 'HKA 12AA',
      key: 'plate.series.abwAw',
    },
    {
      input: 'HAA 12AA',
      key: 'plate.series.cba',
    },
    {
      input: 'HWA 12AA',
      key: 'plate.series.borderGuard',
    },
    {
      input: 'HCA 12AA',
      key: 'plate.series.customsAndTaxService',
    },
    {
      input: 'HMA 12AA',
      key: 'plate.series.skwSww',
    },
  ])('not-in-registry $input → $key', ({ input, key }) => {
    expect(resultView(input, 'en')).toEqual({
      kind: 'message',
      heading: { key },
    });
  });

  it('invalid-characters DW 1234Q → characters param', () => {
    expect(resultView('DW 1234Q', 'en')).toEqual({
      kind: 'message',
      heading: {
        key: 'plate.messages.invalidCharacters',
        params: { characters: 'Q' },
      },
    });
  });

  it('no-matching-format 2A12345 → message', () => {
    expect(resultView('2A12345', 'en')).toEqual({
      kind: 'message',
      heading: { key: 'plate.messages.noMatchingFormat' },
    });
  });

  it('empty separator-only input → message', () => {
    expect(resultView(' -. ', 'en')).toEqual({
      kind: 'message',
      heading: { key: 'plate.messages.empty' },
    });
  });

  it('resolved VX12345 → city reading with VX anchor', () => {
    expect(resultView('VX12345', 'en')).toEqual({
      kind: 'readings',
      heading: {
        key: 'county.heading.cityShared',
        params: { seat: 'Wrocław' },
      },
      noteKey: undefined,
      readings: [
        {
          captionKey: undefined,
          powiat: { name: county('VX').name, kindKey: 'plate.kind.city' },
          voivodeshipName: voivodeship('D').nameEn.value,
          types: {
            labelKey: 'plate.reading.type',
            plateTypes: ['ordinary'],
          },
          districts: undefined,
          link: { slug: 'dolnoslaskie', fragment: 'VX' },
        },
      ],
    });
  });

  it('region1-only WA12 in PL → Polish voivodeship name', () => {
    expect(resultView('WA12', 'pl')).toEqual({
      kind: 'readings',
      heading: {
        key: 'plate.heading.voivodeship',
        params: { name: voivodeship('W').name },
      },
      noteKey: 'plate.notes.region1Only',
      readings: [
        {
          captionKey: undefined,
          powiat: undefined,
          voivodeshipName: voivodeship('W').name,
          types: {
            labelKey: 'plate.reading.possibleTypes',
            plateTypes: ['ordinary', 'vintage', 'temporary'],
          },
          districts: undefined,
          link: { slug: 'mazowieckie', fragment: undefined },
        },
      ],
    });
  });

  it('candidates GD → city answer with link and others', () => {
    expect(resultView('GD', 'en')).toEqual({
      kind: 'candidates',
      heading: {
        key: 'county.heading.city',
        params: { seat: 'Gdańsk' },
      },
      candidates: expect.objectContaining({
        answer: expect.objectContaining({
          codes: ['GD'],
          region2: expect.objectContaining({ name: county('GD').name }),
        }),
        counties: [
          expect.objectContaining({
            codes: ['GDA'],
            region2: expect.objectContaining({ name: county('GDA').name }),
          }),
        ],
      }),
      link: { slug: 'pomorskie', fragment: 'GD' },
    });
  });

  it('candidates GDA → land answer listing GD', () => {
    const view = resultView('GDA', 'en');
    expect(view.kind).toBe('candidates');
    if (view.kind !== 'candidates') {
      throw new Error('expected candidates');
    }
    expect(view.heading).toEqual({
      key: 'county.heading.land',
      params: { seat: 'Pruszcz Gdański', name: county('GDA').name },
    });
    expect(view.link).toEqual({ slug: 'pomorskie', fragment: 'GDA' });
    expect(view.candidates.counties.map((entry) => entry.codes)).toEqual([
      ['GD'],
    ]);
  });

  it('candidates VX → answer without counties, VX link', () => {
    const view = resultView('VX', 'en');
    expect(view.kind).toBe('candidates');
    if (view.kind !== 'candidates') {
      throw new Error('expected candidates');
    }
    expect(view.heading).toEqual({
      key: 'county.heading.cityShared',
      params: { seat: 'Wrocław' },
    });
    expect(view.candidates.counties).toEqual([]);
    expect(view.candidates.withoutRegion2).toBe(true);
    expect(view.link).toEqual({ slug: 'dolnoslaskie', fragment: 'VX' });
  });

  it('candidates GK → voivodeship heading, three counties, no link', () => {
    const view = resultView('GK', 'en');
    expect(view.kind).toBe('candidates');
    if (view.kind !== 'candidates') {
      throw new Error('expected candidates');
    }
    expect(view.heading).toEqual({
      key: 'plate.heading.voivodeship',
      params: { name: voivodeship('G').nameEn.value },
    });
    expect(view.candidates.answer).toBeUndefined();
    expect(view.candidates.counties).toHaveLength(3);
    expect(view.link).toBeUndefined();
  });

  it('incomplete GMB3837 → malborski reading without types', () => {
    expect(resultView('GMB3837', 'en')).toEqual({
      kind: 'incomplete',
      heading: {
        key: 'county.heading.land',
        params: { seat: 'Malbork', name: county('GMB').name },
      },
      noteKey: 'plate.notes.incomplete',
      reading: {
        captionKey: undefined,
        powiat: { name: county('GMB').name, kindKey: 'plate.kind.land' },
        voivodeshipName: voivodeship('G').nameEn.value,
        types: undefined,
        districts: undefined,
        link: { slug: 'pomorskie', fragment: 'GMB' },
      },
      withoutRegion2: false,
      notInRegistry: false,
    });
  });

  it('candidates GMB → answer', () => {
    const view = resultView('GMB', 'en');
    expect(view.kind).toBe('candidates');
    if (view.kind !== 'candidates') {
      throw new Error('expected candidates');
    }
    expect(view.candidates.answer).toEqual(
      expect.objectContaining({
        codes: ['GMB'],
        region2: expect.objectContaining({ name: county('GMB').name }),
      }),
    );
  });

  it('candidates NEL → answer', () => {
    const view = resultView('NEL', 'en');
    expect(view.kind).toBe('candidates');
    if (view.kind !== 'candidates') {
      throw new Error('expected candidates');
    }
    expect(view.candidates.answer).toEqual(
      expect.objectContaining({
        codes: ['NEL'],
        region2: expect.objectContaining({ name: county('NEL').name }),
      }),
    );
  });

  it('incomplete GD 1 → Gdańsk reading without types', () => {
    const view = resultView('GD 1', 'en');
    expect(view.kind).toBe('incomplete');
    if (view.kind !== 'incomplete') {
      throw new Error('expected incomplete');
    }
    expect(view.heading).toEqual({
      key: 'county.heading.city',
      params: { seat: 'Gdańsk' },
    });
    expect(view.reading.types).toBeUndefined();
    expect(view.reading.link).toEqual({ slug: 'pomorskie', fragment: 'GD' });
  });

  it('incomplete DWR1234 → one county reading without types', () => {
    const view = resultView('DWR1234', 'en');
    expect(view.kind).toBe('incomplete');
    if (view.kind !== 'incomplete') {
      throw new Error('expected incomplete');
    }
    expect(view.heading).toEqual({
      key: 'county.heading.landShared',
      params: { seat: 'Wrocław' },
    });
    expect(view.reading.types).toBeUndefined();
    expect(view.reading.link).toEqual({
      slug: 'dolnoslaskie',
      fragment: 'DWR',
    });
  });

  it('incomplete GW → withoutRegion2', () => {
    const view = resultView('GW', 'en');
    expect(view.kind).toBe('incomplete');
    if (view.kind !== 'incomplete') {
      throw new Error('expected incomplete');
    }
    expect(view.withoutRegion2).toBe(true);
  });

  it('resolved WE 12345 → heading with Mokotów and reading districts', () => {
    const view = resultView('WE 12345', 'en');
    expect(view.kind).toBe('readings');
    if (view.kind !== 'readings') {
      throw new Error('expected readings');
    }
    expect(view.heading).toEqual({
      key: 'county.heading.cityWithDistrict',
      params: { seat: 'Warszawa', district: 'Mokotów' },
    });
    expect(view.readings[0].districts).toEqual(['Mokotów']);
  });

  it('resolved WW 12345 → Warszawa heading and three districts', () => {
    const view = resultView('WW 12345', 'en');
    expect(view.kind).toBe('readings');
    if (view.kind !== 'readings') {
      throw new Error('expected readings');
    }
    expect(view.heading).toEqual({
      key: 'county.heading.city',
      params: { seat: 'Warszawa' },
    });
    expect(view.readings[0].districts).toEqual([
      'Rembertów',
      'Wilanów',
      'Włochy',
    ]);
  });

  it('resolved DW 12345 → districts undefined', () => {
    const view = resultView('DW 12345', 'en');
    expect(view.kind).toBe('readings');
    if (view.kind !== 'readings') {
      throw new Error('expected readings');
    }
    expect(view.readings[0].districts).toBeUndefined();
  });

  it('ambiguous WIIKK12 → with-county Śródmieście, without-county undefined', () => {
    const view = resultView('WIIKK12', 'en');
    expect(view.kind).toBe('readings');
    if (view.kind !== 'readings') {
      throw new Error('expected readings');
    }
    expect(view.readings.length).toBe(2);
    if (view.readings.length !== 2) {
      throw new Error('expected two readings');
    }
    expect(view.readings[0].districts).toEqual(['Śródmieście']);
    expect(view.readings[1].districts).toBeUndefined();
  });
});
