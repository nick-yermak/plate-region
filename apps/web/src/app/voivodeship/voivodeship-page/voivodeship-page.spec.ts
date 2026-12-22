import { By } from '@angular/platform-browser';
import { TestBed } from '@angular/core/testing';
import { provideRouter } from '@angular/router';
import { TranslocoService, TranslocoTestingModule } from '@jsverse/transloco';

import { stableExamplePlateForCode } from '@plate-region/plate-domain';

import { VoivodeshipPage } from './voivodeship-page';
import { PlateComponent } from '../../shared/plate/plate/plate';
import { LanguageService } from '../../language/language.service';
import { testingText, TRANSLOCO_TESTING } from '../../i18n/testing-langs';
import { DIALOG_MAP_LOADER, loadDialogMap } from '../../shared/map/dialog-map';
import type {
  LoadedDialogMap,
  MapTarget,
} from '../../shared/map/dialog-map.types';

describe('VoivodeshipPage', () => {
  beforeEach(async () => {
    localStorage.clear();
    await TestBed.configureTestingModule({
      imports: [
        VoivodeshipPage,
        TranslocoTestingModule.forRoot(TRANSLOCO_TESTING),
      ],
      providers: [provideRouter([])],
    }).compileComponents();
    TestBed.inject(LanguageService).setLanguage('en');
  });

  afterEach(() => {
    localStorage.clear();
  });

  async function renderPage(slug: string) {
    const fixture = TestBed.createComponent(VoivodeshipPage);
    fixture.componentRef.setInput('slug', slug);
    await fixture.whenStable();
    return fixture;
  }

  // resolve() queues the loader's .then; wait a task for it, then for the
  // render and the @defer loading it starts.
  async function settleAfterLoad(fixture: { whenStable(): Promise<unknown> }) {
    await new Promise((resolve) => setTimeout(resolve));
    await fixture.whenStable();
  }

  it('renders the stable example plate for #DW on dolnoslaskie', async () => {
    const fixture = await renderPage('dolnoslaskie');
    const row = fixture.nativeElement.querySelector(
      'tr:has(#DW)',
    ) as HTMLElement | null;
    expect(row).not.toBeNull();
    const plate = fixture.debugElement
      .query(By.css('tr:has(#DW)'))
      ?.query(By.directive(PlateComponent))
      ?.injector.get(PlateComponent);
    expect(plate?.plate()).toBe(stableExamplePlateForCode('DW'));
    const headers = [
      ...(fixture.nativeElement.querySelectorAll(
        'thead th',
      ) as NodeListOf<HTMLElement>),
    ].map((th) => th.textContent?.trim());
    expect(headers).toEqual(['County', 'Codes', 'Example plate']);
  });

  it('shows not-found heading and a home link for foo', async () => {
    const fixture = await renderPage('foo');
    const heading = fixture.nativeElement.querySelector(
      'h1',
    ) as HTMLElement | null;
    expect(heading?.textContent?.trim()).toBe(
      testingText('en', 'voivodeship.notFound.heading'),
    );
    const home = fixture.nativeElement.querySelector(
      'a[href="/"]',
    ) as HTMLAnchorElement | null;
    expect(home).not.toBeNull();
    expect(home?.textContent?.trim()).toBe(
      testingText('en', 'voivodeship.notFound.backHome'),
    );
  });

  it('shows the Polish counts line for opolskie', async () => {
    // Counts from registry source (not project code):
    // counties: grep -c "region1Letter: 'O'" libs/plate-data/src/lib/pl/registry.ts → 12
    // codes: awk over O suffix arrays → 13; pl many → "12 powiatów · 13 kodów"
    TestBed.inject(LanguageService).setLanguage('pl');
    TestBed.inject(TranslocoService).setActiveLang('pl');
    const fixture = await renderPage('opolskie');
    const text = (fixture.nativeElement as HTMLElement).textContent ?? '';
    expect(text).toContain('12 powiatów · 13 kodów');
  });

  it('shows the second row when the first map load resolves last', async () => {
    const calls: {
      target: MapTarget;
      resolve: (value: LoadedDialogMap) => void;
    }[] = [];
    await TestBed.resetTestingModule();
    await TestBed.configureTestingModule({
      imports: [
        VoivodeshipPage,
        TranslocoTestingModule.forRoot(TRANSLOCO_TESTING),
      ],
      providers: [
        provideRouter([]),
        {
          provide: DIALOG_MAP_LOADER,
          useValue: (target: MapTarget) =>
            new Promise<LoadedDialogMap>((resolve) => {
              calls.push({ target, resolve });
            }),
        },
      ],
    }).compileComponents();
    TestBed.inject(LanguageService).setLanguage('en');

    const fixture = TestBed.createComponent(VoivodeshipPage);
    fixture.componentRef.setInput('slug', 'dolnoslaskie');
    await fixture.whenStable();

    const dwButton = fixture.nativeElement.querySelector(
      'tr:has(#DW) button.map-button',
    ) as HTMLButtonElement | null;
    const dwrButton = fixture.nativeElement.querySelector(
      'tr:has(#DWR) button.map-button',
    ) as HTMLButtonElement | null;
    expect(dwButton).not.toBeNull();
    expect(dwrButton).not.toBeNull();
    dwButton?.click();
    await vi.waitFor(() => expect(calls.length).toBe(1));
    dwrButton?.click();
    await vi.waitFor(() => expect(calls.length).toBe(2));
    const first = calls[0];
    const second = calls[1];
    if (first === undefined || second === undefined) {
      throw new Error('expected two held loads');
    }
    second.resolve(await loadDialogMap(second.target));
    await vi.waitFor(() => {
      expect(
        document.querySelector('.map-dialog-panel')?.textContent,
      ).toContain('Wrocław (county)');
    });
    first.resolve(await loadDialogMap(first.target));
    await settleAfterLoad(fixture);
    const panel = document.querySelector('.map-dialog-panel');
    expect(panel?.textContent).toContain('Wrocław (county)');
    expect(panel?.textContent).not.toContain('Wrocław (city)');
  });

  it('opens no dialog when the slug changes during a map load', async () => {
    const calls: {
      target: MapTarget;
      resolve: (value: LoadedDialogMap) => void;
    }[] = [];
    await TestBed.resetTestingModule();
    await TestBed.configureTestingModule({
      imports: [
        VoivodeshipPage,
        TranslocoTestingModule.forRoot(TRANSLOCO_TESTING),
      ],
      providers: [
        provideRouter([]),
        {
          provide: DIALOG_MAP_LOADER,
          useValue: (target: MapTarget) =>
            new Promise<LoadedDialogMap>((resolve) => {
              calls.push({ target, resolve });
            }),
        },
      ],
    }).compileComponents();
    TestBed.inject(LanguageService).setLanguage('en');

    const fixture = TestBed.createComponent(VoivodeshipPage);
    fixture.componentRef.setInput('slug', 'dolnoslaskie');
    await fixture.whenStable();

    const dwButton = fixture.nativeElement.querySelector(
      'tr:has(#DW) button.map-button',
    ) as HTMLButtonElement | null;
    expect(dwButton).not.toBeNull();
    dwButton?.click();
    await vi.waitFor(() => expect(calls.length).toBe(1));
    fixture.componentRef.setInput('slug', 'opolskie');
    fixture.detectChanges();
    await fixture.whenStable();
    const pending = calls[0];
    if (pending === undefined) {
      throw new Error('expected a held load');
    }
    pending.resolve(await loadDialogMap(pending.target));
    await settleAfterLoad(fixture);
    expect(document.querySelector('.ant-modal')).toBeNull();
    expect(
      fixture.nativeElement.querySelector('app-voivodeship-map-dialog'),
    ).toBeNull();
  });
});
