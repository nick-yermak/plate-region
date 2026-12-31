import {
  countyMapLoaders,
  countySeat,
  fullCodes,
  loadCountryMap,
  loadWarsawDistrictMap,
  registry,
  warsawDistricts,
  type CountyMap,
  type MapViewBox,
  type Region1,
  type WarsawDistrictMap,
} from '@plate-region/plate-data';

import {
  boxesOverlap,
  NARROW,
  placeSeatLabels,
  seatDotBox,
  seatLabelBox,
  WIDE,
  type SeatLabelArea,
  type SeatLabelPlacement,
  type SeatLabelPosition,
  type SeatLabelTier,
  type SeatLabelTierConfig,
} from './seat-labels';

function region1ByLetter(letter: string): Region1 {
  const found = registry.region1.find((region) => region.letters[0] === letter);
  if (found === undefined) {
    throw new Error(`no region1 ${letter}`);
  }
  return found;
}

function visibleText(
  area: SeatLabelArea,
  tier: SeatLabelTier,
): string | undefined {
  if (tier === 'full') {
    return area.fullText;
  }
  if (tier === 'code') {
    return area.codeText;
  }
  return undefined;
}

function overlapViolations(
  areas: readonly SeatLabelArea[],
  viewBox: MapViewBox,
  tier: SeatLabelTierConfig,
  placement: ReadonlyMap<string, SeatLabelPlacement>,
): string[] {
  const scale = tier.mapPx / Math.max(viewBox.width, viewBox.height);
  const visible: { id: string; box: ReturnType<typeof seatLabelBox> }[] = [];
  const violations: string[] = [];
  for (const area of areas) {
    const placed = placement.get(area.id) ?? {
      tier: 'none',
      position: 'above',
      forced: false,
      slideDx: 0,
    };
    const text = visibleText(area, placed.tier);
    if (text === undefined) {
      continue;
    }
    const box = seatLabelBox(
      text,
      area.x * scale,
      area.y * scale,
      tier.fontPx,
      placed.position,
      area.markerExtent,
      placed.slideDx,
    );
    // Only a forced selected code may meet a foreign tip.
    if (!placed.forced) {
      for (const other of areas) {
        if (other.id === area.id) {
          continue;
        }
        if (other.codeOnly === true) {
          continue;
        }
        const obstacle = seatDotBox(other.x * scale, other.y * scale);
        if (boxesOverlap(box, obstacle)) {
          violations.push(`${area.id} label overlaps dot ${other.id}`);
        }
      }
    }
    for (const prior of visible) {
      if (boxesOverlap(box, prior.box)) {
        violations.push(`${area.id} label overlaps label ${prior.id}`);
      }
    }
    visible.push({ id: area.id, box });
  }
  return violations;
}

const capitalIdsByLetter = new Map<string, ReadonlySet<string>>();

function capitalIdsFor(letter: string): ReadonlySet<string> {
  return capitalIdsByLetter.get(letter) ?? new Set();
}

async function ensureCapitals(): Promise<void> {
  if (capitalIdsByLetter.size > 0) {
    return;
  }
  const country = await loadCountryMap();
  for (const region1 of registry.region1) {
    const letter = region1.letters[0];
    const ids = new Set<string>();
    for (const capital of country.capitals) {
      if (capital.region1Letter !== letter) {
        continue;
      }
      const region2 = registry.region2.find(
        (row) =>
          row.region1Letter === letter &&
          row.suffixes[0] === capital.firstSuffix,
      );
      if (region2 === undefined) {
        throw new Error(
          `no region2 for capital ${letter}${capital.firstSuffix}`,
        );
      }
      ids.add(fullCodes(region1, region2)[0]);
    }
    capitalIdsByLetter.set(letter, ids);
  }
}

function voivodeshipSeatAreas(
  map: CountyMap,
  region1: Region1,
  selectedId: string | undefined,
): SeatLabelArea[] {
  const capitals = capitalIdsFor(region1.letters[0]);
  return map.counties.map((county) => {
    const region2 = registry.region2.find(
      (row) =>
        row.region1Letter === region1.letters[0] &&
        row.suffixes[0] === county.firstSuffix,
    );
    if (region2 === undefined) {
      throw new Error(
        `no region2 for ${region1.letters[0]}${county.firstSuffix}`,
      );
    }
    const codes = fullCodes(region1, region2) as [string, ...string[]];
    const codeText = codes[0];
    const point = county.seat ?? county.label;
    return {
      id: codeText,
      x: point.x,
      y: point.y,
      radius: county.label.radius,
      fullText: `${countySeat(region2)} (${codeText})`,
      codeText,
      selected: selectedId === codeText,
      capital: capitals.has(codeText),
      codeOnly: county.seat === undefined,
    };
  });
}

async function warsawSeatAreas(selectedId: string | undefined): Promise<{
  areas: SeatLabelArea[];
  viewBox: MapViewBox;
}> {
  const map: WarsawDistrictMap = await loadWarsawDistrictMap();
  const region1 = region1ByLetter('W');
  const areas = map.districts.map((district) => {
    const row = warsawDistricts.rows.find((entry) =>
      entry.districts.some((item) => item.value === district.name),
    );
    if (row === undefined) {
      throw new Error(`no Warsaw row for ${district.name}`);
    }
    const codeText = `${region1.letters[0]}${row.suffix}`;
    return {
      id: district.name,
      x: district.label.x,
      y: district.label.y,
      radius: district.label.radius,
      fullText: `${district.name} (${codeText})`,
      codeText,
      selected: selectedId === district.name,
      capital: false,
    };
  });
  return { areas, viewBox: map.viewBox };
}

function countTiers(placement: ReadonlyMap<string, SeatLabelPlacement>): {
  full: number;
  code: number;
  none: number;
} {
  let full = 0;
  let code = 0;
  let none = 0;
  for (const placed of placement.values()) {
    if (placed.tier === 'full') {
      full += 1;
    } else if (placed.tier === 'code') {
      code += 1;
    } else {
      none += 1;
    }
  }
  return { full, code, none };
}

function countPositions(
  placement: ReadonlyMap<string, SeatLabelPlacement>,
): Record<SeatLabelPosition, number> {
  const counts: Record<SeatLabelPosition, number> = {
    above: 0,
    below: 0,
    right: 0,
    left: 0,
    center: 0,
  };
  for (const placed of placement.values()) {
    if (placed.tier !== 'none') {
      counts[placed.position] += 1;
    }
  }
  return counts;
}

describe('placeSeatLabels', () => {
  beforeAll(async () => {
    await ensureCapitals();
  });

  it('G module at WIDE: GMB is full with Malbork (GMB)', async () => {
    const map = await countyMapLoaders['G']();
    const region1 = region1ByLetter('G');
    const areas = voivodeshipSeatAreas(map, region1, undefined);
    const gmb = areas.find((area) => area.id === 'GMB');
    expect(gmb?.fullText).toBe('Malbork (GMB)');
    const placement = placeSeatLabels(areas, map.viewBox, WIDE);
    expect(placement.get('GMB')?.tier).toBe('full');
  });

  it('no visible label boxes overlap each other or another area dot', async () => {
    const violations: string[] = [];
    for (const letter of Object.keys(countyMapLoaders).sort()) {
      const loader = countyMapLoaders[letter];
      if (loader === undefined) {
        throw new Error(`no loader for ${letter}`);
      }
      const map = await loader();
      const region1 = region1ByLetter(letter);
      const base = voivodeshipSeatAreas(map, region1, undefined);
      const selectedIds = [undefined, ...base.map((area) => area.id)];
      for (const selectedId of selectedIds) {
        const areas = voivodeshipSeatAreas(map, region1, selectedId);
        for (const tier of [NARROW, WIDE] as const) {
          const placement = placeSeatLabels(areas, map.viewBox, tier);
          violations.push(
            ...overlapViolations(areas, map.viewBox, tier, placement),
          );
        }
      }
    }
    const warsaw = await warsawSeatAreas(undefined);
    const warsawSelected = [undefined, ...warsaw.areas.map((a) => a.id)];
    for (const selectedId of warsawSelected) {
      const { areas, viewBox } = await warsawSeatAreas(selectedId);
      for (const tier of [NARROW, WIDE] as const) {
        const placement = placeSeatLabels(areas, viewBox, tier);
        violations.push(...overlapViolations(areas, viewBox, tier, placement));
      }
    }
    expect(violations).toEqual([]);
  });

  it('selected area is full or code, never none, for all 380 counties at both tiers', async () => {
    const bad: string[] = [];
    for (const letter of Object.keys(countyMapLoaders).sort()) {
      const loader = countyMapLoaders[letter];
      if (loader === undefined) {
        throw new Error(`no loader for ${letter}`);
      }
      const map = await loader();
      const region1 = region1ByLetter(letter);
      const ids = voivodeshipSeatAreas(map, region1, undefined).map(
        (a) => a.id,
      );
      for (const selectedId of ids) {
        const areas = voivodeshipSeatAreas(map, region1, selectedId);
        for (const tier of [NARROW, WIDE] as const) {
          const placement = placeSeatLabels(areas, map.viewBox, tier);
          const choice = placement.get(selectedId)?.tier;
          if (choice !== 'full' && choice !== 'code') {
            bad.push(`${selectedId}@${tier.mapPx}=${String(choice)}`);
          }
        }
      }
    }
    expect(bad).toEqual([]);
  });

  it('totals over 380 counties and Warsaw match the regression table', async () => {
    let wideFull = 0;
    let wideCode = 0;
    let wideNone = 0;
    let narrowFull = 0;
    let narrowCode = 0;
    let narrowNone = 0;
    for (const letter of Object.keys(countyMapLoaders).sort()) {
      const loader = countyMapLoaders[letter];
      if (loader === undefined) {
        throw new Error(`no loader for ${letter}`);
      }
      const map = await loader();
      const region1 = region1ByLetter(letter);
      const areas = voivodeshipSeatAreas(map, region1, undefined);
      const wide = countTiers(placeSeatLabels(areas, map.viewBox, WIDE));
      const narrow = countTiers(placeSeatLabels(areas, map.viewBox, NARROW));
      wideFull += wide.full;
      wideCode += wide.code;
      wideNone += wide.none;
      narrowFull += narrow.full;
      narrowCode += narrow.code;
      narrowNone += narrow.none;
    }
    // Literals filled from the first green run (four positions).
    expect({ full: wideFull, code: wideCode, none: wideNone }).toEqual({
      full: 274,
      code: 90,
      none: 16,
    });
    expect({ full: narrowFull, code: narrowCode, none: narrowNone }).toEqual({
      full: 153,
      code: 172,
      none: 55,
    });

    const warsaw = await warsawSeatAreas(undefined);
    expect(
      countTiers(placeSeatLabels(warsaw.areas, warsaw.viewBox, WIDE)),
    ).toEqual({ full: 18, code: 0, none: 0 });
    expect(
      countTiers(placeSeatLabels(warsaw.areas, warsaw.viewBox, NARROW)),
    ).toEqual({ full: 13, code: 5, none: 0 });
  });

  it('every visible label box clears its own dot square', async () => {
    const violations: string[] = [];
    for (const letter of Object.keys(countyMapLoaders).sort()) {
      const loader = countyMapLoaders[letter];
      if (loader === undefined) {
        throw new Error(`no loader for ${letter}`);
      }
      const map = await loader();
      const region1 = region1ByLetter(letter);
      const areas = voivodeshipSeatAreas(map, region1, undefined);
      for (const tier of [NARROW, WIDE] as const) {
        const placement = placeSeatLabels(areas, map.viewBox, tier);
        const scale =
          tier.mapPx / Math.max(map.viewBox.width, map.viewBox.height);
        for (const area of areas) {
          const placed = placement.get(area.id) ?? {
            tier: 'none' as const,
            position: 'above' as const,
            forced: false,
            slideDx: 0,
          };
          const text = visibleText(area, placed.tier);
          if (text === undefined) {
            continue;
          }
          if (area.codeOnly === true) {
            continue;
          }
          const cx = area.x * scale;
          const cy = area.y * scale;
          const box = seatLabelBox(text, cx, cy, tier.fontPx, placed.position);
          const own = seatDotBox(cx, cy);
          if (boxesOverlap(box, own)) {
            violations.push(
              `${area.id}@${tier.mapPx}@${placed.position} overlaps own dot`,
            );
          }
        }
      }
    }
    expect(violations).toEqual([]);
  });

  it('forced label counts over 380 selected counties match the regression table', async () => {
    const wideForced: string[] = [];
    const narrowForced: string[] = [];
    for (const letter of Object.keys(countyMapLoaders).sort()) {
      const loader = countyMapLoaders[letter];
      if (loader === undefined) {
        throw new Error(`no loader for ${letter}`);
      }
      const map = await loader();
      const region1 = region1ByLetter(letter);
      const ids = voivodeshipSeatAreas(map, region1, undefined).map(
        (a) => a.id,
      );
      for (const selectedId of ids) {
        const areas = voivodeshipSeatAreas(map, region1, selectedId);
        for (const [tier, bag] of [
          [WIDE, wideForced],
          [NARROW, narrowForced],
        ] as const) {
          const placement = placeSeatLabels(areas, map.viewBox, tier);
          if (placement.get(selectedId)?.forced === true) {
            bag.push(selectedId);
          }
        }
      }
    }
    // Literals filled from the first green run.
    expect({ count: wideForced.length, codes: wideForced }).toEqual({
      count: 2,
      codes: ['SH', 'SW'],
    });
    expect({ count: narrowForced.length, codes: narrowForced }).toEqual({
      count: 24,
      codes: [
        'BLM',
        'BSU',
        'DBA',
        'ESK',
        'PLE',
        'RTA',
        'SY',
        'SH',
        'SK',
        'SM',
        'SPI',
        'SRS',
        'SI',
        'SO',
        'SW',
        'ST',
        'SZ',
        'SBI',
        'SRB',
        'WGM',
        'WOT',
        'WPI',
        'WPR',
        'WSI',
      ],
    });
  });

  it('the 18 capitals match the regression table with no selection', async () => {
    const country = await loadCountryMap();
    const table: Record<
      string,
      { wide: SeatLabelTier; narrow: SeatLabelTier }
    > = {};
    for (const capital of country.capitals) {
      const letter = capital.region1Letter;
      const loader = countyMapLoaders[letter];
      if (loader === undefined) {
        throw new Error(`no loader for ${letter}`);
      }
      const map = await loader();
      const region1 = region1ByLetter(letter);
      const areas = voivodeshipSeatAreas(map, region1, undefined);
      const region2 = registry.region2.find(
        (row) =>
          row.region1Letter === letter &&
          row.suffixes[0] === capital.firstSuffix,
      );
      if (region2 === undefined) {
        throw new Error(
          `no region2 for capital ${letter}${capital.firstSuffix}`,
        );
      }
      const id = fullCodes(region1, region2)[0];
      const wide = placeSeatLabels(areas, map.viewBox, WIDE).get(id)?.tier;
      const narrow = placeSeatLabels(areas, map.viewBox, NARROW).get(id)?.tier;
      table[id] = {
        wide: wide ?? 'none',
        narrow: narrow ?? 'none',
      };
    }
    // Literals filled from the first green run.
    expect(table).toEqual({
      DW: { wide: 'full', narrow: 'full' },
      CB: { wide: 'full', narrow: 'full' },
      CT: { wide: 'full', narrow: 'full' },
      LU: { wide: 'full', narrow: 'full' },
      FG: { wide: 'full', narrow: 'full' },
      FZ: { wide: 'full', narrow: 'full' },
      EL: { wide: 'full', narrow: 'full' },
      KR: { wide: 'full', narrow: 'full' },
      WA: { wide: 'code', narrow: 'code' },
      OP: { wide: 'full', narrow: 'full' },
      RZ: { wide: 'full', narrow: 'code' },
      BI: { wide: 'full', narrow: 'full' },
      GD: { wide: 'full', narrow: 'full' },
      SK: { wide: 'code', narrow: 'none' },
      TK: { wide: 'full', narrow: 'full' },
      NO: { wide: 'full', narrow: 'full' },
      PO: { wide: 'full', narrow: 'code' },
      ZS: { wide: 'full', narrow: 'full' },
    });
  });

  it('label position counts match the regression table with no selection', async () => {
    const wideCounts: Record<SeatLabelPosition, number> = {
      above: 0,
      below: 0,
      right: 0,
      left: 0,
      center: 0,
    };
    const narrowCounts: Record<SeatLabelPosition, number> = {
      above: 0,
      below: 0,
      right: 0,
      left: 0,
      center: 0,
    };
    for (const letter of Object.keys(countyMapLoaders).sort()) {
      const loader = countyMapLoaders[letter];
      if (loader === undefined) {
        throw new Error(`no loader for ${letter}`);
      }
      const map = await loader();
      const region1 = region1ByLetter(letter);
      const areas = voivodeshipSeatAreas(map, region1, undefined);
      const wide = countPositions(placeSeatLabels(areas, map.viewBox, WIDE));
      const narrow = countPositions(
        placeSeatLabels(areas, map.viewBox, NARROW),
      );
      for (const key of Object.keys(wideCounts) as SeatLabelPosition[]) {
        wideCounts[key] += wide[key];
        narrowCounts[key] += narrow[key];
      }
    }
    // Literals filled from the first green run.
    expect(wideCounts).toEqual({
      above: 213,
      below: 65,
      right: 26,
      left: 15,
      center: 45,
    });
    expect(narrowCounts).toEqual({
      above: 146,
      below: 72,
      right: 44,
      left: 27,
      center: 36,
    });
  });
});
