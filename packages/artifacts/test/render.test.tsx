import { fireEvent, render, screen } from '@testing-library/react'
import ButtonPreview, { Button } from '../dist/components/Button.jsx'

describe('generated Button.jsx', () => {
  it('renders standalone and injects its styles once', () => {
    render(
      <>
        <Button>One</Button>
        <Button variant="ghost" size="sm">
          Two
        </Button>
      </>,
    )
    expect(screen.getByRole('button', { name: 'One' })).toHaveClass(
      'mx-button',
      'mx-button--variant_primary',
      'mx-button--size_md',
    )
    expect(screen.getByRole('button', { name: 'Two' })).toHaveClass('mx-button--variant_ghost', 'mx-button--size_sm')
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

  it('default export previews every variant', () => {
    render(<ButtonPreview />)
    expect(screen.getAllByRole('button')).toHaveLength(12)
  })
})
