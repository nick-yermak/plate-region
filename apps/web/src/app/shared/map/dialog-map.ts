import { InjectionToken } from '@angular/core';

import {
  countyMapLoaders,
  loadWarsawDistrictMap,
  type CountyMap,
  type WarsawDistrictMap,
} from '@plate-region/plate-data';

import type { LoadedDialogMap, MapTarget } from './dialog-map.types';

export async function loadDialogMap(
  target: MapTarget,
): Promise<LoadedDialogMap> {
  if (target.kind === 'warsaw') {
    const map: WarsawDistrictMap = await loadWarsawDistrictMap();
    return { target, map };
  }
  const letter = target.region1.letters[0];
  const load = countyMapLoaders[letter];
  if (load === undefined) {
    throw new Error(`no county map loader for ${letter}`);
  }
  const map: CountyMap = await load();
  return { target, map };
}

// A token so specs can hold a load without mocking the module (the Angular unit-test builder rejects `vi.mock` of relative imports).
export const DIALOG_MAP_LOADER = new InjectionToken<typeof loadDialogMap>(
  'DIALOG_MAP_LOADER',
  { providedIn: 'root', factory: () => loadDialogMap },
);

export function targetAreaId(target: MapTarget): string | undefined {
  if (target.kind === 'warsaw') {
    return target.districts[0];
  }
  const filled = target.filled;
  if (filled === undefined) {
    return undefined;
  }
  return `${filled.region1Letter}${filled.suffixes[0]}`;
}
