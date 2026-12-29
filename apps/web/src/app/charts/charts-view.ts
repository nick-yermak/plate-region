import { codeCountsByRegion1 } from '@plate-region/plate-domain';

import type { Language } from '../i18n/language.types';
import type { ChartBar, ChartRow, ChartsView } from './charts.types';
import { voivodeshipDisplayName } from '../shared/codes/code-messages';

export function chartsView(language: Language): ChartsView {
  const counts = codeCountsByRegion1();
  const percent = new Intl.NumberFormat(language, { style: 'percent' });
  const named = counts.map((entry) => ({
    entry,
    name: voivodeshipDisplayName(entry.region1, language),
  }));

  const byTotal = [...named].sort(
    (left, right) => right.entry.total - left.entry.total,
  );
  const byShare = [...named].sort(
    (left, right) =>
      right.entry.twoCharacter / right.entry.total -
      left.entry.twoCharacter / left.entry.total,
  );

  const codeBars: ChartBar[] = byTotal.map(({ entry, name }) => ({
    name,
    counts: [entry.total],
    label: String(entry.total),
  }));
  const shareBars: ChartBar[] = byShare.map(({ entry, name }) => ({
    name,
    counts: [entry.twoCharacter, entry.threeCharacter],
    label: percent.format(entry.twoCharacter / entry.total),
  }));
  const rows: ChartRow[] = byTotal.map(({ entry, name }) => ({
    name,
    codes: entry.total,
    twoCharacter: entry.twoCharacter,
    twoCharacterShare: percent.format(entry.twoCharacter / entry.total),
  }));

  return {
    totals: {
      codes: counts.reduce((sum, entry) => sum + entry.total, 0),
      two: counts.reduce((sum, entry) => sum + entry.twoCharacter, 0),
      three: counts.reduce((sum, entry) => sum + entry.threeCharacter, 0),
    },
    codeBars,
    shareBars,
    rows,
  };
}
