import { describe, it, expect } from 'vitest'
import { render } from '@testing-library/react'
import { ERA_DEFINITIONS } from '../domain/eras/EraDefinition'
import { MODE_DEFINITIONS } from '../domain/modes/ModeDefinition'
import { CountryFlag } from '../ui/components/Flag/CountryFlag'

describe('Flags Validation', () => {
  it('renders an offline vector flag for every selectable country', () => {
    const allCountryIds = new Set<string>()
    ERA_DEFINITIONS.forEach(era => era.availableCountryIds.forEach(id => allCountryIds.add(id)))
    Object.values(MODE_DEFINITIONS).forEach(mode => mode.availableCountryIds?.forEach(id => allCountryIds.add(id)))

    allCountryIds.forEach(countryId => {
      const { container, unmount } = render(CountryFlag({ countryId }))
      const svg = container.querySelector(`svg[data-country-id="${countryId}"]`)
      expect(svg).not.toBeNull()
      expect(svg?.querySelectorAll('rect, path, circle').length).toBeGreaterThan(0)
      unmount()
    })
  })
})
