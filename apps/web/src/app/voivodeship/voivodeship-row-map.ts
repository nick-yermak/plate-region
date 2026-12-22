import type { Region1 } from '@plate-region/plate-data';

import type { VoivodeshipRowView } from './voivodeship-view';
import type { MapTarget } from '../shared/map/dialog-map.types';

export function voivodeshipRowMapTarget(
  region1: Region1,
  row: VoivodeshipRowView,
): MapTarget {
  if (row.districts !== undefined) {
    const [first, ...rest] = row.districts;
    return {
      kind: 'warsaw',
      region1,
      districts: [first.value, ...rest.map((district) => district.value)],
      filled: row.region2,
    };
  }
  return { kind: 'voivodeship', region1, filled: row.region2 };
}
