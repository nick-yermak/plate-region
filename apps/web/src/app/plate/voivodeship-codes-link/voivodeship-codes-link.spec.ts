import { provideRouter } from '@angular/router';
import { ComponentFixture, TestBed } from '@angular/core/testing';
import { TranslocoService, TranslocoTestingModule } from '@jsverse/transloco';

import type { VoivodeshipLink } from '../plate.types';
import { VoivodeshipCodesLinkComponent } from './voivodeship-codes-link';
import { testingText, TRANSLOCO_TESTING } from '../../i18n/testing-langs';

describe('VoivodeshipCodesLinkComponent', () => {
  async function render(
    link: VoivodeshipLink,
  ): Promise<ComponentFixture<VoivodeshipCodesLinkComponent>> {
    await TestBed.configureTestingModule({
      imports: [
        VoivodeshipCodesLinkComponent,
        TranslocoTestingModule.forRoot(TRANSLOCO_TESTING),
      ],
      providers: [provideRouter([])],
    }).compileComponents();
    TestBed.inject(TranslocoService).setActiveLang('en');
    const fixture = TestBed.createComponent(VoivodeshipCodesLinkComponent);
    fixture.componentRef.setInput('link', link);
    await fixture.whenStable();
    return fixture;
  }

  it('links to the voivodeship fragment with the codes button name', async () => {
    const fixture = await render({ slug: 'pomorskie', fragment: 'GMB' });
    const root = fixture.nativeElement as HTMLElement;
    const link = root.querySelector<HTMLAnchorElement>('a');
    expect(link?.getAttribute('href')).toBe('/voivodeship/pomorskie#GMB');
    expect(link?.textContent?.replace(/\s+/g, ' ').trim()).toBe(
      'Codes in the voivodeship',
    );
  });

  it('links with the codes button name and a fragment', async () => {
    const fixture = await render({ slug: 'dolnoslaskie', fragment: 'DW' });
    const root = fixture.nativeElement as HTMLElement;
    const link = root.querySelector<HTMLAnchorElement>('a.ant-btn');
    expect(link?.classList.contains('ant-btn')).toBe(true);
    expect(link?.getAttribute('href')).toBe('/voivodeship/dolnoslaskie#DW');
    expect(link?.textContent?.replace(/\s+/g, ' ').trim()).toContain(
      testingText('en', 'plate.reading.codesLink'),
    );
  });

  it('links without a fragment', async () => {
    const fixture = await render({ slug: 'mazowieckie', fragment: undefined });
    const root = fixture.nativeElement as HTMLElement;
    const link = root.querySelector<HTMLAnchorElement>('a.ant-btn');
    expect(link?.getAttribute('href')).toBe('/voivodeship/mazowieckie');
    expect(link?.textContent?.replace(/\s+/g, ' ').trim()).toContain(
      testingText('en', 'plate.reading.codesLink'),
    );
  });
});
