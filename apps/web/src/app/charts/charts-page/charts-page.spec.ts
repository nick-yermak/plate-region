import { DeferBlockBehavior, TestBed } from '@angular/core/testing';
import { TranslocoTestingModule, TranslocoService } from '@jsverse/transloco';

import { ChartsPage } from './charts-page';
import { TRANSLOCO_TESTING } from '../../i18n/testing-langs';
import { LanguageService } from '../../language/language.service';

describe('ChartsPage', () => {
  beforeEach(async () => {
    localStorage.clear();
    await TestBed.configureTestingModule({
      imports: [ChartsPage, TranslocoTestingModule.forRoot(TRANSLOCO_TESTING)],
      deferBlockBehavior: DeferBlockBehavior.Manual,
    }).compileComponents();
  });

  afterEach(() => {
    localStorage.clear();
  });

  it('renders the Polish summary and table while charts stay deferred', async () => {
    TestBed.inject(LanguageService).setLanguage('pl');
    TestBed.inject(TranslocoService).setActiveLang('pl');
    const fixture = TestBed.createComponent(ChartsPage);
    await fixture.whenStable();

    const root = fixture.nativeElement as HTMLElement;
    expect(root.querySelector('h1')?.textContent?.trim()).toBe('Wykresy');
    expect(root.querySelector('p')?.textContent?.trim()).toBe(
      'W Polsce jest 689 kodów powiatów: 158 dwuznakowych i 531 trzyznakowych.',
    );

    const rows = root.querySelectorAll('tbody tr');
    expect(rows).toHaveLength(16);
    const firstCells = rows[0]?.querySelectorAll('td');
    expect(firstCells?.[0]?.textContent?.trim()).toBe('mazowieckie');
    expect(firstCells?.[1]?.textContent?.trim()).toBe('124');
    expect(firstCells?.[2]?.textContent?.trim()).toBe('48 (39%)');
    expect(root.querySelector('app-bar-chart')).toBeNull();
  });
});
