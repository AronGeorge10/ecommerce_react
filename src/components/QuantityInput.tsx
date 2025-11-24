import type { ChangeEvent } from 'react'

interface Props {
  value: number
  min?: number
  max?: number
  onChange: (value: number) => void
  disabled?: boolean
  ariaLabel?: string
}

const QuantityInput = ({ value, min = 1, max = 99, onChange, disabled, ariaLabel }: Props) => {
  const handleChange = (delta: number) => {
    if (disabled) return
    const next = value + delta
    if (next < min || next > max) return
    onChange(next)
  }

  return (
    <div className="quantity-control">
      <button type="button" onClick={() => handleChange(-1)} disabled={disabled || value <= min} aria-label="Decrease">
        −
      </button>
      <input
        type="number"
        aria-label={ariaLabel}
        value={value}
        min={min}
        max={max}
        disabled={disabled}
        onChange={(event: ChangeEvent<HTMLInputElement>) => {
          const nextValue = Number(event.target.value)
          if (Number.isNaN(nextValue)) return
          onChange(Math.min(Math.max(nextValue, min), max))
        }}
      />
      <button type="button" onClick={() => handleChange(1)} disabled={disabled || value >= max} aria-label="Increase">
        +
      </button>
    </div>
  )
}

export default QuantityInput

