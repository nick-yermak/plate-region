import { RouterLink } from '@angular/router';
import { Component, input } from '@angular/core';
import { TranslocoPipe } from '@jsverse/transloco';
import { NzButtonComponent } from 'ng-zorro-antd/button';
import { NzIconDirective, provideNzIconsPatch } from 'ng-zorro-antd/icon';

import type { VoivodeshipLink } from '../plate.types';
import { UnorderedListOutline } from '../../shared/icons/local-icons';

@Component({
  selector: 'app-voivodeship-codes-link',
  imports: [NzButtonComponent, NzIconDirective, RouterLink, TranslocoPipe],
  providers: [provideNzIconsPatch([UnorderedListOutline])],
  templateUrl: './voivodeship-codes-link.html',
})
export class VoivodeshipCodesLinkComponent {
  readonly link = input.required<VoivodeshipLink>();
}
