import i18n from 'i18next'
import { initReactI18next } from 'react-i18next'
import fr from './locales/fr.json'
import ar from './locales/ar.json'
import en from './locales/en.json'

export const LANG_STORAGE_KEY = 'wasla-lang'
export const SUPPORTED_LANGS = ['fr', 'ar', 'en']

export function getStoredLanguage() {
  try {
    const stored = localStorage.getItem(LANG_STORAGE_KEY)
    return SUPPORTED_LANGS.includes(stored) ? stored : 'fr'
  } catch {
    return 'fr'
  }
}

function applyLanguage(lng) {
  const lang = SUPPORTED_LANGS.includes(lng?.split('-')[0]) ? lng.split('-')[0] : 'fr'
  document.documentElement.setAttribute('lang', lang)
  document.documentElement.setAttribute('dir', lang === 'ar' ? 'rtl' : 'ltr')
  try {
    localStorage.setItem(LANG_STORAGE_KEY, lang)
  } catch {
    // storage unavailable: language still applies for this session
  }
}

i18n.use(initReactI18next).init({
  resources: {
    fr: { translation: fr },
    ar: { translation: ar },
    en: { translation: en },
  },
  lng: getStoredLanguage(),
  fallbackLng: 'fr',
  supportedLngs: SUPPORTED_LANGS,
  interpolation: { escapeValue: false },
})

applyLanguage(i18n.language)
i18n.on('languageChanged', applyLanguage)

export default i18n
