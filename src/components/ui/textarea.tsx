import * as React from 'react'
import { cn } from '@/lib/utils'

type TextareaProps = React.ComponentProps<'textarea'> & {
  // For labels: the text wraps but stays a single paragraph, and Enter saves
  // the form just as it does from an input.
  submitOnEnter?: boolean
}

// Grows the field to fit its text; past its max height, it scrolls. Done in
// script because not every browser supports `field-sizing: content`.
function fitToContent(textarea: HTMLTextAreaElement) {
  // Shrinking the field to measure it can make the containers around it jump.
  const scrolled: [Element, number][] = []
  for (let el = textarea.parentElement; el; el = el.parentElement) {
    if (el.scrollTop) scrolled.push([el, el.scrollTop])
  }
  textarea.style.height = 'auto'
  // Empty, it keeps its compact height: a long placeholder must not stretch it.
  if (!textarea.value) {
    for (const [el, scrollTop] of scrolled) el.scrollTop = scrollTop
    return
  }
  const borders = textarea.offsetHeight - textarea.clientHeight
  textarea.style.height = `${textarea.scrollHeight + borders}px`
  for (const [el, scrollTop] of scrolled) el.scrollTop = scrollTop
}

function Textarea({
  className,
  ref,
  submitOnEnter,
  onChange,
  onKeyDown,
  ...props
}: TextareaProps) {
  const innerRef = React.useRef<HTMLTextAreaElement>(null)
  React.useImperativeHandle(ref, () => innerRef.current!, [])

  // After every render: the value can also be set from outside (edit, reset).
  React.useLayoutEffect(() => {
    fitToContent(innerRef.current!)
  })

  // A narrower field wraps onto more lines (rotation, window resize).
  React.useEffect(() => {
    if (typeof ResizeObserver === 'undefined') return
    let width = 0
    const observer = new ResizeObserver(([entry]) => {
      if (entry.contentRect.width === width) return
      width = entry.contentRect.width
      fitToContent(innerRef.current!)
    })
    observer.observe(innerRef.current!)
    return () => observer.disconnect()
  }, [])

  return (
    <textarea
      ref={innerRef}
      data-slot='textarea'
      rows={submitOnEnter ? 1 : 2}
      enterKeyHint={submitOnEnter ? 'done' : undefined}
      className={cn(
        'flex max-h-[min(10rem,30dvh)] w-full min-w-0 resize-none overflow-y-auto rounded-md border border-input bg-transparent px-3 text-base wrap-anywhere shadow-xs transition-[color,box-shadow] outline-none placeholder:text-muted-foreground placeholder-shown:overflow-hidden focus-visible:border-ring focus-visible:ring-[3px] focus-visible:ring-ring/50 disabled:cursor-not-allowed disabled:opacity-50 aria-invalid:border-destructive aria-invalid:ring-destructive/20 md:text-sm dark:bg-input/30 dark:aria-invalid:ring-destructive/40',
        // A label is as tall as an input until its text wraps.
        submitOnEnter ? 'min-h-9 py-[5px] md:py-[7px]' : 'min-h-16 py-2',
        className
      )}
      onChange={(event) => {
        const textarea = event.currentTarget
        // Pasted text can bring line breaks into a label.
        if (submitOnEnter && /[\r\n]/.test(textarea.value)) {
          textarea.value = textarea.value.replace(/[\r\n]+/g, ' ')
        }
        onChange?.(event)
        fitToContent(textarea)
      }}
      onKeyDown={(event) => {
        onKeyDown?.(event)
        // Enter also confirms a word being composed (predictive keyboards).
        if (!submitOnEnter || event.key !== 'Enter') return
        if (event.defaultPrevented || event.nativeEvent.isComposing) return
        event.preventDefault()
        const { form } = event.currentTarget
        if (!form) return
        // Like an input: click the form's submit button, even one placed
        // outside it, so a disabled button still blocks the save.
        const submitter = Array.from(form.elements).find(
          (el) => el instanceof HTMLButtonElement && el.type === 'submit'
        ) as HTMLButtonElement | undefined
        if (submitter) submitter.click()
        else form.requestSubmit()
      }}
      {...props}
    />
  )
}

export { Textarea }
