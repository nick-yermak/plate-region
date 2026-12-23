import { Router } from '@angular/router';
import { TranslocoPipe } from '@jsverse/transloco';
import { NzFlexDirective } from 'ng-zorro-antd/flex';
import { NzIconDirective } from 'ng-zorro-antd/icon';
import { NzButtonComponent } from 'ng-zorro-antd/button';
import {
  Component,
  computed,
  ElementRef,
  inject,
  input,
  viewChild,
} from '@angular/core';
import {
  NzInputDirective,
  NzInputSuffixDirective,
  NzInputWrapperComponent,
} from 'ng-zorro-antd/input';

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
    NzButtonComponent,
    NzFlexDirective,
    NzIconDirective,
    NzInputDirective,
    NzInputSuffixDirective,
    NzInputWrapperComponent,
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

  protected readonly tabLinks = computed(() =>
    voivodeshipTabLinks(this.language()),
  );

  protected readonly counts = computed(() =>
    codeCountsMessage(countCodeRows(this.matchingRows()), this.language()),
  );

  protected readonly tableRows = computed(() =>
    this.matchingRows().map((row) => codesTableRow(row, this.language())),
  );

  private readonly language = this.languageService.language;

  private readonly matchingRows = computed(() =>
    searchRegistryRows(this.q() ?? ''),
  );

  private readonly searchField =
    viewChild.required<ElementRef<HTMLInputElement>>('searchField');

  protected onSearchInput(event: Event): void {
    const target = event.target;
    if (!(target instanceof HTMLInputElement)) {
      return;
    }
    this.setQuery(target.value);
  }

  protected onClear(): void {
    this.setQuery('');
    // The clicked button is removed, so focus would fall back to the body.
    this.searchField().nativeElement.focus();
  }

  private setQuery(value: string): void {
    void this.router.navigate([], {
      queryParams: { q: value === '' ? null : value },
      replaceUrl: true,
    });
  }
}
