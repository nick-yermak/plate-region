import { TestBed } from '@angular/core/testing';
import { provideRouter } from '@angular/router';
import { TranslocoService, TranslocoTestingModule } from '@jsverse/transloco';

import {
  countyMapLoaders,
  registry,
  type Region1,
  type Region2,
} from '@plate-region/plate-data';

import { loadDialogMap } from '../dialog-map';
import type { Language } from '../../../i18n/language.types';
import { TRANSLOCO_TESTING } from '../../../i18n/testing-langs';
import type { LoadedDialogMap, MapTarget } from '../dialog-map.types';
import { VoivodeshipMapDialogComponent } from './voivodeship-map-dialog';

function region1ByLetter(letter: string): Region1 {
  const found = registry.region1.find((region) => region.letters[0] === letter);
  if (found === undefined) {
    throw new Error(`no region1 ${letter}`);
  }
  return found;
}

function region2ByName(name: string, region1Letter: string): Region2 {
  const found = registry.region2.find(
    (region) => region.name === name && region.region1Letter === region1Letter,
  );
  if (found === undefined) {
    throw new Error(`no region2 ${name} under ${region1Letter}`);
  }
  return found;
}

type SeatLabelShot = {
  readonly id: string | null;
  readonly text: string;
  readonly x: string | null;
  readonly y: string | null;
  readonly forced: string | null;
  readonly display: string;
};

const PANEL_CASES: readonly {
  readonly id: string;
  readonly target: MapTarget;
  readonly selectedId: string;
  readonly lines: readonly string[];
}[] = [
  {
    id: 'GD',
    target: {
      kind: 'voivodeship',
      region1: region1ByLetter('G'),
      filled: undefined,
    },
    selectedId: 'GD',
    lines: ['Gdańsk', 'Codes: GD, XD', 'Voivodeship: Test'],
  },
  {
    id: 'DJE',
    target: {
      kind: 'voivodeship',
      region1: region1ByLetter('D'),
      filled: undefined,
    },
    selectedId: 'DJE',
    lines: ['Jelenia Góra (county)', 'Codes: DJE, VJE', 'Voivodeship: Test'],
  },
  {
    id: 'GMB',
    target: {
      kind: 'voivodeship',
      region1: region1ByLetter('G'),
      filled: undefined,
    },
    selectedId: 'GMB',
    lines: [
      'Malbork, malborski county',
      'Codes: GMB, XMB',
      'Voivodeship: Test',
    ],
  },
  {
    id: 'Mokotów',
    target: {
      kind: 'warsaw',
      region1: region1ByLetter('W'),
      districts: ['Mokotów'],
      filled: region2ByName('m.st. Warszawa', 'W'),
    },
    selectedId: 'Mokotów',
    lines: ['Mokotów, Warsaw', 'Codes: WE, AE', 'Voivodeship: Test'],
  },
];

function seatLabelSnapshot(root: ParentNode): SeatLabelShot[] {
  return [...root.querySelectorAll('svg.labels text[data-area-id]')].map(
    (el) => ({
      id: el.getAttribute('data-area-id'),
      text: el.textContent?.replace(/\s+/g, ' ').trim() ?? '',
      x: el.getAttribute('x'),
      y: el.getAttribute('y'),
      forced: el.getAttribute('data-forced'),
      display: getComputedStyle(el).display,
    }),
  );
}

describe('VoivodeshipMapDialogComponent', () => {
  async function render(
    open: boolean,
    selectedId = 'GMB',
    options?: { filled?: Region2; plateCode?: string },
  ) {
    const map = await countyMapLoaders['G']();
    const region1 = registry.region1.find(
      (region) => region.letters[0] === 'G',
    );
    if (region1 === undefined) {
      throw new Error('no region1 G');
    }
    const filled = options?.filled ?? region2ByName('malborski', 'G');
    const plateCode = options?.plateCode ?? 'GMB';
    const loaded: LoadedDialogMap = {
      target: {
        kind: 'voivodeship',
        region1,
        filled,
      },
      map,
    };
    await TestBed.configureTestingModule({
      imports: [
        VoivodeshipMapDialogComponent,
        TranslocoTestingModule.forRoot(TRANSLOCO_TESTING),
      ],
      providers: [provideRouter([{ path: 'voivodeship/:slug', children: [] }])],
    }).compileComponents();
    const fixture = TestBed.createComponent(VoivodeshipMapDialogComponent);
    fixture.componentRef.setInput('open', open);
    fixture.componentRef.setInput('loaded', loaded);
    fixture.componentRef.setInput('plateCode', plateCode);
    fixture.componentRef.setInput('language', 'en');
    fixture.componentRef.setInput('title', {
      key: 'map.dialogTitle',
      params: { name: 'Pomeranian' },
    });
    fixture.componentRef.setInput('voivodeshipLabel', 'Pomeranian');
    fixture.componentRef.setInput('selectedId', selectedId);
    fixture.detectChanges();
    await fixture.whenStable();
    return { fixture, root: fixture.nativeElement as HTMLElement, loaded };
  }

  async function renderOpenPanel(
    target: MapTarget,
    language: Language,
    selectedId: string,
  ) {
    const loaded = await loadDialogMap(target);
    await TestBed.configureTestingModule({
      imports: [
        VoivodeshipMapDialogComponent,
        TranslocoTestingModule.forRoot(TRANSLOCO_TESTING),
      ],
      providers: [provideRouter([{ path: 'voivodeship/:slug', children: [] }])],
    }).compileComponents();
    const fixture = TestBed.createComponent(VoivodeshipMapDialogComponent);
    fixture.componentRef.setInput('open', true);
    fixture.componentRef.setInput('loaded', loaded);
    fixture.componentRef.setInput('language', language);
    fixture.componentRef.setInput('title', {
      key: 'map.dialogTitle',
      params: { name: 'Test' },
    });
    fixture.componentRef.setInput('voivodeshipLabel', 'Test');
    fixture.componentRef.setInput('selectedId', selectedId);
    TestBed.inject(TranslocoService).setActiveLang(language);
    fixture.detectChanges();
    await fixture.whenStable();
    await fixtureWhenModal();
    return { fixture, root: fixture.nativeElement as HTMLElement, loaded };
  }

  function panelLines(root: HTMLElement): string[] {
    const panel =
      document.querySelector('.map-dialog-panel') ??
      root.querySelector('.map-dialog-panel');
    return [...(panel?.querySelectorAll('p') ?? [])].map(
      (el) => el.textContent?.replace(/\s+/g, ' ').trim() ?? '',
    );
  }

  function areaIds(loaded: LoadedDialogMap): string[] {
    if ('districts' in loaded.map) {
      return loaded.map.districts.map((district) => district.name);
    }
    return loaded.map.counties.map(
      (county) => `${loaded.target.region1.letters[0]}${county.firstSuffix}`,
    );
  }

  it('keeps nz-modal out of the DOM when closed', async () => {
    const { root } = await render(false);
    expect(root.querySelector('nz-modal')).toBeNull();
    expect(document.querySelector('.ant-modal')).toBeNull();
  });

  it('opens with the title only, map and panel', async () => {
    const { root } = await render(true);
    await fixtureWhenModal();
    const modal = document.querySelector('.ant-modal') ?? root;
    const titleText = (
      modal.querySelector('.ant-modal-title')?.textContent ?? ''
    )
      .replace(/\s+/g, ' ')
      .trim();
    expect(titleText).toBe('Pomeranian Voivodeship');
    expect(
      document.querySelector('app-county-map') ??
        root.querySelector('app-county-map'),
    ).not.toBeNull();
    expect(
      document.querySelector('.map-dialog-panel') ??
        root.querySelector('.map-dialog-panel'),
    ).not.toBeNull();
  });

  it('updates the panel heading after areaSelect', async () => {
    const { fixture, root } = await render(true);
    await fixtureWhenModal();
    const selected: string[] = [];
    fixture.componentInstance.areaSelect.subscribe((id) => selected.push(id));
    const map =
      document.querySelector('app-county-map') ??
      root.querySelector('app-county-map');
    const area = map?.querySelector(
      'path.area[data-id="GDA"]',
    ) as HTMLElement | null;
    area?.dispatchEvent(new MouseEvent('click', { bubbles: true }));
    fixture.detectChanges();
    await fixture.whenStable();
    expect(selected).toEqual(['GDA']);
    fixture.componentRef.setInput('selectedId', 'GDA');
    fixture.detectChanges();
    await fixture.whenStable();
    const panel =
      document.querySelector('.map-dialog-panel') ??
      root.querySelector('.map-dialog-panel');
    expect(panel?.textContent).toContain('gdański');
  });

  it('emits closed from Zamknij / Close', async () => {
    const { fixture } = await render(true);
    await fixtureWhenModal();
    const closed: boolean[] = [];
    fixture.componentInstance.closed.subscribe(() => closed.push(true));
    const button = [...document.querySelectorAll('button')].find((node) =>
      node.textContent?.includes('Close'),
    ) as HTMLButtonElement | undefined;
    button?.click();
    fixture.detectChanges();
    await fixture.whenStable();
    await vi.waitFor(() => {
      expect(closed.length).toBeGreaterThanOrEqual(1);
    });
    expect(closed[0]).toBe(true);
  });

  it('emits the fragment on a plain click of the panel link', async () => {
    const { fixture } = await render(true);
    await fixtureWhenModal();
    const followed: string[] = [];
    fixture.componentInstance.tableLinkFollow.subscribe((fragment: string) =>
      followed.push(fragment),
    );
    const link = document.querySelector(
      '.map-dialog-panel a',
    ) as HTMLAnchorElement | null;
    expect(link).not.toBeNull();
    link?.dispatchEvent(
      new MouseEvent('click', { bubbles: true, cancelable: true }),
    );
    // Let the RouterLink navigation settle before teardown.
    await fixture.whenStable();
    expect(followed).toEqual(['GMB']);
  });

  it('does not emit the fragment on a ctrl click of the panel link', async () => {
    const { fixture } = await render(true);
    await fixtureWhenModal();
    const followed: string[] = [];
    fixture.componentInstance.tableLinkFollow.subscribe((fragment: string) =>
      followed.push(fragment),
    );
    const link = document.querySelector(
      '.map-dialog-panel a',
    ) as HTMLAnchorElement | null;
    expect(link).not.toBeNull();
    link?.dispatchEvent(
      new MouseEvent('click', {
        bubbles: true,
        cancelable: true,
        ctrlKey: true,
      }),
    );
    expect(followed).toEqual([]);
  });

  it('keeps every label in place when any county is selected', async () => {
    const filled = region2ByName('Gdańsk', 'G');
    const { fixture, root, loaded } = await render(true, 'GD', {
      filled,
      plateCode: 'GD',
    });
    await fixtureWhenModal();
    const map =
      document.querySelector('app-county-map') ??
      root.querySelector('app-county-map');
    expect(map).not.toBeNull();
    await vi.waitFor(() => {
      expect(
        (map ?? document).querySelectorAll('svg.labels text[data-area-id]')
          .length,
      ).toBeGreaterThan(0);
    });
    const host = map ?? document;
    const baseline = seatLabelSnapshot(host);
    expect(baseline.length).toBeGreaterThan(0);
    const countyIds = loaded.map.counties.map(
      (entry) => `${loaded.target.region1.letters[0]}${entry.firstSuffix}`,
    );
    expect(countyIds).toContain('GTC');
    expect(countyIds).toContain('GSZ');
    expect(countyIds).toContain('GST');
    for (const id of countyIds) {
      fixture.componentRef.setInput('selectedId', id);
      fixture.detectChanges();
      await fixture.whenStable();
      expect(seatLabelSnapshot(host)).toEqual(baseline);
    }
  });

  it.each(PANEL_CASES)(
    'shows heading, codes and voivodeship for $id',
    async ({ target, selectedId, lines }) => {
      const { root } = await renderOpenPanel(target, 'en', selectedId);
      expect(panelLines(root)).toEqual(lines);
    },
  );

  it.each(['en', 'pl'] as const)(
    'shows no panel label without a value for any county or district (%s)',
    async (language) => {
      const warsawTarget: MapTarget = {
        kind: 'warsaw',
        region1: region1ByLetter('W'),
        districts: ['Mokotów'],
        filled: region2ByName('m.st. Warszawa', 'W'),
      };
      const { fixture, root } = await renderOpenPanel(
        warsawTarget,
        language,
        'Mokotów',
      );
      const badIds: string[] = [];
      let checked = 0;

      async function checkAreas(loaded: LoadedDialogMap): Promise<void> {
        fixture.componentRef.setInput('loaded', loaded);
        fixture.detectChanges();
        await fixture.whenStable();
        for (const id of areaIds(loaded)) {
          fixture.componentRef.setInput('selectedId', id);
          fixture.detectChanges();
          await fixture.whenStable();
          const lines = panelLines(root);
          expect(lines.length).toBeGreaterThan(0);
          checked += 1;
          if (lines.some((line) => line === '' || line.endsWith(':'))) {
            badIds.push(id);
          }
        }
      }

      await checkAreas(await loadDialogMap(warsawTarget));
      for (const region1 of registry.region1) {
        await checkAreas(
          await loadDialogMap({
            kind: 'voivodeship',
            region1,
            filled: undefined,
          }),
        );
      }

      expect(checked).toBe(398);
      expect(badIds).toEqual([]);
    },
    20_000,
  );
});

async function fixtureWhenModal(): Promise<void> {
  await vi.waitFor(() => {
    expect(document.querySelector('.ant-modal')).not.toBeNull();
  });
}
