import { useCallback, useEffect, useRef, useState } from "react"
import { Input } from "@/components/ui/input"
import { useBlockNumberWheel } from "@/hooks/use-block-number-wheel"

interface NumericEntryProps {
  id: string
  value: number
  min: number
  max: number
  onChange: (value: number) => void
  ariaLabel: string
  className?: string
  /** Used when the box is left empty or is not a number. */
  emptyValue: number
  /** Rotation can be negative. Other boxes only accept digits. */
  allowNegative?: boolean
}

/**
 * A number box that does not snap while someone is still typing.
 * The picture updates only when the typed number is inside the allowed range.
 * Too-small or too-large numbers are pulled into range when the person leaves
 * the box or presses Enter.
 */
export function NumericEntry({
  id,
  value,
  min,
  max,
  onChange,
  ariaLabel,
  className,
  emptyValue,
  allowNegative = false,
}: NumericEntryProps) {
  const numberRef = useBlockNumberWheel()
  const [draft, setDraft] = useState<string | null>(null)
  // Remember the last number this box sent, so a slider change can clear a
  // half-typed value without wiping the digits the person is still entering.
  const owned = useRef(value)

  useEffect(() => {
    if (value !== owned.current) {
      owned.current = value
      setDraft(null)
    }
  }, [value])

  const clamp = useCallback((next: number) => {
    return Math.min(max, Math.max(min, Math.round(next)))
  }, [min, max])

  const publish = useCallback((next: number) => {
    owned.current = next
    onChange(next)
  }, [onChange])

  const commit = useCallback((raw: string) => {
    const parsed = parseInt(raw, 10)
    publish(Number.isNaN(parsed) ? emptyValue : clamp(parsed))
    setDraft(null)
  }, [publish, clamp, emptyValue])

  return (
    <Input
      ref={numberRef}
      id={id}
      // Plain text so the browser does not rewrite a half-typed number to the
      // minimum or maximum. A number field with a minimum does that on its own.
      type="text"
      inputMode={allowNegative ? "text" : "numeric"}
      autoComplete="off"
      spellCheck={false}
      value={draft ?? String(value)}
      onFocus={(event) => event.target.select()}
      onChange={(event) => {
        const next = event.target.value
        const allowed = allowNegative ? /^-?\d*$/ : /^\d*$/
        if (!allowed.test(next)) return
        setDraft(next)
        const parsed = parseInt(next, 10)
        if (!Number.isNaN(parsed) && parsed >= min && parsed <= max) publish(parsed)
      }}
      onBlur={(event) => commit(event.target.value)}
      onKeyDown={(event) => {
        if (event.key === "Enter") {
          commit(event.currentTarget.value)
          event.currentTarget.blur()
        }
      }}
      className={className}
      aria-label={ariaLabel}
      aria-valuemin={min}
      aria-valuemax={max}
      aria-valuenow={value}
    />
  )
}
