type CompetitorCountPickerProps = {
  count: number;
  maximum: number;
  onChange: (count: number) => void;
  disabled?: boolean;
};

export function CompetitorCountPicker({
  count,
  maximum,
  onChange,
  disabled = false,
}: CompetitorCountPickerProps) {
  const safeMaximum = Math.max(1, Math.min(10, maximum));
  const safeCount = Math.max(1, Math.min(safeMaximum, count));

  return (
    <div className="space-y-2" data-testid="competitor-count-picker">
      <label htmlFor="competitor-count" className="block text-xs font-semibold text-foreground">
        Competitors
      </label>
      <div role="group" aria-label="Choose competitor count" className="flex items-center gap-2">
        <button
          type="button"
          aria-label="Decrease competitors"
          data-testid="button-decrease-competitors"
          disabled={disabled || safeCount <= 1}
          onClick={() => onChange(Math.max(1, safeCount - 1))}
          className="grid h-11 w-11 shrink-0 place-items-center rounded-lg border border-[#7A8F8C] bg-background text-lg font-semibold text-foreground outline-none hover:border-[#0B7570] focus-visible:ring-2 focus-visible:ring-[#0B7570] focus-visible:ring-offset-2 disabled:cursor-not-allowed disabled:opacity-50"
        >
          −
        </button>
        <input
          id="competitor-count"
          aria-label="Competitors"
          aria-describedby="competitor-count-help"
          type="number"
          min={1}
          max={safeMaximum}
          step={1}
          value={safeCount}
          disabled={disabled}
          onChange={(event) => {
            const value = Number(event.currentTarget.value);
            if (Number.isInteger(value) && value >= 1 && value <= safeMaximum) onChange(value);
          }}
          data-testid="input-competitor-count"
          className="h-11 w-20 rounded-lg border border-[#7A8F8C] bg-background px-3 text-center font-mono text-sm font-semibold text-foreground outline-none focus-visible:ring-2 focus-visible:ring-[#0B7570] focus-visible:ring-offset-2 disabled:opacity-60"
        />
        <button
          type="button"
          aria-label="Increase competitors"
          data-testid="button-increase-competitors"
          disabled={disabled || safeCount >= safeMaximum}
          onClick={() => onChange(Math.min(safeMaximum, safeCount + 1))}
          className="grid h-11 w-11 shrink-0 place-items-center rounded-lg border border-[#7A8F8C] bg-background text-lg font-semibold text-foreground outline-none hover:border-[#0B7570] focus-visible:ring-2 focus-visible:ring-[#0B7570] focus-visible:ring-offset-2 disabled:cursor-not-allowed disabled:opacity-50"
        >
          +
        </button>
      </div>
      <p id="competitor-count-help" className="text-[11px] text-muted-foreground">
        Choose from 1 to {safeMaximum}.
      </p>
    </div>
  );
}
