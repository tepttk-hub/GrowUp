import i18n from 'i18next'
import { initReactI18next } from 'react-i18next'
import { pt } from './pt'
import { en } from './en'
import { es } from './es'

i18n
  .use(initReactI18next)
  .init({
    resources: {
      pt: { translation: pt },
      en: { translation: en },
      es: { translation: es },
    },
    lng: 'pt',
    fallbackLng: 'en',
    interpolation: { escapeValue: false },
  })

export default i18n
export function changeLanguage(lang: 'pt' | 'en' | 'es') {
  return i18n.changeLanguage(lang)
}
