import type { ActLink } from './about.types';

const ACT_PATTERN = /^(Dz\.U\.|M\.P\.) (\d{4}) poz\. (\d+)$/;
const ISAP = 'https://isap.sejm.gov.pl/isap.nsf/DocDetails.xsp?id=';

export function actLink(act: string): ActLink {
  const match = ACT_PATTERN.exec(act);
  if (match === null) {
    throw new Error(`unknown act format: ${act}`);
  }
  const prefix = match[1] === 'Dz.U.' ? 'WDU' : 'WMP';
  const year = match[2];
  const number = match[3].padStart(7, '0');
  return { act, url: `${ISAP}${prefix}${year}${number}` };
}
