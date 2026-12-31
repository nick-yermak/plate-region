import {
  countyMapLoaders,
  loadCountryMap,
  loadWarsawDistrictMap,
  registry,
  type CountryMap,
  type Region1,
  type Region2,
} from '@plate-region/plate-data';

import type { MapView } from './map.types';
import { voivodeshipDialogMapView } from './dialog-map-view';
import { countryMapView, voivodeshipMapView, warsawMapView } from './map-view';
import {
  boxesOverlap,
  COUNTRY_NARROW,
  COUNTRY_WIDE,
  seatLabelBox,
} from './seat-labels';

function region1ByLetter(letter: string): Region1 {
  const found = registry.region1.find((region) => region.letters[0] === letter);
  if (found === undefined) {
    throw new Error(`no region1 with letter ${letter}`);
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

function region2ByCode(code: string): Region2 {
  const found = registry.region2.find(
    (region) => `${region.region1Letter}${region.suffixes[0]}` === code,
  );
  if (found === undefined) {
    throw new Error(`no region2 ${code}`);
  }
  return found;
}

function countryViewFor(
  map: CountryMap,
  filled: Region2,
): { view: MapView; selectedCode: string } {
  const selectedCode = `${filled.region1Letter}${filled.suffixes[0]}`;
  return {
    view: countryMapView(map, 'en', {
      region1: region1ByLetter(filled.region1Letter),
      filled,
    }),
    selectedCode,
  };
}

describe('map-view', () => {
  it('labels 248 of the 380 counties', async () => {
    const expected: Record<string, number> = {
      D: 17,
      C: 17,
      L: 18,
      F: 12,
      E: 19,
      K: 20,
      W: 10,
      O: 11,
      R: 19,
      B: 14,
      G: 17,
      S: 13,
      T: 14,
      N: 17,
      P: 11,
      Z: 19,
    };
    const actual: Record<string, number> = {};
    for (const [letter, load] of Object.entries(countyMapLoaders)) {
      const map = await load();
      const view = voivodeshipMapView(
        map,
        region1ByLetter(letter),
        undefined,
        'en',
      );
      actual[letter] = view.areas.filter((area) => area.label.visible).length;
    }
    expect(actual).toEqual(expected);
  });

  it('labels all 18 Warsaw districts with their W codes', async () => {
    const map = await loadWarsawDistrictMap();
    const view = warsawMapView(map, region1ByLetter('W'), ['Mokotów'], 'en');
    expect(view.areas.filter((area) => area.label.visible)).toHaveLength(18);
    expect(view.areas.find((area) => area.id === 'Mokotów')?.label.text).toBe(
      'WE',
    );
    expect(view.areas.find((area) => area.id === 'Wilanów')?.label.text).toBe(
      'WW',
    );
    expect(view.areas.find((area) => area.id === 'Żoliborz')?.label.text).toBe(
      'WX',
    );
  });

  it('fills only Wrocław on the Lower Silesian map', async () => {
    const map = await countyMapLoaders['D']();
    const view = voivodeshipMapView(
      map,
      region1ByLetter('D'),
      region2ByName('Wrocław', 'D'),
      'en',
    );
    expect(
      view.areas.filter((area) => area.filled).map((area) => area.id),
    ).toEqual(['DW']);
  });

  it('gives Wrocław its codes, heading and table link', async () => {
    const map = await countyMapLoaders['D']();
    const view = voivodeshipMapView(
      map,
      region1ByLetter('D'),
      region2ByName('Wrocław', 'D'),
      'en',
    );
    const area = view.areas.find((entry) => entry.id === 'DW');
    expect(area?.codes).toEqual(['DW', 'DX', 'VW', 'VX']);
    expect(area?.heading).toEqual({
      key: 'county.heading.cityShared',
      params: { seat: 'Wrocław' },
    });
    expect(area?.link).toEqual({ slug: 'dolnoslaskie', fragment: 'DW' });
  });

  it('names the voivodeship and the filled county in the aria label', async () => {
    const map = await countyMapLoaders['D']();
    const filled = region2ByName('Wrocław', 'D');
    const region1 = region1ByLetter('D');
    expect(voivodeshipMapView(map, region1, filled, 'en').ariaLabel).toEqual({
      key: 'map.aria.city',
      params: { voivodeship: 'Lower Silesian', name: 'Wrocław' },
    });
    expect(voivodeshipMapView(map, region1, filled, 'pl').ariaLabel).toEqual({
      key: 'map.aria.city',
      params: { voivodeship: 'dolnośląskie', name: 'Wrocław' },
    });
  });

  it('names only the voivodeship without a filled county', async () => {
    const map = await countyMapLoaders['D']();
    expect(
      voivodeshipMapView(map, region1ByLetter('D'), undefined, 'en').ariaLabel,
    ).toEqual({
      key: 'map.aria.voivodeship',
      params: { voivodeship: 'Lower Silesian' },
    });
  });

  it('uses the land key for a land county', async () => {
    const map = await countyMapLoaders['C']();
    const view = voivodeshipMapView(
      map,
      region1ByLetter('C'),
      region2ByName('golubsko-dobrzyński', 'C'),
      'en',
    );
    expect(view.ariaLabel).toEqual({
      key: 'map.aria.land',
      params: {
        voivodeship: 'Kuyavian-Pomeranian',
        name: 'golubsko-dobrzyński',
      },
    });
  });

  it('gives Mokotów its W and A codes and the district heading', async () => {
    const map = await loadWarsawDistrictMap();
    const view = warsawMapView(map, region1ByLetter('W'), ['Mokotów'], 'en');
    const area = view.areas.find((entry) => entry.id === 'Mokotów');
    expect(area?.codes).toEqual(['WE', 'AE']);
    expect(area?.heading).toEqual({
      key: 'map.district',
      params: { name: 'Mokotów' },
    });
    expect(area?.link).toEqual({ slug: 'mazowieckie', fragment: 'WE' });
    expect(area?.filled).toBe(true);
    expect(view.ariaLabel).toEqual({
      key: 'map.aria.warsaw',
      params: { districts: 'Mokotów' },
    });
  });

  it('fills the three WW districts', async () => {
    const map = await loadWarsawDistrictMap();
    const view = warsawMapView(
      map,
      region1ByLetter('W'),
      ['Rembertów', 'Wilanów', 'Włochy'],
      'en',
    );
    expect(
      view.areas
        .filter((area) => area.filled)
        .map((area) => area.id)
        .sort(),
    ).toEqual(['Rembertów', 'Wilanów', 'Włochy'].sort());
  });

  it('keeps the label point as the label position', async () => {
    const map = await countyMapLoaders['D']();
    const view = voivodeshipMapView(map, region1ByLetter('D'), undefined, 'en');
    const area = view.areas.find((entry) => entry.id === 'DW');
    expect(area?.label.x).toBe(721.9);
    expect(area?.label.y).toBe(389.1);
  });

  describe('country map', () => {
    let map: CountryMap;

    beforeAll(async () => {
      map = await loadCountryMap();
    });

    it('country map tints the 30 Lower Silesian counties', () => {
      const view = countryMapView(map, 'en', {
        region1: region1ByLetter('D'),
        filled: region2ByName('Wrocław', 'D'),
      });
      expect(view.areas.filter((area) => area.tinted)).toHaveLength(30);
    });

    it('country map fills only Wrocław', () => {
      const view = countryMapView(map, 'en', {
        region1: region1ByLetter('D'),
        filled: region2ByName('Wrocław', 'D'),
      });
      expect(
        view.areas.filter((area) => area.filled).map((area) => area.id),
      ).toEqual(['DW']);
    });

    it('country map places seat tiers for Wrocław and the 18 capitals', () => {
      const view = countryMapView(map, 'en', {
        region1: region1ByLetter('D'),
        filled: region2ByName('Wrocław', 'D'),
      });
      const labelled = view.areas
        .filter(
          (area) =>
            area.label.tiers.narrow !== 'none' ||
            area.label.tiers.wide !== 'none',
        )
        .map((area) => area.id)
        .sort();
      expect(labelled).toEqual(
        [
          'DW',
          'CB',
          'CT',
          'LU',
          'FG',
          'FZ',
          'EL',
          'KR',
          'WA',
          'OP',
          'RZ',
          'BI',
          'GD',
          'SK',
          'TK',
          'NO',
          'PO',
          'ZS',
        ].sort(),
      );
      expect(view.areas.every((area) => area.label.visible === false)).toBe(
        true,
      );
    });

    it('country map places seat tiers for Kłodzko county and the 18 capitals', () => {
      const filled = registry.region2.find(
        (region) => region.region1Letter === 'D' && region.suffixes[0] === 'KL',
      );
      if (filled === undefined) {
        throw new Error('no DKL');
      }
      const view = countryMapView(map, 'en', {
        region1: region1ByLetter('D'),
        filled,
      });
      const labelled = view.areas
        .filter(
          (area) =>
            area.label.tiers.narrow !== 'none' ||
            area.label.tiers.wide !== 'none',
        )
        .map((area) => area.id)
        .sort();
      expect(labelled).toEqual(
        [
          'DW',
          'CB',
          'CT',
          'LU',
          'FG',
          'FZ',
          'EL',
          'KR',
          'WA',
          'OP',
          'RZ',
          'BI',
          'GD',
          'SK',
          'TK',
          'NO',
          'PO',
          'ZS',
          'DKL',
        ].sort(),
      );
    });

    it('country map keeps a seat tier for DDZ when it is selected', () => {
      const filled = registry.region2.find(
        (region) => region.region1Letter === 'D' && region.suffixes[0] === 'DZ',
      );
      if (filled === undefined) {
        throw new Error('no DDZ');
      }
      const view = countryMapView(map, 'en', {
        region1: region1ByLetter('D'),
        filled,
      });
      const ddz = view.areas.find((area) => area.id === 'DDZ');
      expect(ddz?.label.tiers.narrow).not.toBe('none');
      expect(ddz?.label.tiers.wide).not.toBe('none');
    });

    it('country map names the county and the voivodeship in the aria label', () => {
      expect(
        countryMapView(map, 'en', {
          region1: region1ByLetter('D'),
          filled: region2ByName('Wrocław', 'D'),
        }).ariaLabel,
      ).toEqual({
        key: 'map.aria.countryCity',
        params: { name: 'Wrocław', voivodeship: 'Lower Silesian' },
      });
    });

    it('country map names only the voivodeship without a county', () => {
      expect(
        countryMapView(map, 'en', {
          region1: region1ByLetter('D'),
          filled: undefined,
        }).ariaLabel,
      ).toEqual({
        key: 'map.aria.country',
        params: { voivodeship: 'Lower Silesian' },
      });
    });

    it('country map links a county to its own voivodeship table', () => {
      const view = countryMapView(map, 'en', {
        region1: region1ByLetter('D'),
        filled: region2ByName('Wrocław', 'D'),
      });
      expect(view.areas.find((area) => area.id === 'KR')?.link).toEqual({
        slug: 'malopolskie',
        fragment: 'KR',
      });
    });

    it('country map draws the borders without neighbours', () => {
      const view = countryMapView(map, 'en', {
        region1: region1ByLetter('D'),
        filled: region2ByName('Wrocław', 'D'),
      });
      expect(view.borders).toBe(
        map.voivodeships.map((row) => row.path).join(''),
      );
      expect(view.outline).toBeUndefined();
      expect(view.neighbours).toEqual([]);
      expect(view.labelHalo).toBe(true);
    });

    it('country map uses seat labels with no wide-only capitals', () => {
      const view = countryMapView(map, 'en', {
        region1: region1ByLetter('D'),
        filled: region2ByName('Wrocław', 'D'),
      });
      const dw = view.areas.find((area) => area.id === 'DW');
      expect(dw?.label.text).toBe('Wrocław (DW)');
      expect(dw?.label.codeText).toBe('DW');
      expect(dw?.label.tiers.narrow).not.toBe('none');
      expect(view.dots).toBe(true);
      expect(
        view.areas
          .filter((area) => area.label.visible)
          .every((area) => area.label.wideOnly === false),
      ).toBe(true);
    });

    it('country map without a selection highlights nothing', () => {
      const view = countryMapView(map, 'en');
      expect(view.areas).toHaveLength(380);
      expect(view.areas.some((area) => area.tinted || area.filled)).toBe(false);
      expect(view.marker).toBeUndefined();
      expect(view.voivodeshipButton).toBeUndefined();
      expect(view.ariaLabel).toEqual({ key: 'map.aria.countryPlain' });
    });

    it('country map without a selection marks and labels the 18 capitals', () => {
      const view = countryMapView(map, 'en');
      expect(view.capitalMarkers).toHaveLength(18);
      const labelsFor = (tier: 'narrow' | 'wide'): string[] =>
        view.areas
          .flatMap((area) => {
            const visibility = area.label.tiers[tier];
            if (visibility === 'full') {
              return [area.label.text];
            }
            if (visibility === 'code') {
              return [area.label.codeText];
            }
            return [];
          })
          .sort();
      expect(labelsFor('wide')).toEqual([
        'Białystok (BI)',
        'Bydgoszcz (CB)',
        'Gdańsk (GD)',
        'Gorzów Wielkopolski (FG)',
        'Katowice (SK)',
        'Kielce (TK)',
        'Kraków (KR)',
        'Lublin (LU)',
        'Olsztyn (NO)',
        'Opole (OP)',
        'Poznań (PO)',
        'Rzeszów (RZ)',
        'Szczecin (ZS)',
        'Toruń (CT)',
        'Warszawa (WA)',
        'Wrocław (DW)',
        'Zielona Góra (FZ)',
        'Łódź (EL)',
      ]);
      expect(labelsFor('narrow')).toEqual([
        'Białystok (BI)',
        'Bydgoszcz (CB)',
        'FG',
        'FZ',
        'Gdańsk (GD)',
        'Katowice (SK)',
        'Kielce (TK)',
        'Kraków (KR)',
        'Lublin (LU)',
        'Olsztyn (NO)',
        'Opole (OP)',
        'Poznań (PO)',
        'Rzeszów (RZ)',
        'Szczecin (ZS)',
        'Toruń (CT)',
        'Warszawa (WA)',
        'Wrocław (DW)',
        'Łódź (EL)',
      ]);
    });

    it('country map marks capitals and keeps the selected ring only on the selection', () => {
      const withCounty = countryMapView(map, 'en', {
        region1: region1ByLetter('D'),
        filled: region2ByName('Wrocław', 'D'),
      });
      expect(withCounty.marker).toEqual({ x: 295, y: 592 });
      expect(withCounty.capitalMarkers?.length).toBe(17);
      expect(
        withCounty.capitalMarkers?.some((m) => m.x === 295 && m.y === 592),
      ).toBe(false);
      const land = countryMapView(map, 'en', {
        region1: region1ByLetter('D'),
        filled: region2ByName('kłodzki', 'D'),
      });
      expect(land.capitalMarkers?.length).toBe(18);
      expect(
        countryMapView(map, 'en', {
          region1: region1ByLetter('D'),
          filled: undefined,
        }).marker,
      ).toBeUndefined();
    });

    it.each([
      {
        tier: 'narrow' as const,
        capitals: { full: 5811, code: 1011, none: 0 },
        selected: { full: 278, code: 94, forced: 8 },
      },
      {
        tier: 'wide' as const,
        capitals: { full: 6752, code: 70, none: 0 },
        selected: { full: 373, code: 7, forced: 0 },
      },
    ])(
      'country map labels every capital whatever county is selected ($tier)',
      ({ tier, capitals, selected }) => {
        const capitalIds = new Set(
          map.capitals.map((c) => `${c.region1Letter}${c.firstSuffix}`),
        );
        let capitalsFull = 0;
        let capitalsCode = 0;
        let capitalsNone = 0;
        let selectedFull = 0;
        let selectedCodeCount = 0;
        let selectedForced = 0;
        for (const region2 of registry.region2) {
          const { view, selectedCode } = countryViewFor(map, region2);
          const selectedArea = view.areas.find(
            (area) => area.id === selectedCode,
          );
          if (selectedArea === undefined) {
            throw new Error(`no selected area ${selectedCode}`);
          }
          if (selectedArea.label.forced[tier]) {
            selectedForced += 1;
          } else if (selectedArea.label.tiers[tier] === 'full') {
            selectedFull += 1;
          } else if (selectedArea.label.tiers[tier] === 'code') {
            selectedCodeCount += 1;
          }
          for (const id of capitalIds) {
            if (id === selectedCode) {
              continue;
            }
            const area = view.areas.find((entry) => entry.id === id);
            if (area === undefined) {
              throw new Error(`no capital ${id}`);
            }
            if (area.label.tiers[tier] === 'full') {
              capitalsFull += 1;
            } else if (area.label.tiers[tier] === 'code') {
              capitalsCode += 1;
            } else {
              capitalsNone += 1;
            }
          }
        }
        expect({
          capitals: {
            full: capitalsFull,
            code: capitalsCode,
            none: capitalsNone,
          },
          selected: {
            full: selectedFull,
            code: selectedCodeCount,
            forced: selectedForced,
          },
        }).toEqual({ capitals, selected });
      },
    );

    it('country map keeps its labels off each other and off the markers', () => {
      const violations: string[] = [];
      const capitalIds = new Set(
        map.capitals.map((c) => `${c.region1Letter}${c.firstSuffix}`),
      );
      for (const region2 of registry.region2) {
        const { view, selectedCode } = countryViewFor(map, region2);
        for (const [tierName, tier] of [
          ['narrow', COUNTRY_NARROW],
          ['wide', COUNTRY_WIDE],
        ] as const) {
          const scale =
            tier.mapPx / Math.max(view.viewBox.width, view.viewBox.height);
          const markers: {
            id: string;
            box: ReturnType<typeof seatLabelBox>;
          }[] = [];
          if (view.marker !== undefined) {
            const cx = view.marker.x * scale;
            const cy = view.marker.y * scale;
            markers.push({
              id: selectedCode,
              box: {
                left: cx - 9,
                right: cx + 9,
                top: cy - 9,
                bottom: cy + 9,
              },
            });
          }
          for (const marker of view.capitalMarkers ?? []) {
            const area = view.areas.find(
              (entry) =>
                capitalIds.has(entry.id) &&
                entry.label.x === marker.x &&
                entry.label.y === marker.y,
            );
            const extent = marker.compact[tierName] ? 4 : 7;
            const cx = marker.x * scale;
            const cy = marker.y * scale;
            markers.push({
              id: area?.id ?? `${marker.x},${marker.y}`,
              box: {
                left: cx - extent,
                right: cx + extent,
                top: cy - extent,
                bottom: cy + extent,
              },
            });
          }
          const visible: {
            id: string;
            box: ReturnType<typeof seatLabelBox>;
          }[] = [];
          for (const area of view.areas) {
            const visibility = area.label.tiers[tierName];
            if (visibility === 'none' || area.label.forced[tierName]) {
              continue;
            }
            const text =
              visibility === 'full' ? area.label.text : area.label.codeText;
            const box = seatLabelBox(
              text,
              area.label.x * scale,
              area.label.y * scale,
              tier.fontPx,
              area.label.positions[tierName],
              area.label.markerExtents?.[tierName],
              area.label.slideDx[tierName],
            );
            for (const marker of markers) {
              if (marker.id === area.id) {
                continue;
              }
              if (boxesOverlap(box, marker.box)) {
                violations.push(
                  `${selectedCode}@${tierName} ${area.id} label overlaps marker ${marker.id}`,
                );
              }
            }
            for (const prior of visible) {
              if (boxesOverlap(box, prior.box)) {
                violations.push(
                  `${selectedCode}@${tierName} ${area.id} label overlaps label ${prior.id}`,
                );
              }
            }
            visible.push({ id: area.id, box });
          }
        }
      }
      expect(violations).toEqual([]);
    });

    it.each([
      ['SI', { x: 480, y: 714 }, 'SK', { narrow: true, wide: true }],
      ['GDA', { x: 446, y: 126 }, 'GD', { narrow: true, wide: true }],
      ['POZ', { x: 317, y: 397 }, 'PO', { narrow: true, wide: false }],
    ] as const)(
      'country map with %s selected puts the ring at %j and draws %s near it compact at %j',
      (code, ring, capital, compact) => {
        const { view } = countryViewFor(map, region2ByCode(code));
        expect(view.marker).toEqual(ring);
        const capitalArea = view.areas.find((area) => area.id === capital);
        const marker = view.capitalMarkers?.find(
          (entry) =>
            entry.x === capitalArea?.label.x &&
            entry.y === capitalArea?.label.y,
        );
        expect(marker?.compact).toEqual(compact);
      },
    );

    it('country map labels a land county seated in a city county with its code alone', () => {
      const { view } = countryViewFor(map, region2ByName('poznański', 'P'));
      expect(view.areas.find((area) => area.id === 'POZ')?.label.text).toBe(
        'POZ',
      );
    });
  });

  describe('voivodeshipDialogMapView', () => {
    it('puts a county at its seat and a county seated elsewhere at its label point', async () => {
      const map = await countyMapLoaders['G']();
      const view = voivodeshipDialogMapView(
        map,
        region1ByLetter('G'),
        undefined,
        undefined,
        'en',
      );
      const gda = view.areas.find((area) => area.id === 'GDA');
      const gsl = view.areas.find((area) => area.id === 'GSL');
      expect([
        gda?.label.x,
        gda?.label.y,
        gda?.label.codeOnly,
        gda?.label.positions.wide,
      ]).toEqual([645.3, 349.8, false, 'right']);
      expect([
        gsl?.label.x,
        gsl?.label.y,
        gsl?.label.codeOnly,
        gsl?.label.positions.wide,
      ]).toEqual([226.6, 177.1, true, 'center']);
    });
  });
});
