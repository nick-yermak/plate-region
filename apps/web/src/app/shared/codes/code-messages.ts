import { registry } from '@plate-region/plate-data';
import type { Region1 } from '@plate-region/plate-data';
import { voivodeshipSlug } from '@plate-region/plate-domain';

import type { CodeRow } from './code-rows';
import { pluralKey } from '../../i18n/plural-key';
import { countyHeading } from '../county/county-heading';
import type { Language } from '../../i18n/language.types';
import type { CodesTableRow } from './codes-table/codes-table';
import type { TranslatableMessage } from '../../i18n/i18n.types';

export type CodeCountsMessage = {
  readonly key: 'codes.counts';
  readonly counties: TranslatableMessage;
  readonly codes: TranslatableMessage;
};

export function voivodeshipDisplayName(
  region1: Region1,
  language: Language,
): string {
  return language === 'pl' ? region1.name : region1.nameEn.value;
}

export function formatDistrictList(
  language: Language,
  districts: readonly string[],
): string {
  return new Intl.ListFormat(language, { type: 'conjunction' }).format([
    ...districts,
  ]);
}

export function codeCountsMessage(
  counts: { readonly countyCount: number; readonly codeCount: number },
  language: Language,
): CodeCountsMessage {
  return {
    key: 'codes.counts',
    counties: {
      key: pluralKey('codes.counties', counts.countyCount, language),
      params: { count: counts.countyCount },
    },
    codes: {
      key: pluralKey('codes.codes', counts.codeCount, language),
      params: { count: counts.codeCount },
    },
  };
}

export function voivodeshipTabLinks(
  language: Language,
): { slug: string; label: string }[] {
  return registry.region1.map((region1) => ({
    slug: voivodeshipSlug(region1),
    label: voivodeshipDisplayName(region1, language),
  }));
}

export function codesTableRow(row: CodeRow, language: Language): CodesTableRow {
  return {
    codes: row.codes,
    county: countyHeading(row.region2),
    districts:
      row.districts === undefined
        ? null
        : formatDistrictList(
            language,
            row.districts.map((district) => district.value),
          ),
    plate: row.plate,
  };
}
