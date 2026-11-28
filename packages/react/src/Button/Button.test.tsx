import { render, screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { createRef } from 'react'
import { Button } from './Button'

describe('Button', () => {
  it('renders a type="button" with default recipe classes', () => {
    render(<Button>Save</Button>)
    const btn = screen.getByRole('button', { name: 'Save' })
    expect(btn).toHaveAttribute('type', 'button')
    expect(btn.className).toContain('mx-button')
    expect(btn.className).toContain('mx-button--variant_primary')
    expect(btn.className).toContain('mx-button--size_md')
  })

  it('applies variant and size classes and merges className', () => {
    render(
      <Button variant="ghost" size="lg" className="extra">
        Go
      </Button>,
    )
    const btn = screen.getByRole('button')
    expect(btn.className).toContain('mx-button--variant_ghost')
    expect(btn.className).toContain('mx-button--size_lg')
    expect(btn.className).toContain('extra')
  })

  it('calls onClick, and not when disabled', async () => {
    const onClick = vi.fn()
    const { rerender } = render(<Button onClick={onClick}>Hit</Button>)
    await userEvent.click(screen.getByRole('button'))
    expect(onClick).toHaveBeenCalledTimes(1)
    rerender(
      <Button onClick={onClick} disabled>
        Hit
      </Button>,
    )
    await userEvent.click(screen.getByRole('button'))
    expect(onClick).toHaveBeenCalledTimes(1)
  })

  it('forwards refs', () => {
    const ref = createRef<HTMLButtonElement>()
    render(<Button ref={ref}>Ref</Button>)
    expect(ref.current).toBeInstanceOf(HTMLButtonElement)
  })
})
