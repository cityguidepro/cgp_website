/* Generated from CGP Design System: src/components/Switch.tsx. Do not edit. */
import { Radio, RadioGroup } from '@headlessui/react'
import type { ReactNode } from 'react'

export interface SwitchProps<Value extends string> {
  label: string
  options: readonly { value: Value; label: ReactNode; disabled?: boolean }[]
  value: Value
  onChange: (value: Value) => void
  disabled?: boolean
  name?: string
}

export function Switch<Value extends string>({ label, options, value, onChange, disabled, name }: SwitchProps<Value>) {
  return (
    <RadioGroup aria-label={label} className="cgp-segmented-switch" value={value}
      onChange={onChange} disabled={disabled} name={name}>
      {options.map(option => (
        <Radio as="button" type="button" key={option.value} value={option.value}
          disabled={option.disabled} className="cgp-segmented-switch-option">
          {option.label}
        </Radio>
      ))}
    </RadioGroup>
  )
}
