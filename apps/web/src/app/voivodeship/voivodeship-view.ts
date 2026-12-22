import { registry } from '@plate-region/plate-data';
import type { Region1 } from '@plate-region/plate-data';
import { voivodeshipSlug } from '@plate-region/plate-domain';

import {
  codeRowsForRegion1,
  countCodeRows,
  type CodeRow,
} from '../shared/codes/code-rows';

export type VoivodeshipView =
  | {
      readonly status: 'found';
      readonly region1: Region1;
      readonly rows: readonly CodeRow[];
      readonly countyCount: number;
      readonly codeCount: number;
    }
  | { readonly status: 'not-found' };

export function voivodeshipView(slug: string): VoivodeshipView {
  const region1 = registry.region1.find(
    (entry) => voivodeshipSlug(entry) === slug,
  );
  if (region1 === undefined) {
    return { status: 'not-found' };
  }

  const rows = codeRowsForRegion1(region1);
  const { countyCount, codeCount } = countCodeRows(rows);

  return {
    status: 'found',
    region1,
    rows,
    countyCount,
    codeCount,
  };
}
