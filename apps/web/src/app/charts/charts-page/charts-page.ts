import { TranslocoPipe } from '@jsverse/transloco';
import { NzFlexDirective } from 'ng-zorro-antd/flex';
import { Component, computed, inject } from '@angular/core';
import {
  NzCellAlignDirective,
  NzTableCellDirective,
  NzTableComponent,
  NzTbodyComponent,
  NzTheadComponent,
  NzTrDirective,
} from 'ng-zorro-antd/table';

import { chartsView } from '../charts-view';
import { BarChart } from '../bar-chart/bar-chart';
import { CardComponent } from '../../shared/card/card/card';
import { LanguageService } from '../../language/language.service';

@Component({
  selector: 'app-charts-page',
  imports: [
    BarChart,
    CardComponent,
    NzFlexDirective,
    NzCellAlignDirective,
    NzTableCellDirective,
    NzTableComponent,
    NzTbodyComponent,
    NzTheadComponent,
    NzTrDirective,
    TranslocoPipe,
  ],
  templateUrl: './charts-page.html',
  styleUrl: './charts-page.less',
})
export class ChartsPage {
  private readonly languageService = inject(LanguageService);

  protected readonly view = computed(() =>
    chartsView(this.languageService.language()),
  );
}
