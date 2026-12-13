import { Label } from "@/components/ui/label"
import { Slider } from "@/components/ui/slider"
import { OPACITY_MIN, OPACITY_MAX } from "@/lib/editor-types"
import { NumericEntry } from "@/components/editor/controls/NumericEntry"

interface OpacityControlProps {
  value: number
  onChange: (value: number) => void
}

export function OpacityControl({ value, onChange }: OpacityControlProps) {
  return (
    <div className="space-y-1.5">
      <Label htmlFor="opacity" className="text-xs font-medium">
        Opacity
      </Label>
      <div className="flex items-center gap-3">
        <Slider
          value={[value]}
          onValueChange={([next]) => onChange(next)}
          min={OPACITY_MIN}
          max={OPACITY_MAX}
          step={1}
          suffix="%"
          className="flex-1"
          aria-label="Opacity slider"
        />
        <div className="flex items-center gap-0.5">
          <NumericEntry
            id="opacity"
            value={value}
            min={OPACITY_MIN}
            max={OPACITY_MAX}
            onChange={onChange}
            emptyValue={OPACITY_MAX}
            ariaLabel="Opacity percentage"
            className="h-8 w-14 text-center text-xs"
          />
          <span className="text-xs text-muted-foreground">%</span>
        </div>
      </div>
    </div>
  )
}
