import { loadCatalog } from '@/i18n'
import { i18n } from '@lingui/core'
import { I18nProvider } from '@lingui/react'
import {
  cleanup,
  fireEvent,
  render,
  screen,
  waitFor,
} from '@testing-library/react'
import { afterEach, beforeAll, describe, expect, it, vi } from 'vitest'
import { type Task } from '@/features/vehicles/data/schema'
import { TaskLabel } from './task-label'

const label = 'Changer la courroie de distribution et la pompe à eau'

const task: Task = {
  id: 't-1',
  vehicleId: 'v-1',
  vehicleName: 'Audi A5',
  label,
  doneAt: null,
  createdAt: new Date('2026-01-01'),
}

function renderLabel({ isTouchLayout }: { isTouchLayout: boolean }) {
  vi.stubGlobal('matchMedia', () => ({
    matches: isTouchLayout,
    addEventListener: () => {},
    removeEventListener: () => {},
  }))
  render(
    <I18nProvider i18n={i18n}>
      <TaskLabel task={task} />
    </I18nProvider>
  )
}

beforeAll(() => loadCatalog('fr'))

afterEach(() => {
  cleanup()
  vi.unstubAllGlobals()
})

describe('TaskLabel', () => {
  it('opens a bottom sheet with the full text on a phone', () => {
    renderLabel({ isTouchLayout: true })
    expect(screen.queryByRole('dialog')).toBeNull()

    fireEvent.click(screen.getByRole('button', { name: label }))

    const sheet = screen.getByRole('dialog', { name: 'Chose à faire' })
    expect(sheet.textContent).toContain(label)
  })

  it('closes the sheet from its button', async () => {
    renderLabel({ isTouchLayout: true })
    const trigger = screen.getByRole('button', { name: label })
    fireEvent.click(trigger)

    fireEvent.click(screen.getByRole('button', { name: 'Fermer' }))

    await waitFor(() =>
      expect(trigger.getAttribute('aria-expanded')).toBe('false')
    )
  })

  it('has no sheet with a mouse', () => {
    renderLabel({ isTouchLayout: false })
    fireEvent.click(screen.getByText(label))

    expect(screen.queryByRole('button')).toBeNull()
    expect(screen.queryByRole('dialog')).toBeNull()
  })
})
