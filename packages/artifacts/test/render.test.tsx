import { fireEvent, render, screen } from '@testing-library/react'
import ButtonPreview, { Button } from '../dist/components/Button.jsx'

describe('generated Button.jsx', () => {
  it('renders standalone and injects its styles once', () => {
    render(
      <>
        <Button>One</Button>
        <Button variant="ghost" tone="danger" size="sm">
          Two
        </Button>
      </>,
    )
    expect(screen.getByRole('button', { name: 'One' })).toHaveClass(
      'mx-button',
      'mx-button--variant_solid',
      'mx-button--tone_accent',
      'mx-button--size_md',
    )
    expect(screen.getByRole('button', { name: 'Two' })).toHaveClass(
      'mx-button--variant_ghost',
      'mx-button--tone_danger',
      'mx-button--size_sm',
    )
    expect(document.querySelectorAll('#mx-button-styles')).toHaveLength(1)
  })

  it('handles clicks and defaults type="button"', () => {
    const onClick = vi.fn()
    render(<Button onClick={onClick}>Click</Button>)
    const btn = screen.getByRole('button', { name: 'Click' })
    expect(btn).toHaveAttribute('type', 'button')
    fireEvent.click(btn)
    expect(onClick).toHaveBeenCalledOnce()
  })

  it('loading keeps the name, sets aria-busy and ignores clicks', () => {
    const onClick = vi.fn()
    render(
      <Button loading onClick={onClick}>
        Save
      </Button>,
    )
    const btn = screen.getByRole('button', { name: 'Save' })
    expect(btn).not.toBeDisabled()
    expect(btn).toHaveAttribute('aria-busy', 'true')
    expect(btn).toHaveAttribute('aria-disabled', 'true')
    expect(btn.querySelector('[data-slot=spinner] svg')).toBeInTheDocument()
    fireEvent.click(btn)
    expect(onClick).not.toHaveBeenCalled()
  })

  it('focusableWhenDisabled uses aria-disabled and ignores clicks', () => {
    const onClick = vi.fn()
    render(
      <Button disabled focusableWhenDisabled onClick={onClick}>
        Nope
      </Button>,
    )
    const btn = screen.getByRole('button')
    expect(btn).not.toBeDisabled()
    expect(btn).toHaveAttribute('aria-disabled', 'true')
    fireEvent.click(btn)
    expect(onClick).not.toHaveBeenCalled()
  })

  it('asChild styles a link and chains handlers', () => {
    const ours = vi.fn()
    const theirs = vi.fn()
    render(
      <Button asChild variant="link" onClick={ours}>
        <a href="#x" className="mine" onClick={theirs}>
          Docs
        </a>
      </Button>,
    )
    const link = screen.getByRole('link', { name: 'Docs' })
    expect(link).toHaveClass('mx-button--variant_link', 'mx-button--compound__variant_link', 'mine')
    expect(link).not.toHaveAttribute('type')
    fireEvent.click(link)
    expect(theirs).toHaveBeenCalledOnce()
    expect(ours).toHaveBeenCalledOnce()
  })

  it('default export previews every variant × tone, size and feature', () => {
    render(<ButtonPreview />)
    expect(screen.getAllByRole('button')).toHaveLength(25)
    expect(screen.getByRole('button', { name: 'Delete' })).toHaveClass('mx-button--iconOnly_true')
  })
})
