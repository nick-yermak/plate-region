import type {
  CountyMap,
  Region1,
  Region2,
  WarsawDistrictMap,
} from '@plate-region/plate-data';

export type MapTarget =
  | {
      readonly kind: 'voivodeship';
      readonly region1: Region1;
      readonly filled: Region2 | undefined;
    }
  | {
      readonly kind: 'warsaw';
      readonly region1: Region1;
      readonly districts: readonly [string, ...string[]];
      readonly filled: Region2;
    };

export type LoadedDialogMap =
  | {
      readonly target: Extract<MapTarget, { kind: 'voivodeship' }>;
      readonly map: CountyMap;
    }
  | {
      readonly target: Extract<MapTarget, { kind: 'warsaw' }>;
      readonly map: WarsawDistrictMap;
    };
