import { render, screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { ArrowRight, Plus, Trash2 } from 'lucide-react'
import { createRef } from 'react'
import { Button } from './Button'

describe('Button', () => {
  describe('rendering', () => {
    it('renders a type="button" with default recipe classes and data attributes', () => {
      render(<Button>Save</Button>)
      const btn = screen.getByRole('button', { name: 'Save' })
      expect(btn).toHaveAttribute('type', 'button')
      expect(btn).toHaveClass('mx-button', 'mx-button--variant_solid', 'mx-button--tone_accent', 'mx-button--size_md')
      expect(btn).toHaveAttribute('data-slot', 'button')
      expect(btn).toHaveAttribute('data-variant', 'solid')
      expect(btn).toHaveAttribute('data-tone', 'accent')
      expect(btn).toHaveAttribute('data-size', 'md')
      expect(btn).not.toHaveAttribute('data-disabled')
      expect(btn).not.toHaveAttribute('data-loading')
    })

    it('applies variant, tone, size, iconOnly and fullWidth, and merges className', () => {
      render(
        <Button variant="outline" tone="danger" size="lg" fullWidth className="extra">
          Delete
        </Button>,
      )
      const btn = screen.getByRole('button')
      expect(btn).toHaveClass(
        'mx-button--variant_outline',
        'mx-button--tone_danger',
        'mx-button--size_lg',
        'mx-button--fullWidth_true',
        'extra',
      )
    })

    it('adds the compound class for the link variant', () => {
      render(<Button variant="link">More</Button>)
      expect(screen.getByRole('button')).toHaveClass('mx-button--compound__variant_link')
    })

    it('respects an explicit type', () => {
      render(<Button type="submit">Send</Button>)
      expect(screen.getByRole('button')).toHaveAttribute('type', 'submit')
    })

    it('passes native attributes through', () => {
      render(
        <Button id="x" aria-pressed="true" data-testid="b" form="f" name="n" value="v">
          Bold
        </Button>,
      )
      const btn = screen.getByTestId('b')
      expect(btn).toHaveAttribute('id', 'x')
      expect(btn).toHaveAttribute('aria-pressed', 'true')
      expect(btn).toHaveAttribute('form', 'f')
      expect(btn).toHaveAttribute('name', 'n')
    })

    it('forwards refs', () => {
      const ref = createRef<HTMLButtonElement>()
      render(<Button ref={ref}>Ref</Button>)
      expect(ref.current).toBeInstanceOf(HTMLButtonElement)
    })
  })

  describe('icons', () => {
    it('renders Lucide start and end icons around the label without changing the accessible name', () => {
      render(
        <Button startIcon={<Plus data-testid="start" />} endIcon={<ArrowRight data-testid="end" />}>
          Add
        </Button>,
      )
      const btn = screen.getByRole('button', { name: 'Add' })
      const [first, , last] = Array.from(btn.childNodes)
      expect(first).toBe(screen.getByTestId('start'))
      expect(last).toBe(screen.getByTestId('end'))
      expect(screen.getByTestId('start')).toHaveAttribute('aria-hidden', 'true')
    })

    it('iconOnly takes its name from aria-label', () => {
      render(
        <Button iconOnly aria-label="Delete">
          <Trash2 />
        </Button>,
      )
      const btn = screen.getByRole('button', { name: 'Delete' })
      expect(btn).toHaveClass('mx-button--iconOnly_true')
    })

    it('warns in development when an iconOnly button has no accessible name', () => {
      const warn = vi.spyOn(console, 'warn').mockImplementation(() => {})
      render(
        <Button iconOnly>
          <Trash2 />
        </Button>,
      )
      expect(warn).toHaveBeenCalledWith(expect.stringContaining('aria-label'))
      warn.mockRestore()
    })
  })

  describe('disabled', () => {
    it('uses native disabled by default', async () => {
      const onClick = vi.fn()
      render(
        <Button disabled onClick={onClick}>
          Hit
        </Button>,
      )
      const btn = screen.getByRole('button')
      expect(btn).toBeDisabled()
      expect(btn).toHaveAttribute('data-disabled')
      await userEvent.click(btn)
      expect(onClick).not.toHaveBeenCalled()
    })

    it('focusableWhenDisabled stays focusable but ignores presses and keyboard activation', async () => {
      const onClick = vi.fn()
      const onPointerDown = vi.fn()
      render(
        <Button disabled focusableWhenDisabled onClick={onClick} onPointerDown={onPointerDown}>
          Hit
        </Button>,
      )
      const btn = screen.getByRole('button')
      expect(btn).not.toBeDisabled()
      expect(btn).toHaveAttribute('aria-disabled', 'true')
      await userEvent.tab()
      expect(btn).toHaveFocus()
      await userEvent.keyboard('{Enter}')
      await userEvent.keyboard(' ')
      await userEvent.click(btn)
      expect(onClick).not.toHaveBeenCalled()
      expect(onPointerDown).not.toHaveBeenCalled()
    })

    it('does not submit its form while aria-disabled', async () => {
      const onSubmit = vi.fn((e: { preventDefault(): void }) => e.preventDefault())
      render(
        <form onSubmit={onSubmit}>
          <Button type="submit" disabled focusableWhenDisabled>
            Send
          </Button>
        </form>,
      )
      await userEvent.click(screen.getByRole('button'))
      expect(onSubmit).not.toHaveBeenCalled()
    })
  })

  describe('loading', () => {
    it('keeps focus and the accessible name, sets aria-busy, and ignores presses', async () => {
      const onClick = vi.fn()
      const { rerender } = render(<Button onClick={onClick}>Save</Button>)
      const btn = screen.getByRole('button', { name: 'Save' })
      btn.focus()
      rerender(
        <Button onClick={onClick} loading>
          Save
        </Button>,
      )
      expect(btn).toHaveFocus()
      expect(btn).not.toBeDisabled()
      expect(btn).toHaveAttribute('aria-busy', 'true')
      expect(btn).toHaveAttribute('aria-disabled', 'true')
      expect(btn).toHaveAttribute('data-loading')
      expect(screen.getByRole('button', { name: 'Save' })).toBe(btn)
      await userEvent.click(btn)
      expect(onClick).not.toHaveBeenCalled()
    })

    it('centres the spinner over the hidden label when there is no loadingText', () => {
      render(<Button loading>Save</Button>)
      const btn = screen.getByRole('button')
      expect(btn.querySelector('[data-slot=content]')).toHaveTextContent('Save')
      const spinner = btn.querySelector('[data-slot=spinner]')
      expect(spinner).toHaveAttribute('data-placement', 'center')
      expect(spinner).toHaveAttribute('aria-hidden', 'true')
      expect(spinner?.querySelector('svg')).toBeInTheDocument()
    })

    it('shows loadingText with the spinner at the chosen side, replacing icons', () => {
      const { rerender } = render(
        <Button loading loadingText="Saving…" startIcon={<Plus data-testid="icon" />}>
          Save
        </Button>,
      )
      const btn = screen.getByRole('button', { name: 'Saving…' })
      expect(screen.queryByTestId('icon')).not.toBeInTheDocument()
      expect(btn.firstElementChild).toHaveAttribute('data-placement', 'start')
      rerender(
        <Button loading loadingText="Saving…" spinnerPlacement="end">
          Save
        </Button>,
      )
      expect(btn.lastElementChild).toHaveAttribute('data-placement', 'end')
    })

    it('accepts a custom spinner', () => {
      render(
        <Button loading spinner={<span data-testid="custom" />}>
          Save
        </Button>,
      )
      expect(screen.getByTestId('custom')).toBeInTheDocument()
    })
  })

  describe('asChild', () => {
    it('renders the child element with button classes and merged props', async () => {
      const ours = vi.fn()
      const theirs = vi.fn()
      const ref = createRef<HTMLButtonElement>()
      render(
        <Button asChild variant="outline" ref={ref} onClick={ours} startIcon={<Plus data-testid="icon" />}>
          <a href="#docs" className="link" onClick={theirs}>
            Docs
          </a>
        </Button>,
      )
      const link = screen.getByRole('link', { name: 'Docs' })
      expect(link).toHaveClass('mx-button', 'mx-button--variant_outline', 'link')
      expect(link).not.toHaveAttribute('type')
      expect(link).toContainElement(screen.getByTestId('icon'))
      expect(ref.current).toBe(link)
      await userEvent.click(link)
      expect(theirs).toHaveBeenCalledTimes(1)
      expect(ours).toHaveBeenCalledTimes(1)
    })

    it('disabled links are aria-disabled, out of the tab order, and ignore clicks', async () => {
      const onClick = vi.fn()
      render(
        <Button asChild disabled>
          <a href="#docs" onClick={onClick}>
            Docs
          </a>
        </Button>,
      )
      const link = screen.getByRole('link')
      expect(link).toHaveAttribute('aria-disabled', 'true')
      expect(link).toHaveAttribute('tabindex', '-1')
      expect(link).not.toHaveAttribute('disabled')
      await userEvent.click(link)
      expect(onClick).not.toHaveBeenCalled()
    })

    it('keeps the child ref working', () => {
      const childRef = createRef<HTMLAnchorElement>()
      render(
        <Button asChild>
          <a href="#x" ref={childRef}>
            X
          </a>
        </Button>,
      )
      expect(childRef.current).toBeInstanceOf(HTMLAnchorElement)
    })

    it('throws without a single element child', () => {
      vi.spyOn(console, 'error').mockImplementation(() => {})
      expect(() => render(<Button asChild>text</Button>)).toThrow()
      vi.mocked(console.error).mockRestore()
    })
  })
})
