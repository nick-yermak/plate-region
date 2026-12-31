import { TestBed } from '@angular/core/testing';
import { TranslocoTestingModule, TranslocoService } from '@jsverse/transloco';

import { AboutPage } from './about-page';
import { TRANSLOCO_TESTING } from '../../i18n/testing-langs';

const ISAP = 'https://isap.sejm.gov.pl/isap.nsf/DocDetails.xsp?id=';

const MAPS_TEXT_EN =
  'Administrative boundaries and internal sea waters: Państwowy Rejestr Granic (PRG), Główny Urząd Geodezji i Kartografii, as of 2026-11-03 (boundaries) and 2026-05-07 (internal sea waters). County seats: Państwowy Rejestr Nazw Geograficznych (PRNG) of the same office, as of 2026-12-23.';
const MAPS_TEXT_PL =
  'Granice administracyjne i morskie wody wewnętrzne: Państwowy Rejestr Granic (PRG), Główny Urząd Geodezji i Kartografii, stan na 2026-11-03 (granice) i 2026-05-07 (morskie wody wewnętrzne). Siedziby powiatów: Państwowy Rejestr Nazw Geograficznych (PRNG) tego samego urzędu, stan na 2026-12-23.';

describe('AboutPage', () => {
  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [AboutPage, TranslocoTestingModule.forRoot(TRANSLOCO_TESTING)],
    }).compileComponents();
  });

  it('renders the translated heading', async () => {
    TestBed.inject(TranslocoService).setActiveLang('pl');
    const fixture = TestBed.createComponent(AboutPage);
    await fixture.whenStable();

    expect(fixture.nativeElement.querySelector('h1').textContent.trim()).toBe(
      'O aplikacji',
    );
  });

  it('links the sources in order', async () => {
    const fixture = TestBed.createComponent(AboutPage);
    await fixture.whenStable();

    const links = [
      ...(fixture.nativeElement as HTMLElement).querySelectorAll('a'),
    ].map((anchor) => [
      anchor.textContent?.trim(),
      anchor.getAttribute('href'),
    ]);

    expect(links).toEqual([
      ['Dz.U. 2024 poz. 1709', ISAP + 'WDU20240001709'],
      ['Dz.U. 2025 poz. 939', ISAP + 'WDU20250000939'],
      ['Dz.U. 2026 poz. 891', ISAP + 'WDU20260000891'],
      ['Dz.U. 2025 poz. 1326', ISAP + 'WDU20250001326'],
      ['Dz.U. 2023 poz. 1776', ISAP + 'WDU20230001776'],
      ['Dz.U. 2023 poz. 1777', ISAP + 'WDU20230001777'],
      ['M.P. 2017 poz. 853', ISAP + 'WMP20170000853'],
      [
        'pl.wikipedia.org',
        'https://pl.wikipedia.org/w/index.php?title=Tablice_rejestracyjne_w_Polsce&oldid=80939616',
      ],
      [
        'cuk.pl',
        'https://cuk.pl/porady/co-to-za-rejestracja-skroty-oznaczenia-i-rodzaje-tablic-rejestracyjnych',
      ],
      ['Source code on GitHub', 'https://github.com/nick-yermak/plate-region'],
      ['SIL Open Font License 1.1', '/fonts/dinish/OFL.txt'],
      ['SIL Open Font License 1.1', '/fonts/inter/OFL.txt'],
    ]);
  });

  it('shows the map attribution of D-63 in English', async () => {
    const fixture = TestBed.createComponent(AboutPage);
    await fixture.whenStable();

    const paragraphs = [
      ...(fixture.nativeElement as HTMLElement).querySelectorAll('p'),
    ].map((paragraph) => paragraph.textContent?.trim());

    expect(paragraphs.filter((text) => text === MAPS_TEXT_EN)).toHaveLength(1);
  });

  it('shows the map attribution of D-63 in Polish', async () => {
    TestBed.inject(TranslocoService).setActiveLang('pl');
    const fixture = TestBed.createComponent(AboutPage);
    await fixture.whenStable();

    const paragraphs = [
      ...(fixture.nativeElement as HTMLElement).querySelectorAll('p'),
    ].map((paragraph) => paragraph.textContent?.trim());

    expect(paragraphs.filter((text) => text === MAPS_TEXT_PL)).toHaveLength(1);
  });
});
