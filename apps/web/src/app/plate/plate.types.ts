import type { CountryMap, Region1 } from '@plate-region/plate-data';
import type { CandidatesResult, PlateType } from '@plate-region/plate-domain';

import type { TranslatableMessage } from '../i18n/i18n.types';
import type { LoadedDialogMap } from '../shared/map/dialog-map.types';

/** Without a target (a message state) only the map of Poland is loaded. */
export type LoadedMap = { readonly country: CountryMap } & (
  | LoadedDialogMap
  | { readonly target: undefined }
);

export interface VoivodeshipLink {
  readonly slug: string;
  readonly fragment: string | undefined;
}

export interface CarPlate {
  readonly text: string;
  readonly isExample: boolean;
}

export interface PowiatView {
  readonly name: string;
  readonly kindKey: 'plate.kind.city' | 'plate.kind.land';
}

export interface ReadingView {
  readonly captionKey:
    | 'plate.reading.withCounty'
    | 'plate.reading.withoutCounty'
    | undefined;
  readonly powiat: PowiatView | undefined;
  readonly voivodeshipName: string;
  readonly types:
    | {
        readonly labelKey: 'plate.reading.type' | 'plate.reading.possibleTypes';
        readonly plateTypes: readonly [PlateType, ...PlateType[]];
      }
    | undefined;
  readonly districts: readonly [string, ...string[]] | undefined;
  readonly link: VoivodeshipLink;
}

export type CandidatesFound = Extract<
  CandidatesResult,
  { status: 'candidates' }
>;

export type CountyCandidate = Extract<
  CandidatesFound['candidates'][number],
  { kind: 'region2' }
>;

export type AnswerCandidate = CountyCandidate & {
  readonly code: string;
};

export type CandidatesView = {
  readonly region1: Region1;
  readonly answer: AnswerCandidate | undefined;
  readonly counties: readonly CountyCandidate[];
  readonly withoutRegion2: boolean;
  readonly notInRegistry: boolean;
};

export type ResultView =
  | {
      readonly kind: 'readings';
      readonly heading: TranslatableMessage;
      readonly noteKey:
        | 'plate.notes.region1Only'
        | 'plate.notes.region2NotInRegistry'
        | 'plate.notes.ambiguous'
        | undefined;
      readonly readings:
        | readonly [ReadingView]
        | readonly [ReadingView, ReadingView];
    }
  | {
      readonly kind: 'candidates';
      readonly heading: TranslatableMessage;
      readonly candidates: CandidatesView;
      readonly link: VoivodeshipLink | undefined;
    }
  | {
      readonly kind: 'incomplete';
      readonly heading: TranslatableMessage;
      readonly noteKey: 'plate.notes.incomplete';
      readonly reading: ReadingView;
      readonly withoutRegion2: boolean;
      readonly notInRegistry: boolean;
    }
  | {
      readonly kind: 'message';
      readonly heading: TranslatableMessage;
    };
