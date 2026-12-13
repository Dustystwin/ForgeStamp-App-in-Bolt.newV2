import { Label } from "@/components/ui/label"
import { Slider } from "@/components/ui/slider"
import { ROTATION_MIN, ROTATION_MAX } from "@/lib/editor-types"
import { NumericEntry } from "@/components/editor/controls/NumericEntry"

interface RotationControlProps {
  value: number
  onChange: (value: number) => void
}

export function RotationControl({ value, onChange }: RotationControlProps) {
  return (
    <div className="space-y-1.5">
      <Label htmlFor="rotation" className="text-xs font-medium">
        Rotation
      </Label>
      <div className="flex items-center gap-3">
        <Slider
          value={[value]}
          onValueChange={([next]) => onChange(next)}
          min={ROTATION_MIN}
          max={ROTATION_MAX}
          step={1}
          suffix="°"
          className="flex-1"
          aria-label="Rotation slider"
        />
        <div className="flex items-center gap-0.5">
          <NumericEntry
            id="rotation"
            value={value}
            min={ROTATION_MIN}
            max={ROTATION_MAX}
            onChange={onChange}
            emptyValue={0}
            allowNegative
            ariaLabel="Rotation degrees"
            className="h-8 w-16 text-center text-xs"
          />
          <span className="text-xs text-muted-foreground">&deg;</span>
        </div>
      </div>
    </div>
  )
}
