import { countySeat, registry } from '@plate-region/plate-data';

import { codeRowsForRegion1, type CodeRow } from '../shared/codes/code-rows';

export const registryRows = registry.region1.flatMap(codeRowsForRegion1);

// The table shows "powiat" / "county", but the act name does not contain the word.
const IGNORED_WORDS: ReadonlySet<string> = new Set(['powiat', 'county']);

const indexedRows = registryRows.map((row) => ({
  row,
  words: searchWords(
    [
      countySeat(row.region2),
      row.region2.name,
      ...(row.districts?.map((district) => district.value) ?? []),
      ...row.codes,
    ].join(' '),
  ),
}));

function searchWords(text: string): string[] {
  return (
    text
      .toLowerCase()
      // NFD does not decompose ł.
      .replaceAll('ł', 'l')
      .normalize('NFD')
      .replace(/\p{M}/gu, '')
      .split(/[^\p{L}\p{N}]/u)
      .filter((word) => word !== '')
  );
}

export function searchRegistryRows(query: string): readonly CodeRow[] {
  const queryWords = searchWords(query).filter(
    (word) => !IGNORED_WORDS.has(word),
  );
  if (queryWords.length === 0) {
    return registryRows;
  }
  return indexedRows
    .filter(({ words }) =>
      queryWords.every((queryWord) =>
        words.some((word) => word.startsWith(queryWord)),
      ),
    )
    .map(({ row }) => row);
}
