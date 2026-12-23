import type { Page } from '@playwright/test';

export type Rgba = {
  readonly r: number;
  readonly g: number;
  readonly b: number;
  readonly a: number;
};

/** Themes the app follows via `prefers-color-scheme` / theme links (D-28). */
export const THEME_SCHEMES = ['light', 'dark'] as const;

export type ThemeScheme = (typeof THEME_SCHEMES)[number];

/**
 * Resolves a CSS colour (literal or `var(--pr-…)`) to a computed rgb(a) string
 * in the page, so contrast checks use browser values rather than Less sources.
 * A missing custom property throws instead of falling back to the inherited colour.
 */
export async function resolveCssColor(
  page: Page,
  value: string,
): Promise<Rgba> {
  const computed = await page.evaluate((token) => {
    const varMatch = /^var\(\s*(--[\w-]+)\s*\)$/.exec(token);
    if (varMatch !== null) {
      const name = varMatch[1] as string;
      const raw = getComputedStyle(document.documentElement)
        .getPropertyValue(name)
        .trim();
      if (raw === '') {
        throw new Error(`token ${name} is not defined`);
      }
    }
    const probe = document.createElement('span');
    probe.style.color = token;
    document.body.appendChild(probe);
    const resolved = getComputedStyle(probe).color;
    probe.remove();
    return resolved;
  }, value);
  return parseCssColor(computed);
}

export function parseCssColor(value: string): Rgba {
  // Chromium serialises a computed color-mix(in srgb, …) as color(srgb r g b / a), channels 0–1.
  const srgb = value.match(
    /^color\(srgb ([\d.]+) ([\d.]+) ([\d.]+)(?: \/ ([\d.]+))?\)$/,
  );
  if (srgb !== null) {
    return {
      r: Number(srgb[1]) * 255,
      g: Number(srgb[2]) * 255,
      b: Number(srgb[3]) * 255,
      a: srgb[4] === undefined ? 1 : Number(srgb[4]),
    };
  }
  const match = value.match(
    /^rgba?\(\s*([\d.]+)\s*,\s*([\d.]+)\s*,\s*([\d.]+)(?:\s*,\s*([\d.]+))?\s*\)$/i,
  );
  if (match === null) {
    throw new Error(`unsupported colour: ${value}`);
  }
  return {
    r: Number(match[1]),
    g: Number(match[2]),
    b: Number(match[3]),
    a: match[4] === undefined ? 1 : Number(match[4]),
  };
}

/** Composes a possibly translucent colour over an opaque backdrop. */
export function composeOver(foreground: Rgba, background: Rgba): Rgba {
  const a = foreground.a + background.a * (1 - foreground.a);
  if (a === 0) {
    return { r: 0, g: 0, b: 0, a: 0 };
  }
  return {
    r:
      (foreground.r * foreground.a +
        background.r * background.a * (1 - foreground.a)) /
      a,
    g:
      (foreground.g * foreground.a +
        background.g * background.a * (1 - foreground.a)) /
      a,
    b:
      (foreground.b * foreground.a +
        background.b * background.a * (1 - foreground.a)) /
      a,
    a,
  };
}

function channelLuminance(channel: number): number {
  const c = channel / 255;
  return c <= 0.04045 ? c / 12.92 : Math.pow((c + 0.055) / 1.055, 2.4);
}

export function relativeLuminance(color: Rgba): number {
  return (
    0.2126 * channelLuminance(color.r) +
    0.7152 * channelLuminance(color.g) +
    0.0722 * channelLuminance(color.b)
  );
}

export function contrastRatio(foreground: Rgba, background: Rgba): number {
  const composed = composeOver(foreground, background);
  const l1 = relativeLuminance(composed);
  const l2 = relativeLuminance(background);
  const lighter = Math.max(l1, l2);
  const darker = Math.min(l1, l2);
  return (lighter + 0.05) / (darker + 0.05);
}
