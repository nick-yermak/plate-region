import { actLink } from './act-link';

const ISAP = 'https://isap.sejm.gov.pl/isap.nsf/DocDetails.xsp?id=';

describe('actLink', () => {
  it('maps Dz.U. 2024 poz. 1709 to its ISAP address', () => {
    expect(actLink('Dz.U. 2024 poz. 1709')).toEqual({
      act: 'Dz.U. 2024 poz. 1709',
      url: ISAP + 'WDU20240001709',
    });
  });

  it('maps Dz.U. 2025 poz. 939 to its ISAP address', () => {
    expect(actLink('Dz.U. 2025 poz. 939')).toEqual({
      act: 'Dz.U. 2025 poz. 939',
      url: ISAP + 'WDU20250000939',
    });
  });

  it('maps M.P. 2017 poz. 853 to its ISAP address', () => {
    expect(actLink('M.P. 2017 poz. 853')).toEqual({
      act: 'M.P. 2017 poz. 853',
      url: ISAP + 'WMP20170000853',
    });
  });

  it('throws on an unknown act format', () => {
    expect(() => actLink('Dz. U. z 2024 r. poz. 1709')).toThrow(
      'unknown act format: Dz. U. z 2024 r. poz. 1709',
    );
  });
});
