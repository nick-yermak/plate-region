import type { Region1 } from '@plate-region/plate-data';
import { fullCodes, registry } from '@plate-region/plate-data';

export interface Region1CodeCounts {
  readonly region1: Region1;
  readonly twoCharacter: number;
  readonly threeCharacter: number;
  readonly total: number;
}

/**
 * Counts Annex 13 full codes (columns 4×5) per voivodeship: two-character,
 * three-character (`total − twoCharacter`) and total. One entry per
 * `registry.region1` in Annex 13 order; codes come from `fullCodes` of its
 * counties. § 31 ust. 2 (R-37).
 */
export function codeCountsByRegion1(): readonly Region1CodeCounts[] {
  return registry.region1.map((region1) => {
    let twoCharacter = 0;
    let total = 0;
    for (const region2 of registry.region2) {
      if (region2.region1Letter !== region1.letters[0]) {
        continue;
      }
      for (const code of fullCodes(region1, region2)) {
        total += 1;
        if (code.length === 2) {
          twoCharacter += 1;
        }
      }
    }
    return {
      region1,
      twoCharacter,
      threeCharacter: total - twoCharacter,
      total,
    };
  });
}
