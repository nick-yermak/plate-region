import { TestBed } from '@angular/core/testing';
import { provideRouter } from '@angular/router';
import { TranslocoTestingModule } from '@jsverse/transloco';

import { VoivodeshipTabs } from './voivodeship-tabs';
import { TRANSLOCO_TESTING } from '../../../i18n/testing-langs';

function selectedTabTexts(root: HTMLElement): string[] {
  return [...root.querySelectorAll('[role="tab"][aria-selected="true"]')].map(
    (tab) => tab.textContent?.trim() ?? '',
  );
}

describe('VoivodeshipTabs', () => {
  it('marks the current link with aria-current="page"', async () => {
    await TestBed.configureTestingModule({
      imports: [
        VoivodeshipTabs,
        TranslocoTestingModule.forRoot(TRANSLOCO_TESTING),
      ],
      providers: [provideRouter([])],
    }).compileComponents();

    const fixture = TestBed.createComponent(VoivodeshipTabs);
    fixture.componentRef.setInput('links', [
      { slug: 'dolnoslaskie', label: 'Lower Silesian' },
      { slug: 'lubuskie', label: 'Lubusz' },
    ]);
    fixture.componentRef.setInput('currentSlug', 'lubuskie');
    await fixture.whenStable();

    const links = fixture.nativeElement.querySelectorAll(
      'a[nz-tab-link]',
    ) as NodeListOf<HTMLAnchorElement>;
    expect(links).toHaveLength(3);
    expect(links[0].textContent?.trim()).toBe('All');
    expect(links[0].getAttribute('href')).toBe('/registry');
    expect(links[0].getAttribute('aria-current')).toBeNull();
    expect(links[1].getAttribute('aria-current')).toBeNull();
    expect(links[2].getAttribute('aria-current')).toBe('page');
    expect(links[2].textContent?.trim()).toBe('Lubusz');
    expect(links[2].getAttribute('href')).toBe('/registry/lubuskie');
    expect(selectedTabTexts(fixture.nativeElement)).toEqual(['Lubusz']);
  });

  it('marks only All with aria-current="page" when currentSlug is null', async () => {
    await TestBed.configureTestingModule({
      imports: [
        VoivodeshipTabs,
        TranslocoTestingModule.forRoot(TRANSLOCO_TESTING),
      ],
      providers: [provideRouter([])],
    }).compileComponents();

    const fixture = TestBed.createComponent(VoivodeshipTabs);
    fixture.componentRef.setInput('links', [
      { slug: 'dolnoslaskie', label: 'Lower Silesian' },
      { slug: 'lubuskie', label: 'Lubusz' },
    ]);
    fixture.componentRef.setInput('currentSlug', null);
    await fixture.whenStable();

    const links = fixture.nativeElement.querySelectorAll(
      'a[nz-tab-link]',
    ) as NodeListOf<HTMLAnchorElement>;
    expect(links).toHaveLength(3);
    expect(links[0].getAttribute('aria-current')).toBe('page');
    expect(links[1].getAttribute('aria-current')).toBeNull();
    expect(links[2].getAttribute('aria-current')).toBeNull();
    expect(selectedTabTexts(fixture.nativeElement)).toEqual(['All']);
  });
});
