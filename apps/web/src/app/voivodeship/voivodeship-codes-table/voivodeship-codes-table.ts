import { RouterLink } from '@angular/router';
import { TranslocoPipe } from '@jsverse/transloco';
import { Component, input, output } from '@angular/core';
import { NzButtonComponent } from 'ng-zorro-antd/button';
import { NzIconDirective, provideNzIconsPatch } from 'ng-zorro-antd/icon';
import {
  NzTableCellDirective,
  NzTableComponent,
  NzTbodyComponent,
  NzTheadComponent,
  NzTrDirective,
} from 'ng-zorro-antd/table';

import { PlateComponent } from '../../shared/plate/plate/plate';
import type { TranslatableMessage } from '../../i18n/i18n.types';
import { EnvironmentOutline } from '../../shared/icons/local-icons';

export type VoivodeshipCodeRow = {
  readonly codes: readonly [string, ...string[]];
  readonly county: TranslatableMessage;
  readonly districts: string | null;
  readonly plate: string;
};

export type VoivodeshipMapOpen = {
  readonly code: string;
  readonly trigger: HTMLElement;
};

@Component({
  selector: 'app-voivodeship-codes-table',
  imports: [
    NzButtonComponent,
    NzIconDirective,
    NzTableCellDirective,
    NzTableComponent,
    NzTbodyComponent,
    NzTheadComponent,
    NzTrDirective,
    PlateComponent,
    RouterLink,
    TranslocoPipe,
  ],
  templateUrl: './voivodeship-codes-table.html',
  styleUrl: './voivodeship-codes-table.less',
  host: { class: 'pr-codes-table' },
  providers: [provideNzIconsPatch([EnvironmentOutline])],
})
export class VoivodeshipCodesTable {
  readonly rows = input.required<readonly VoivodeshipCodeRow[]>();
  readonly targetCode = input<string | null>(null);
  readonly mapButtons = input(false);

  readonly mapOpen = output<VoivodeshipMapOpen>();

  protected onMapClick(code: string, event: MouseEvent): void {
    // currentTarget is the <button>; a template ref on nz-button gives the component.
    this.mapOpen.emit({ code, trigger: event.currentTarget as HTMLElement });
  }
}
