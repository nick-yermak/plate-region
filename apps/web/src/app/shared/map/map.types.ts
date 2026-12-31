import type { MapViewBox, Region1, Region2 } from '@plate-region/plate-data';

import type { TranslatableMessage } from '../../i18n/i18n.types';

export interface MapLink {
  readonly slug: string;
  readonly fragment: string;
}

export type SeatLabelVisibility = 'full' | 'code' | 'none';

export type SeatLabelPosition = 'above' | 'below' | 'right' | 'left' | 'center';

export interface MapAreaLabel {
  readonly x: number;
  readonly y: number;
  readonly text: string;
  /** Short code-only text when the tier falls back from the full seat label. */
  readonly codeText: string;
  readonly visible: boolean;
  readonly wideOnly: boolean;
  readonly aboveMarker: boolean;
  readonly tiers: {
    readonly narrow: SeatLabelVisibility;
    readonly wide: SeatLabelVisibility;
  };
  readonly positions: {
    readonly narrow: SeatLabelPosition;
    readonly wide: SeatLabelPosition;
  };
  /** Selected code that was forced over another area's tip at that tier. */
  readonly forced: {
    readonly narrow: boolean;
    readonly wide: boolean;
  };
  /** Extra CSS px on dx for edge slide (map of Poland above/below). */
  readonly slideDx: {
    readonly narrow: number;
    readonly wide: number;
  };
  /**
   * Label offset from the point in CSS px, per tier: the half-extent of the marker, or more when a capital's label has to pass the selected ring. Dialog dots omit this.
   */
  readonly markerExtents?: {
    readonly narrow: number;
    readonly wide: number;
  };
  /** A code without a dot: the county's seat lies in a city county. */
  readonly codeOnly: boolean;
}

export interface MapArea {
  /** First code of a county; district name on the Warsaw map. */
  readonly id: string;
  readonly path: string;
  readonly filled: boolean;
  readonly tinted: boolean;
  /** Label point and tooltip anchor. */
  readonly anchor: { readonly x: number; readonly y: number };
  readonly label: MapAreaLabel;
  readonly heading: TranslatableMessage;
  readonly codes: readonly [string, ...string[]];
  readonly link: MapLink;
}

/** The result highlighted on the map of Poland. */
export interface CountrySelection {
  readonly region1: Region1;
  readonly filled: Region2 | undefined;
  /** The result's code for the filled county's label; its first code when omitted. */
  readonly plateCode?: string;
}

export interface MapView {
  readonly viewBox: MapViewBox;
  /** Voivodeship / Warsaw outer path; omitted on the map of Poland. */
  readonly outline?: string;
  readonly neighbours: readonly string[];
  readonly areas: readonly MapArea[];
  /** Voivodeship borders (country: all 16 outlines as one path). */
  readonly borders?: string;
  readonly labelHalo: boolean;
  /** Seat/district dots for the dialog map. */
  readonly dots: boolean;
  readonly marker?: { readonly x: number; readonly y: number };
  /** Capital markers on the map of Poland (selected capital uses `marker` only). */
  readonly capitalMarkers?: readonly {
    readonly x: number;
    readonly y: number;
    readonly compact: {
      readonly narrow: boolean;
      readonly wide: boolean;
    };
  }[];
  /** Result voivodeship outline for the separate button layer. */
  readonly voivodeshipButton?: {
    readonly path: string;
    readonly nameKey: string;
  };
  readonly ariaLabel: TranslatableMessage;
}
