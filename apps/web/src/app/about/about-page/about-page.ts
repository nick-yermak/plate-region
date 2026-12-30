import { Component } from '@angular/core';
import { TranslocoPipe } from '@jsverse/transloco';
import { NzFlexDirective } from 'ng-zorro-antd/flex';

import { registry, warsawDistricts } from '@plate-region/plate-data';

import { actLink } from '../act-link';
import { CardComponent } from '../../shared/card/card/card';
import { PlateComponent } from '../../shared/plate/plate/plate';
import {
  COUNTY_SEATS_ACT,
  EXAMPLE_PLATE,
  REPOSITORY_URL,
  SERVICE_PLATE_ACTS,
} from '../about.constants';

@Component({
  selector: 'app-about-page',
  imports: [CardComponent, NzFlexDirective, PlateComponent, TranslocoPipe],
  templateUrl: './about-page.html',
  styleUrl: './about-page.less',
})
export class AboutPage {
  protected readonly examplePlate = EXAMPLE_PLATE;
  protected readonly repositoryUrl = REPOSITORY_URL;
  protected readonly legalState = {
    date: registry.provenance.legalStateDate,
  };
  protected readonly registryActs = registry.provenance.sources.map((source) =>
    actLink(source.act),
  );
  protected readonly serviceActs = SERVICE_PLATE_ACTS.map((act) =>
    actLink(act),
  );
  protected readonly seatsLink = actLink(COUNTY_SEATS_ACT);
  protected readonly districtSources = warsawDistricts.sources.map(
    (source) => ({
      url: source.url,
      host: new URL(source.url).hostname,
    }),
  );
}
