import { Router } from '@angular/router';
import { TranslocoPipe } from '@jsverse/transloco';
import { NzFlexDirective } from 'ng-zorro-antd/flex';
import { NzInputDirective } from 'ng-zorro-antd/input';
import { Component, computed, inject, input } from '@angular/core';

import { searchRegistryRows } from '../registry-search';
import { countCodeRows } from '../../shared/codes/code-rows';
import { LanguageService } from '../../language/language.service';
import { CodesTable } from '../../shared/codes/codes-table/codes-table';
import { VoivodeshipTabs } from '../../shared/codes/voivodeship-tabs/voivodeship-tabs';
import {
  codeCountsMessage,
  codesTableRow,
  voivodeshipTabLinks,
} from '../../shared/codes/code-messages';

@Component({
  selector: 'app-registry-page',
  imports: [
    CodesTable,
    NzFlexDirective,
    NzInputDirective,
    TranslocoPipe,
    VoivodeshipTabs,
  ],
  templateUrl: './registry-page.html',
  styleUrl: './registry-page.less',
})
export class RegistryPage {
  private readonly languageService = inject(LanguageService);
  private readonly router = inject(Router);

  readonly q = input<string>();

  protected readonly language = this.languageService.language;

  protected readonly matchingRows = computed(() =>
    searchRegistryRows(this.q() ?? ''),
  );

  protected readonly tabLinks = computed(() =>
    voivodeshipTabLinks(this.language()),
  );

  protected readonly counts = computed(() =>
    codeCountsMessage(countCodeRows(this.matchingRows()), this.language()),
  );

  protected readonly tableRows = computed(() =>
    this.matchingRows().map((row) => codesTableRow(row, this.language())),
  );

  protected onSearchInput(event: Event): void {
    const target = event.target;
    if (!(target instanceof HTMLInputElement)) {
      return;
    }
    const value = target.value;
    void this.router.navigate([], {
      queryParams: { q: value === '' ? null : value },
      replaceUrl: true,
    });
  }
}
