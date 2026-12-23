import { RouterLink } from '@angular/router';
import { TranslocoPipe } from '@jsverse/transloco';
import { Component, computed, input } from '@angular/core';
import {
  NzTabComponent,
  NzTabLinkDirective,
  NzTabLinkTemplateDirective,
  NzTabsComponent,
} from 'ng-zorro-antd/tabs';

export type VoivodeshipTabLink = {
  readonly slug: string;
  readonly label: string;
};

@Component({
  selector: 'app-voivodeship-tabs',
  imports: [
    NzTabComponent,
    NzTabLinkDirective,
    NzTabLinkTemplateDirective,
    NzTabsComponent,
    RouterLink,
    TranslocoPipe,
  ],
  templateUrl: './voivodeship-tabs.html',
  styleUrl: './voivodeship-tabs.less',
})
export class VoivodeshipTabs {
  readonly links = input.required<readonly VoivodeshipTabLink[]>();
  readonly currentSlug = input.required<string | null>();

  // "All" comes first and has no slug, so a missing slug gives index 0.
  protected readonly selectedIndex = computed(
    () =>
      this.links().findIndex((link) => link.slug === this.currentSlug()) + 1,
  );

  // Only the URL selects a tab; a ctrl-click opens a page elsewhere.
  protected readonly keepSelection = (): boolean => false;
}
