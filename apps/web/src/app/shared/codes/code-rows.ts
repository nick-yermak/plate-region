import { fullCodes, registry } from '@plate-region/plate-data';
import type {
  Region1,
  Region2,
  UnofficialName,
} from '@plate-region/plate-data';
import {
  stableExamplePlateForCode,
  warsawDistrictsForCode,
} from '@plate-region/plate-domain';

export type CodeRow = {
  readonly region2: Region2;
  readonly districts:
    | readonly [UnofficialName, ...UnofficialName[]]
    | undefined;
  readonly codes: readonly [string, ...string[]];
  readonly plate: string;
};

export function codeRowsForRegion1(region1: Region1): readonly CodeRow[] {
  const rows: CodeRow[] = [];
  for (const region2 of registry.region2) {
    if (region2.region1Letter !== region1.letters[0]) {
      continue;
    }
    // Same districts array reference → same row; undefined → one row (D-58 Update #141).
    const groups = new Map<
      readonly [UnofficialName, ...UnofficialName[]] | undefined,
      [string, ...string[]]
    >();
    for (const code of fullCodes(region1, region2)) {
      const districts = warsawDistrictsForCode(code);
      const existing = groups.get(districts);
      if (existing === undefined) {
        groups.set(districts, [code]);
      } else {
        existing.push(code);
      }
    }
    for (const [districts, codes] of groups) {
      const plate = stableExamplePlateForCode(codes[0]);
      if (plate === undefined) {
        // unreachable: every full code resolves (D-44 Update #93)
        throw new Error(`no example plate for full code ${codes[0]}`);
      }
      rows.push({
        region2,
        districts,
        codes,
        plate,
      });
    }
  }
  return rows;
}

export function countCodeRows(rows: readonly CodeRow[]): {
  countyCount: number;
  codeCount: number;
} {
  const counties = new Set(rows.map((row) => row.region2));
  let codeCount = 0;
  for (const row of rows) {
    codeCount += row.codes.length;
  }
  return { countyCount: counties.size, codeCount };
}
