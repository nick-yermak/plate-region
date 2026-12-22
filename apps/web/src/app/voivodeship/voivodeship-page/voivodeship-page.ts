import { DOCUMENT } from '@angular/common';
import { ActivatedRoute } from '@angular/router';
import { TranslocoPipe } from '@jsverse/transloco';
import { NzFlexDirective } from 'ng-zorro-antd/flex';
import { toSignal } from '@angular/core/rxjs-interop';
import {
  afterNextRender,
  afterRenderEffect,
  Component,
  computed,
  inject,
  Injector,
  input,
  linkedSignal,
  signal,
} from '@angular/core';

import { voivodeshipView } from '../voivodeship-view';
import type { TranslatableMessage } from '../../i18n/i18n.types';
import { voivodeshipRowMapTarget } from '../voivodeship-row-map';
import { LanguageService } from '../../language/language.service';
import { countyHeading } from '../../shared/county/county-heading';
import { VoivodeshipTabs } from '../voivodeship-tabs/voivodeship-tabs';
import type { LoadedDialogMap } from '../../shared/map/dialog-map.types';
import { DIALOG_MAP_LOADER, targetAreaId } from '../../shared/map/dialog-map';
import { VoivodeshipNotFound } from '../voivodeship-not-found/voivodeship-not-found';
import { VoivodeshipMapDialogComponent } from '../../shared/map/voivodeship-map-dialog/voivodeship-map-dialog';
import {
  VoivodeshipCodesTable,
  type VoivodeshipMapOpen,
} from '../voivodeship-codes-table/voivodeship-codes-table';
import {
  formatDistrictList,
  voivodeshipCountsMessage,
  voivodeshipDisplayName,
  voivodeshipHeading,
  voivodeshipLettersLine,
  voivodeshipNavLinks,
} from '../voivodeship-messages';

@Component({
  selector: 'app-voivodeship-page',
  imports: [
    NzFlexDirective,
    TranslocoPipe,
    VoivodeshipCodesTable,
    // Listed for the @defer block; the bundler loads it only when deferred.
    VoivodeshipMapDialogComponent,
    VoivodeshipNotFound,
    VoivodeshipTabs,
  ],
  templateUrl: './voivodeship-page.html',
  styleUrl: './voivodeship-page.less',
})
export class VoivodeshipPage {
  private readonly document = inject(DOCUMENT);
  private readonly injector = inject(Injector);
  private readonly languageService = inject(LanguageService);
  private readonly loadMap = inject(DIALOG_MAP_LOADER);
  private readonly route = inject(ActivatedRoute);

  readonly slug = input.required<string>();

  protected readonly language = this.languageService.language;

  protected readonly view = computed(() => voivodeshipView(this.slug()));

  protected readonly found = computed(() => {
    const view = this.view();
    if (view.status !== 'found') {
      return null;
    }
    const language = this.language();
    return {
      heading: voivodeshipHeading(view, language),
      letters: voivodeshipLettersLine(view, language),
      counts: voivodeshipCountsMessage(view, language),
      tabLinks: voivodeshipNavLinks(language).map((link) => ({
        slug: link.slug,
        label: link.name,
      })),
      rows: view.rows.map((row) => ({
        codes: row.codes,
        county: countyHeading(row.region2),
        districts:
          row.districts === undefined
            ? null
            : formatDistrictList(
                language,
                row.districts.map((district) => district.value),
              ),
        plate: row.plate,
      })),
      targetCode: this.fragment(),
    };
  });

  protected readonly dialogRequested = signal(false);

  // Dialog state belongs to one voivodeship; the router reuses this page for
  // another slug, so every piece resets with it.
  protected readonly dialogOpen = linkedSignal({
    source: this.slug,
    computation: () => false,
  });
  protected readonly dialogLoaded = linkedSignal<
    string,
    LoadedDialogMap | undefined
  >({ source: this.slug, computation: () => undefined });
  protected readonly dialogPlateCode = linkedSignal<string, string | undefined>(
    { source: this.slug, computation: () => undefined },
  );
  protected readonly dialogSelectedId = linkedSignal<
    string,
    string | undefined
  >({ source: this.slug, computation: () => undefined });

  protected readonly dialogTitle = computed<TranslatableMessage>(() => ({
    key: 'map.dialogTitle',
    params: { name: this.dialogVoivodeshipLabel() },
  }));

  protected readonly dialogVoivodeshipLabel = computed(() => {
    const view = this.view();
    return view.status === 'found'
      ? voivodeshipDisplayName(view.region1, this.language())
      : '';
  });

  private readonly fragment = toSignal(this.route.fragment, {
    initialValue: null as string | null,
  });

  private readonly pendingLoad = linkedSignal<string, number | undefined>({
    source: this.slug,
    computation: () => undefined,
  });

  private loadCount = 0;
  private dialogTrigger: HTMLElement | undefined;
  private followedCode: string | undefined;

  constructor() {
    afterRenderEffect(() => {
      // Scroll here instead of withInMemoryScrolling (D-58).
      const fragment = this.fragment();
      this.view();
      if (fragment === null || fragment === '') {
        return;
      }
      const el = this.document.getElementById(fragment);
      (el?.closest('tr') ?? el)?.scrollIntoView();
    });
  }

  protected onMapOpen({ code, trigger }: VoivodeshipMapOpen): void {
    const view = this.view();
    if (view.status !== 'found') {
      return;
    }
    const row = view.rows.find((candidate) => candidate.codes[0] === code);
    if (row === undefined) {
      return;
    }
    const target = voivodeshipRowMapTarget(view.region1, row);
    const load = ++this.loadCount;
    this.pendingLoad.set(load);
    this.loadMap(target).then(
      (loaded) => {
        // A newer click or another slug has replaced this load.
        if (this.pendingLoad() !== load) {
          return;
        }
        this.pendingLoad.set(undefined);
        this.dialogTrigger = trigger;
        this.followedCode = undefined;
        this.dialogLoaded.set(loaded);
        this.dialogPlateCode.set(code);
        this.dialogSelectedId.set(targetAreaId(target));
        this.dialogRequested.set(true);
        this.dialogOpen.set(true);
      },
      () => {
        if (this.pendingLoad() === load) {
          this.pendingLoad.set(undefined);
        }
      },
    );
  }

  protected onDialogAreaSelect(id: string): void {
    this.dialogSelectedId.set(id);
  }

  protected onDialogTableLinkFollow(code: string): void {
    this.followedCode = code;
    this.dialogOpen.set(false);
  }

  protected onDialogClosed(): void {
    this.dialogOpen.set(false);
    const code = this.followedCode;
    this.followedCode = undefined;
    // After the modal has restored focus to its opener.
    afterNextRender(
      () => {
        if (code === undefined) {
          this.dialogTrigger?.focus();
          return;
        }
        // The router ignores a navigation to the fragment already in the URL,
        // so a repeated pick would not scroll without this.
        const link = this.document.getElementById(code);
        link?.closest('tr')?.scrollIntoView();
        link?.focus({ preventScroll: true });
      },
      { injector: this.injector },
    );
  }
}
