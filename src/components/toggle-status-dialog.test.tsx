import { loadCatalog } from '@/i18n'
import { i18n } from '@lingui/core'
import { I18nProvider } from '@lingui/react'
import { cleanup, fireEvent, render, screen } from '@testing-library/react'
import { afterEach, beforeAll, describe, expect, it, vi } from 'vitest'
import { ToggleStatusDialog } from './toggle-status-dialog'

function renderDialog(isActive: boolean) {
  const onConfirm = vi.fn()
  render(
    <I18nProvider i18n={i18n}>
      <ToggleStatusDialog
        name='Loyer'
        isActive={isActive}
        open
        onOpenChange={() => {}}
        onConfirm={onConfirm}
        isPending={false}
      />
    </I18nProvider>
  )
  return onConfirm
}

beforeAll(() => loadCatalog('fr'))
afterEach(cleanup)

describe('ToggleStatusDialog', () => {
  it('keeps the current month when pausing, unless the box is ticked', () => {
    const onConfirm = renderDialog(true)
    const box = screen.getByRole('checkbox')

    fireEvent.click(screen.getByRole('button', { name: 'Désactiver' }))
    fireEvent.click(box)
    fireEvent.click(screen.getByRole('button', { name: 'Désactiver' }))

    expect(onConfirm.mock.calls).toEqual([[false], [true]])
  })

  it('counts from the current month when resuming, unless the box is unticked', () => {
    const onConfirm = renderDialog(false)
    const box = screen.getByRole('checkbox')

    fireEvent.click(screen.getByRole('button', { name: 'Activer' }))
    fireEvent.click(box)
    fireEvent.click(screen.getByRole('button', { name: 'Activer' }))

    expect(onConfirm.mock.calls).toEqual([[true], [false]])
  })
})
