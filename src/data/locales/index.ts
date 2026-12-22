import { enLocale } from './en';
import { hinglishLocale } from './hinglish';
import type { Language, LocaleDictionary } from './types';

export type {
  CharacterId,
  ChoiceStyle,
  InteractableId,
  Language,
  LocaleDictionary,
  TaskId,
  TeammateId
} from './types';

const STORAGE_KEY = 'group-project-exe:language';
const DEFAULT_LANGUAGE: Language = 'hinglish';

const LOCALES: Record<Language, LocaleDictionary> = {
  hinglish: hinglishLocale,
  en: enLocale
};

export function isValidLanguage(value: unknown): value is Language {
  return value === 'hinglish' || value === 'en';
}

export function loadSavedLanguage(): Language {
  try {
    const saved = window.localStorage.getItem(STORAGE_KEY);
    if (isValidLanguage(saved)) {
      return saved;
    }
  } catch {
    // Ignore storage access failures (e.g. private browsing restrictions)
  }
  return DEFAULT_LANGUAGE;
}

export function saveLanguage(language: Language): void {
  try {
    window.localStorage.setItem(STORAGE_KEY, language);
  } catch {
    // Ignore storage access failures
  }
}

export function getLocale(language: Language): LocaleDictionary {
  return LOCALES[language] ?? LOCALES[DEFAULT_LANGUAGE];
}

export function getAllLocales(): LocaleDictionary[] {
  return [LOCALES.hinglish, LOCALES.en];
}
