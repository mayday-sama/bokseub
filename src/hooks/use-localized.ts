import { useTranslation } from 'react-i18next';

import type { Language } from '@/i18n';

/** Picks the deck title in the current interface language. */
export function useDeckTitle() {
  const { i18n } = useTranslation();
  const language = i18n.language as Language;
  return (deck: { titleEn: string; titleFr: string; titleKo: string }) =>
    language === 'fr' ? deck.titleFr : language === 'ko' ? deck.titleKo : deck.titleEn;
}

/** Korean has no French meaning column: French users see French, everyone else English. */
export function useMeaning() {
  const { i18n } = useTranslation();
  return (card: { meaningEn: string; meaningFr: string }) =>
    i18n.language === 'fr' ? card.meaningFr : card.meaningEn;
}

export function useExample() {
  const { i18n } = useTranslation();
  return (card: { exampleEn: string | null; exampleFr: string | null }) =>
    i18n.language === 'fr' ? card.exampleFr : card.exampleEn;
}
