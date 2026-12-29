import { cleanup, fireEvent, render, screen } from '@testing-library/react'
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import { Textarea } from './textarea'

const field = () => screen.getByRole<HTMLTextAreaElement>('textbox')

// jsdom does no layout: stand in for the height the text would need.
beforeEach(() => {
  vi.spyOn(
    HTMLTextAreaElement.prototype,
    'scrollHeight',
    'get'
  ).mockImplementation(function (this: HTMLTextAreaElement) {
    return 20 * Math.max(1, Math.ceil(this.value.length / 10))
  })
})

afterEach(() => {
  cleanup()
  vi.restoreAllMocks()
})

function renderInForm(props: React.ComponentProps<typeof Textarea>) {
  const onSubmit = vi.fn((event: React.FormEvent) => event.preventDefault())
  render(
    <>
      <form id='f' onSubmit={onSubmit}>
        <Textarea {...props} />
      </form>
      <button type='submit' form='f' disabled={props.readOnly}>
        Enregistrer
      </button>
    </>
  )
  return onSubmit
}

describe('Textarea', () => {
  it('is tall enough for its whole text as soon as it opens', () => {
    render(<Textarea defaultValue={'a'.repeat(30)} />)
    expect(field().style.height).toBe('60px')
  })

  it('grows and shrinks while typing', () => {
    render(<Textarea />)

    fireEvent.change(field(), { target: { value: 'a'.repeat(40) } })
    expect(field().style.height).toBe('80px')

    fireEvent.change(field(), { target: { value: 'a' } })
    expect(field().style.height).toBe('20px')
  })

  it('keeps its compact height while empty', () => {
    render(<Textarea placeholder={'a'.repeat(40)} />)
    expect(field().style.height).toBe('auto')
  })

  it('follows a value set from outside', () => {
    const { rerender } = render(<Textarea value='' readOnly />)
    rerender(<Textarea value={'a'.repeat(30)} readOnly />)
    expect(field().style.height).toBe('60px')
  })

  it('leaves Enter to add a line by default', () => {
    const onSubmit = renderInForm({})

    // Not prevented: the browser inserts the line break.
    expect(fireEvent.keyDown(field(), { key: 'Enter' })).toBe(true)
    expect(onSubmit).not.toHaveBeenCalled()
  })

  it('saves on Enter, without adding a line, for a label', () => {
    const onSubmit = renderInForm({ submitOnEnter: true })

    expect(fireEvent.keyDown(field(), { key: 'Enter' })).toBe(false)
    expect(onSubmit).toHaveBeenCalledOnce()
  })

  it('does not save while the submit button is disabled', () => {
    const onSubmit = renderInForm({ submitOnEnter: true, readOnly: true })

    fireEvent.keyDown(field(), { key: 'Enter' })
    expect(onSubmit).not.toHaveBeenCalled()
  })

  it('does not save while a word is being composed', () => {
    const onSubmit = renderInForm({ submitOnEnter: true })

    fireEvent.keyDown(field(), { key: 'Enter', isComposing: true })
    expect(onSubmit).not.toHaveBeenCalled()
  })

  it('turns pasted line breaks into spaces in a label', () => {
    const onChange = vi.fn()
    render(<Textarea submitOnEnter onChange={onChange} />)

    fireEvent.change(field(), { target: { value: 'Pneus\n\navant' } })

    expect(field().value).toBe('Pneus avant')
    expect(onChange).toHaveBeenCalledOnce()
  })
})
