export type TextScale = 'normal' | 'large' | 'extra-large'

export interface AccessibilityPreferences {
  textScale: TextScale
  highContrast: boolean
  reduceMotion: boolean
}

const STORAGE_KEY = 'growalife_accessibility'
export const DEFAULT_ACCESSIBILITY: AccessibilityPreferences = { textScale: 'normal', highContrast: false, reduceMotion: false }

export function loadAccessibilityPreferences(): AccessibilityPreferences {
  if (typeof localStorage === 'undefined') return DEFAULT_ACCESSIBILITY
  try {
    const parsed = JSON.parse(localStorage.getItem(STORAGE_KEY) ?? '{}') as Partial<AccessibilityPreferences>
    return {
      textScale: ['normal', 'large', 'extra-large'].includes(parsed.textScale ?? '') ? parsed.textScale! : 'normal',
      highContrast: parsed.highContrast === true,
      reduceMotion: parsed.reduceMotion === true,
    }
  } catch {
    return DEFAULT_ACCESSIBILITY
  }
}

export function applyAccessibilityPreferences(preferences: AccessibilityPreferences): void {
  if (typeof document === 'undefined') return
  document.documentElement.dataset.textScale = preferences.textScale
  document.documentElement.dataset.contrast = preferences.highContrast ? 'high' : 'normal'
  document.documentElement.dataset.motion = preferences.reduceMotion ? 'reduced' : 'full'
  if (typeof localStorage !== 'undefined') localStorage.setItem(STORAGE_KEY, JSON.stringify(preferences))
}
