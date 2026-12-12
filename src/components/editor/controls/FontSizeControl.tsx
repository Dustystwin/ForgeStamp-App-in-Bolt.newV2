import { Label } from "@/components/ui/label"
import { Slider } from "@/components/ui/slider"
import { FONT_SIZE_MIN, FONT_SIZE_MAX } from "@/lib/editor-types"
import { NumericEntry } from "@/components/editor/controls/NumericEntry"

interface FontSizeControlProps {
  value: number
  onChange: (value: number) => void
  label?: string
  min?: number
  max?: number
  id?: string
}

export function FontSizeControl({
  value,
  onChange,
  label = "Font Size",
  min = FONT_SIZE_MIN,
  max = FONT_SIZE_MAX,
  id = "font-size",
}: FontSizeControlProps) {
  return (
    <div className="space-y-1.5">
      <Label htmlFor={id} className="text-xs font-medium">
        {label}
      </Label>
      <div className="flex items-center gap-3">
        <Slider
          value={[value]}
          onValueChange={([next]) => onChange(next)}
          min={min}
          max={max}
          step={1}
          className="flex-1"
          aria-label={`${label} slider`}
        />
        <NumericEntry
          id={id}
          value={value}
          min={min}
          max={max}
          onChange={onChange}
          emptyValue={min}
          ariaLabel={`${label} value`}
          className="h-8 w-16 text-center text-xs"
        />
      </div>
    </div>
  )
}
