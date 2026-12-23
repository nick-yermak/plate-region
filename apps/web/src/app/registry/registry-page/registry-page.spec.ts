import { TestBed } from '@angular/core/testing';
import { provideRouter } from '@angular/router';
import { TranslocoTestingModule, TranslocoService } from '@jsverse/transloco';

import { RegistryPage } from './registry-page';
import { TRANSLOCO_TESTING } from '../../i18n/testing-langs';
import { LanguageService } from '../../language/language.service';

describe('RegistryPage', () => {
  beforeEach(async () => {
    localStorage.clear();
    await TestBed.configureTestingModule({
      imports: [
        RegistryPage,
        TranslocoTestingModule.forRoot(TRANSLOCO_TESTING),
      ],
      providers: [provideRouter([])],
    }).compileComponents();
  });

  afterEach(() => {
    localStorage.clear();
  });

  it('renders the translated heading', async () => {
    TestBed.inject(LanguageService).setLanguage('pl');
    TestBed.inject(TranslocoService).setActiveLang('pl');
    const fixture = TestBed.createComponent(RegistryPage);
    await fixture.whenStable();

    expect(fixture.nativeElement.querySelector('h1').textContent.trim()).toBe(
      'Rejestr',
    );
  });
});
