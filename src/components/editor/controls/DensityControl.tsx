import { Label } from "@/components/ui/label"
import { Slider } from "@/components/ui/slider"
import { DENSITY_MIN, DENSITY_MAX } from "@/lib/editor-types"
import { NumericEntry } from "@/components/editor/controls/NumericEntry"

interface DensityControlProps {
  value: number
  onChange: (value: number) => void
}

export function DensityControl({ value, onChange }: DensityControlProps) {
  return (
    <div className="space-y-1.5">
      <Label htmlFor="density" className="text-xs font-medium">
        Spacing
      </Label>
      <div className="flex items-center gap-3">
        <Slider
          value={[value]}
          onValueChange={([next]) => onChange(next)}
          min={DENSITY_MIN}
          max={DENSITY_MAX}
          step={1}
          className="flex-1"
          aria-label="Spacing slider"
        />
        <NumericEntry
          id="density"
          value={value}
          min={DENSITY_MIN}
          max={DENSITY_MAX}
          onChange={onChange}
          emptyValue={DENSITY_MIN}
          ariaLabel="Spacing value"
          className="h-8 w-16 text-center text-xs"
        />
      </div>
      <p className="text-[10px] leading-snug text-muted-foreground">
        Lower = closer together (more watermarks) · Higher = more space between
      </p>
    </div>
  )
}
