import i18n from 'i18next'
import { initReactI18next } from 'react-i18next'
import fr from './locales/fr.json'
import ar from './locales/ar.json'
import en from './locales/en.json'

export const LANG_STORAGE_KEY = 'wasla-lang'
export const SUPPORTED_LANGS = ['fr', 'ar', 'en']

export function getInitialLanguage() {
  try {
    if (typeof localStorage !== 'undefined') {
      const stored = localStorage.getItem(LANG_STORAGE_KEY)
      if (SUPPORTED_LANGS.includes(stored)) return stored
    }
  } catch {
    // ignore unreadable storage
  }
  try {
    if (typeof navigator !== 'undefined' && navigator.language) {
      const nav = navigator.language.split('-')[0].toLowerCase()
      if (SUPPORTED_LANGS.includes(nav)) return nav
    }
  } catch {
    // ignore
  }
  return 'fr'
}
export const getStoredLanguage = getInitialLanguage

function normalize(lng) {
  const l = lng?.split('-')[0]
  return SUPPORTED_LANGS.includes(l) ? l : 'fr'
}

function applyLanguage(lng) {
  const lang = normalize(lng)
  document.documentElement.setAttribute('lang', lang)
  document.documentElement.setAttribute('dir', lang === 'ar' ? 'rtl' : 'ltr')
}

function persistLanguage(lng) {
  try {
    localStorage.setItem(LANG_STORAGE_KEY, normalize(lng))
  } catch {
    // storage unavailable: language still applies for this session
  }
}

let initDone = false

const ready = i18n.use(initReactI18next).init({
  resources: {
    fr: { translation: fr },
    ar: { translation: ar },
    en: { translation: en },
  },
  lng: getInitialLanguage(),
  fallbackLng: 'fr',
  supportedLngs: SUPPORTED_LANGS,
  interpolation: { escapeValue: false },
})

applyLanguage(i18n.language)
ready.then(() => {
  initDone = true
})

// Only explicit changes after init are persisted; a browser-detected language is not a choice.
i18n.on('languageChanged', (lng) => {
  applyLanguage(lng)
  if (initDone) persistLanguage(lng)
})

export default i18n
