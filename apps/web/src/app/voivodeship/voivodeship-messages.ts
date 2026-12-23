import type { Language } from '../i18n/language.types';
import type { VoivodeshipView } from './voivodeship-view';
import type { TranslatableMessage } from '../i18n/i18n.types';
import { voivodeshipDisplayName } from '../shared/codes/code-messages';

export function voivodeshipHeading(
  view: Extract<VoivodeshipView, { status: 'found' }>,
  language: Language,
): TranslatableMessage {
  return {
    key: 'voivodeship.heading',
    params: { name: voivodeshipDisplayName(view.region1, language) },
  };
}

export function voivodeshipLettersLine(
  view: Extract<VoivodeshipView, { status: 'found' }>,
  language: Language,
): TranslatableMessage {
  const letters = new Intl.ListFormat(language, {
    type: 'disjunction',
  }).format([...view.region1.letters]);
  return {
    key: 'voivodeship.letters',
    params: { letters },
  };
}
