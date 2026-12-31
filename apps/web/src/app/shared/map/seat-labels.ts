import type { MapViewBox } from '@plate-region/plate-data';

import { INTER_600_GLYPHS } from './inter-600-glyphs';
import {
  DOT_HALO_PX,
  DOT_LABEL_BASELINE_PX,
  DOT_LABEL_BELOW_BASELINE_PX,
  DOT_LABEL_SIDE_BASELINE_PX,
  DOT_LABEL_SIDE_GAP_PX,
  DOT_RADIUS_PX,
  INTER_UNITS_PER_EM,
  LABEL_HALO_PX,
} from './map-labels';

export type SeatLabelTier = 'full' | 'code' | 'none';

export type SeatLabelPosition = 'above' | 'below' | 'right' | 'left' | 'center';

export const SEAT_LABEL_POSITIONS: readonly SeatLabelPosition[] = [
  'above',
  'below',
  'right',
  'left',
] as const;

export const NARROW = { mapPx: 328, fontPx: 11 } as const;
export const WIDE = { mapPx: 560, fontPx: 12 } as const;
export const COUNTRY_NARROW = { mapPx: 328, fontPx: 11 } as const;
export const COUNTRY_WIDE = { mapPx: 541, fontPx: 12 } as const;

export type SeatLabelTierConfig = {
  readonly mapPx: number;
  readonly fontPx: number;
};

export type CapitalOrder = 'radius' | 'shortest-full';

export type PlaceSeatLabelsOptions = {
  /** Default `radius` (dialog). Country uses `shortest-full`. */
  readonly capitalOrder?: CapitalOrder;
  /** Slide above/below into the map at the left/right edges (country only). */
  readonly horizontalClamp?: boolean;
  /**
   * How far a label may sit past the map edge in CSS px. Dialog default 8;
   * map of Poland uses 0 from 768 px and −4 below (4 px inset: the map card
   * has no inline padding below 768 px).
   */
  readonly mapMarginPx?: number;
};

export interface SeatLabelArea {
  readonly id: string;
  readonly x: number;
  readonly y: number;
  readonly radius: number;
  readonly fullText: string;
  readonly codeText: string;
  readonly selected: boolean;
  /** Voivodeship capital of this module (CountryMap.capitals). */
  readonly capital: boolean;
  /**
   * Half-extent of the marker obstacle in CSS px. Dialog dots omit this and
   * use the seat-dot square (±4). Country: 9 selected / 7 capital.
   */
  readonly markerExtent?: number;
  /** A code without a dot: the county's seat lies in a city county. */
  readonly codeOnly?: boolean;
  /** Index in CountryMap.capitals for shortest-full ties. */
  readonly registryIndex?: number;
}

export interface SeatLabelPlacement {
  readonly tier: SeatLabelTier;
  readonly position: SeatLabelPosition;
  /** Selected code placed despite overlapping another area's tip. */
  readonly forced: boolean;
  /** Extra CSS px on dx for edge slide (above/below). */
  readonly slideDx: number;
  /** Marker half-extent used for this placement; dialog dots omit it. */
  readonly markerExtent?: number;
}

type Box = {
  readonly left: number;
  readonly right: number;
  readonly top: number;
  readonly bottom: number;
};

/** Default outside margin for the dialog map. */
const DIALOG_MAP_MARGIN_PX = 8;
/** Half-extent of a seat-dot obstacle square in CSS px (radius 3 + half of 2 px halo). */
const DOT_HALF_PX = DOT_RADIUS_PX + DOT_HALO_PX / 2;
/** Dialog reference extent (radius 3 + halo 2) for outward label shifts. */
const DIALOG_EXTENT_PX = 5;
const COLLISION_PAD_PX = 2;
const CLAMP_ANCHOR_INSET_PX = 4;

function textMetrics(
  text: string,
  fontPx: number,
): { width: number; yMin: number; yMax: number } {
  let advance = 0;
  let yMin = Infinity;
  let yMax = -Infinity;
  for (const ch of text) {
    const glyph = INTER_600_GLYPHS[ch];
    if (glyph === undefined) {
      throw new Error(`no glyph for ${ch}`);
    }
    advance += glyph.advance;
    if (glyph.yMin < yMin) {
      yMin = glyph.yMin;
    }
    if (glyph.yMax > yMax) {
      yMax = glyph.yMax;
    }
  }
  if (!Number.isFinite(yMin)) {
    yMin = 0;
    yMax = 0;
  }
  const s = fontPx / INTER_UNITS_PER_EM;
  return { width: advance * s, yMin: yMin * s, yMax: yMax * s };
}

function outwardShift(markerExtent: number | undefined): number {
  if (markerExtent === undefined) {
    return 0;
  }
  return markerExtent - DIALOG_EXTENT_PX;
}

/** SVG dx/dy (user px) and text-anchor for a placed seat label. */
export function seatLabelSvgAttrs(
  position: SeatLabelPosition,
  markerExtent?: number,
  slideDx = 0,
): {
  readonly dx: number;
  readonly dy: number;
  readonly textAnchor: 'middle' | 'start' | 'end';
} {
  const shift = outwardShift(markerExtent);
  switch (position) {
    case 'above':
      return {
        dx: slideDx,
        dy: -(DOT_LABEL_BASELINE_PX + shift),
        textAnchor: 'middle',
      };
    case 'below':
      return {
        dx: slideDx,
        dy: DOT_LABEL_BELOW_BASELINE_PX + shift,
        textAnchor: 'middle',
      };
    case 'right':
      return {
        dx: DOT_LABEL_SIDE_GAP_PX + shift,
        dy: DOT_LABEL_SIDE_BASELINE_PX,
        textAnchor: 'start',
      };
    case 'left':
      return {
        dx: -(DOT_LABEL_SIDE_GAP_PX + shift),
        dy: DOT_LABEL_SIDE_BASELINE_PX,
        textAnchor: 'end',
      };
    case 'center':
      return {
        dx: 0,
        dy: DOT_LABEL_SIDE_BASELINE_PX,
        textAnchor: 'middle',
      };
  }
}

/** Label collision box in CSS px for the given tip and position. */
export function seatLabelBox(
  text: string,
  cx: number,
  cy: number,
  fontPx: number,
  position: SeatLabelPosition = 'above',
  markerExtent?: number,
  slideDx = 0,
): Box {
  const m = textMetrics(text, fontPx);
  const width = m.width + LABEL_HALO_PX + 2 * COLLISION_PAD_PX;
  const { dx, dy, textAnchor } = seatLabelSvgAttrs(
    position,
    markerExtent,
    slideDx,
  );
  const baselineX = cx + dx;
  const baselineY = cy + dy;
  const inkTop = baselineY - m.yMax;
  const inkBottom = baselineY - m.yMin;
  const height = inkBottom - inkTop + LABEL_HALO_PX + 2 * COLLISION_PAD_PX;
  const midY = (inkTop + inkBottom) / 2;
  let midX = baselineX;
  if (textAnchor === 'start') {
    midX = baselineX + m.width / 2;
  } else if (textAnchor === 'end') {
    midX = baselineX - m.width / 2;
  }
  return {
    left: midX - width / 2,
    right: midX + width / 2,
    top: midY - height / 2,
    bottom: midY + height / 2,
  };
}

export function seatDotBox(cx: number, cy: number): Box {
  return {
    left: cx - DOT_HALF_PX,
    right: cx + DOT_HALF_PX,
    top: cy - DOT_HALF_PX,
    bottom: cy + DOT_HALF_PX,
  };
}

function markerObstacleBox(
  cx: number,
  cy: number,
  markerExtent: number | undefined,
): Box {
  if (markerExtent === undefined) {
    return seatDotBox(cx, cy);
  }
  return {
    left: cx - markerExtent,
    right: cx + markerExtent,
    top: cy - markerExtent,
    bottom: cy + markerExtent,
  };
}

export function boxesOverlap(a: Box, b: Box): boolean {
  // Edge contact is clear (gap ≥ 0); a tiny epsilon absorbs float noise on sides.
  const eps = 1e-6;
  return (
    a.left < b.right - eps &&
    a.right > b.left + eps &&
    a.top < b.bottom - eps &&
    a.bottom > b.top + eps
  );
}

function insideMap(
  box: Box,
  mapW: number,
  mapH: number,
  mapMarginPx: number,
): boolean {
  return (
    box.left >= -mapMarginPx &&
    box.right <= mapW + mapMarginPx &&
    box.top >= -mapMarginPx &&
    box.bottom <= mapH + mapMarginPx
  );
}

function applyHorizontalClamp(
  box: Box,
  cx: number,
  mapW: number,
  mapH: number,
  mapMarginPx: number,
): { ok: true; box: Box; slideDx: number } | { ok: false } {
  if (box.top < -mapMarginPx || box.bottom > mapH + mapMarginPx) {
    return { ok: false };
  }
  let left = box.left;
  let right = box.right;
  const crossedLeft = left < -mapMarginPx;
  const crossedRight = right > mapW + mapMarginPx;
  if (crossedLeft || crossedRight) {
    if (crossedLeft) {
      const slide = -mapMarginPx - left;
      left += slide;
      right += slide;
    }
    if (right > mapW + mapMarginPx) {
      const slide = right - (mapW + mapMarginPx);
      left -= slide;
      right -= slide;
    }
    if (left < -mapMarginPx) {
      return { ok: false };
    }
  }
  if (cx < left + CLAMP_ANCHOR_INSET_PX || cx > right - CLAMP_ANCHOR_INSET_PX) {
    return { ok: false };
  }
  return {
    ok: true,
    box: { left, right, top: box.top, bottom: box.bottom },
    slideDx: left - box.left,
  };
}

function fullLabelWidth(text: string, fontPx: number): number {
  return textMetrics(text, fontPx).width;
}

type LabelPin = {
  readonly tier: 'full' | 'code';
  readonly position: SeatLabelPosition;
  readonly markerExtent: number | undefined;
};

type PlaceContext = {
  readonly scale: number;
  readonly mapW: number;
  readonly mapH: number;
  readonly fontPx: number;
  readonly horizontalClamp: boolean;
  readonly mapMarginPx: number;
  readonly markers: ReadonlyMap<string, Box>;
};

function placementOf(
  tier: SeatLabelTier,
  position: SeatLabelPosition,
  forced: boolean,
  slideDx: number,
  markerExtent: number | undefined,
): SeatLabelPlacement {
  return markerExtent === undefined
    ? { tier, position, forced, slideDx }
    : { tier, position, forced, slideDx, markerExtent };
}

function orderAreas(
  areas: readonly SeatLabelArea[],
  capitalOrder: CapitalOrder,
  fontPx: number,
): SeatLabelArea[] {
  return [...areas].sort((a, b) => {
    if (a.selected !== b.selected) {
      return a.selected ? -1 : 1;
    }
    const aCodeOnly = a.codeOnly === true;
    const bCodeOnly = b.codeOnly === true;
    if (aCodeOnly !== bCodeOnly) {
      return aCodeOnly ? -1 : 1;
    }
    if (a.capital !== b.capital) {
      return a.capital ? -1 : 1;
    }
    if (capitalOrder === 'shortest-full') {
      const wa = fullLabelWidth(a.fullText, fontPx);
      const wb = fullLabelWidth(b.fullText, fontPx);
      if (wa !== wb) {
        return wa - wb;
      }
      return (a.registryIndex ?? 0) - (b.registryIndex ?? 0);
    }
    if (a.radius !== b.radius) {
      return b.radius - a.radius;
    }
    return a.id.localeCompare(b.id);
  });
}

function markerMap(
  areas: readonly SeatLabelArea[],
  scale: number,
): Map<string, Box> {
  const markers = new Map<string, Box>();
  for (const area of areas) {
    if (area.codeOnly === true) {
      continue;
    }
    markers.set(
      area.id,
      markerObstacleBox(area.x * scale, area.y * scale, area.markerExtent),
    );
  }
  return markers;
}

function tryPlaceLabel(
  area: SeatLabelArea,
  text: string,
  position: SeatLabelPosition,
  markerExtent: number | undefined,
  ctx: PlaceContext,
  placed: readonly Box[],
): { slideDx: number; box: Box } | undefined {
  const cx = area.x * ctx.scale;
  const cy = area.y * ctx.scale;
  const raw = seatLabelBox(text, cx, cy, ctx.fontPx, position, markerExtent);
  let box = raw;
  let slideDx = 0;
  if (ctx.horizontalClamp && (position === 'above' || position === 'below')) {
    const clamped = applyHorizontalClamp(
      raw,
      cx,
      ctx.mapW,
      ctx.mapH,
      ctx.mapMarginPx,
    );
    if (!clamped.ok) {
      return undefined;
    }
    box = clamped.box;
    slideDx = clamped.slideDx;
  } else if (!insideMap(raw, ctx.mapW, ctx.mapH, ctx.mapMarginPx)) {
    return undefined;
  }
  for (const [id, marker] of ctx.markers) {
    if (id === area.id) {
      continue;
    }
    if (boxesOverlap(box, marker)) {
      return undefined;
    }
  }
  for (const prior of placed) {
    if (boxesOverlap(box, prior)) {
      return undefined;
    }
  }
  return { slideDx, box };
}

function placeOne(
  area: SeatLabelArea,
  pin: LabelPin | undefined,
  forceSelected: boolean,
  ctx: PlaceContext,
  placed: Box[],
): SeatLabelPlacement | undefined {
  const extent = pin?.markerExtent ?? area.markerExtent;
  if (pin !== undefined) {
    const text = pin.tier === 'full' ? area.fullText : area.codeText;
    const placedOk = tryPlaceLabel(
      area,
      text,
      pin.position,
      extent,
      ctx,
      placed,
    );
    if (placedOk === undefined) {
      return undefined;
    }
    placed.push(placedOk.box);
    return placementOf(pin.tier, pin.position, false, placedOk.slideDx, extent);
  }
  if (area.codeOnly === true) {
    const placedOk = tryPlaceLabel(
      area,
      area.codeText,
      'center',
      extent,
      ctx,
      placed,
    );
    if (placedOk !== undefined) {
      placed.push(placedOk.box);
      return placementOf('code', 'center', false, placedOk.slideDx, extent);
    }
    if (area.selected || forceSelected) {
      placed.push(
        seatLabelBox(
          area.codeText,
          area.x * ctx.scale,
          area.y * ctx.scale,
          ctx.fontPx,
          'center',
          extent,
        ),
      );
      return placementOf('code', 'center', true, 0, extent);
    }
    return placementOf('none', 'above', false, 0, extent);
  }
  for (const position of SEAT_LABEL_POSITIONS) {
    const placedOk = tryPlaceLabel(
      area,
      area.fullText,
      position,
      extent,
      ctx,
      placed,
    );
    if (placedOk !== undefined) {
      placed.push(placedOk.box);
      return placementOf('full', position, false, placedOk.slideDx, extent);
    }
  }
  for (const position of SEAT_LABEL_POSITIONS) {
    const placedOk = tryPlaceLabel(
      area,
      area.codeText,
      position,
      extent,
      ctx,
      placed,
    );
    if (placedOk !== undefined) {
      placed.push(placedOk.box);
      return placementOf('code', position, false, placedOk.slideDx, extent);
    }
  }
  if (area.selected || forceSelected) {
    // Forced code stays above; may sit on a foreign tip.
    placed.push(
      seatLabelBox(
        area.codeText,
        area.x * ctx.scale,
        area.y * ctx.scale,
        ctx.fontPx,
        'above',
        extent,
      ),
    );
    return placementOf('code', 'above', true, 0, extent);
  }
  return placementOf('none', 'above', false, 0, extent);
}

function placeOrdered(
  ordered: readonly SeatLabelArea[],
  ctx: PlaceContext,
  pins: ReadonlyMap<string, LabelPin> = new Map(),
  forceIds: ReadonlySet<string> = new Set(),
): Map<string, SeatLabelPlacement> | undefined {
  const placed: Box[] = [];
  const result = new Map<string, SeatLabelPlacement>();
  for (const area of ordered) {
    const chosen = placeOne(
      area,
      pins.get(area.id),
      forceIds.has(area.id),
      ctx,
      placed,
    );
    if (chosen === undefined) {
      return undefined;
    }
    result.set(area.id, chosen);
  }
  return result;
}

function noneCount(placement: ReadonlyMap<string, SeatLabelPlacement>): number {
  let none = 0;
  for (const placed of placement.values()) {
    if (placed.tier === 'none') {
      none += 1;
    }
  }
  return none;
}

function contextOf(
  areas: readonly SeatLabelArea[],
  viewBox: MapViewBox,
  tier: SeatLabelTierConfig,
  options: PlaceSeatLabelsOptions,
): PlaceContext {
  const scale = tier.mapPx / Math.max(viewBox.width, viewBox.height);
  return {
    scale,
    mapW: viewBox.width * scale,
    mapH: viewBox.height * scale,
    fontPx: tier.fontPx,
    horizontalClamp: options.horizontalClamp ?? false,
    mapMarginPx: options.mapMarginPx ?? DIALOG_MAP_MARGIN_PX,
    markers: markerMap(areas, scale),
  };
}

/**
 * Places seat/code labels without overlaps at a fixed map width.
 * Defaults match the dialog (D-61 Update #161). Country options: shortest-full
 * order, marker extents, horizontal edge slide.
 */
export function placeSeatLabels(
  areas: readonly SeatLabelArea[],
  viewBox: MapViewBox,
  tier: SeatLabelTierConfig,
  options: PlaceSeatLabelsOptions = {},
): ReadonlyMap<string, SeatLabelPlacement> {
  const capitalOrder = options.capitalOrder ?? 'radius';
  const ordered = orderAreas(areas, capitalOrder, tier.fontPx);
  const placed = placeOrdered(
    ordered,
    contextOf(areas, viewBox, tier, options),
  );
  if (placed === undefined) {
    throw new Error('unpinned placement dropped a label');
  }
  return placed;
}

function nearPinExtent(
  near: SeatLabelArea,
  selected: SeatLabelArea,
  position: SeatLabelPosition,
  scale: number,
): number {
  const own = near.markerExtent ?? 0;
  const ring = selected.markerExtent ?? 0;
  const dx = (selected.x - near.x) * scale;
  const dy = (selected.y - near.y) * scale;
  if (Math.hypot(dx, dy) >= own + ring + 6) {
    return own;
  }
  let t = 0;
  if (position === 'above') {
    t = -dy;
  } else if (position === 'below') {
    t = dy;
  } else if (position === 'left') {
    t = -dx;
  } else if (position === 'right') {
    t = dx;
  }
  return Math.max(own, ring + COLLISION_PAD_PX + t);
}

function closestCapital(
  areas: readonly SeatLabelArea[],
  selected: SeatLabelArea,
): SeatLabelArea | undefined {
  let best: SeatLabelArea | undefined;
  let bestDist = Infinity;
  for (const area of areas) {
    if (!area.capital || area.id === selected.id) {
      continue;
    }
    const dist = Math.hypot(area.x - selected.x, area.y - selected.y);
    if (dist < bestDist) {
      best = area;
      bestDist = dist;
    }
  }
  return best;
}

function pinOrder(
  ordered: readonly SeatLabelArea[],
  selectedId: string,
  nearId: string,
): SeatLabelArea[] {
  const selected = ordered.find((area) => area.id === selectedId);
  const near = ordered.find((area) => area.id === nearId);
  if (selected === undefined || near === undefined) {
    return [...ordered];
  }
  return [
    selected,
    near,
    ...ordered.filter((area) => area.id !== selectedId && area.id !== nearId),
  ];
}

/**
 * Country labels: greedy placement, then a pair search of the selected county
 * and the nearest capital when a label is missing.
 */
export function placeCountryLabels(
  areas: readonly SeatLabelArea[],
  viewBox: MapViewBox,
  tier: SeatLabelTierConfig,
  options: PlaceSeatLabelsOptions = {},
): ReadonlyMap<string, SeatLabelPlacement> {
  const capitalOrder = options.capitalOrder ?? 'shortest-full';
  const ordered = orderAreas(areas, capitalOrder, tier.fontPx);
  const ctx = contextOf(areas, viewBox, tier, options);
  const greedy = placeOrdered(ordered, ctx);
  if (greedy === undefined) {
    throw new Error('unpinned placement dropped a label');
  }
  const selected = areas.find((area) => area.selected);
  if (selected === undefined || noneCount(greedy) === 0) {
    return greedy;
  }
  const near = closestCapital(areas, selected);
  if (near === undefined) {
    return greedy;
  }
  const order = pinOrder(ordered, selected.id, near.id);
  const candidates: Map<string, SeatLabelPlacement>[] = [];
  const consider = (
    pins: ReadonlyMap<string, LabelPin>,
    forceIds: ReadonlySet<string> = new Set(),
  ): void => {
    const placed = placeOrdered(order, ctx, pins, forceIds);
    if (placed !== undefined) {
      candidates.push(placed);
    }
  };
  for (const selectedTier of ['full', 'code'] as const) {
    for (const nearTier of ['full', 'code'] as const) {
      for (const selectedPos of SEAT_LABEL_POSITIONS) {
        for (const nearPos of SEAT_LABEL_POSITIONS) {
          consider(
            new Map<string, LabelPin>([
              [
                selected.id,
                {
                  tier: selectedTier,
                  position: selectedPos,
                  markerExtent: selected.markerExtent,
                },
              ],
              [
                near.id,
                {
                  tier: nearTier,
                  position: nearPos,
                  markerExtent: nearPinExtent(
                    near,
                    selected,
                    nearPos,
                    ctx.scale,
                  ),
                },
              ],
            ]),
          );
        }
      }
    }
  }
  if (greedy.get(selected.id)?.forced === true) {
    for (const nearTier of ['full', 'code'] as const) {
      for (const nearPos of SEAT_LABEL_POSITIONS) {
        consider(
          new Map<string, LabelPin>([
            [
              near.id,
              {
                tier: nearTier,
                position: nearPos,
                markerExtent: nearPinExtent(near, selected, nearPos, ctx.scale),
              },
            ],
          ]),
          new Set([selected.id]),
        );
      }
    }
  }
  const complete = candidates.find((placed) => noneCount(placed) === 0);
  if (complete !== undefined) {
    return complete;
  }
  let best = greedy;
  let bestNone = noneCount(greedy);
  for (const candidate of candidates) {
    const n = noneCount(candidate);
    if (n < bestNone) {
      best = candidate;
      bestNone = n;
    }
  }
  return best;
}
