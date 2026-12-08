const TOOLTIP_WIDTH = 208

/** Scheda sopra la colonna attiva, tenuta dentro la larghezza del grafico. */
export function ChartTooltip({ x, y, width, children }: { x: number; y: number; width: number; children: React.ReactNode }) {
    const left = Math.min(Math.max(x, TOOLTIP_WIDTH / 2), width - TOOLTIP_WIDTH / 2)
    return (
        <div style={{ left, top: y - 8, width: TOOLTIP_WIDTH }}
            className="pointer-events-none absolute z-10 -translate-x-1/2 -translate-y-full rounded-lg border border-border bg-popover p-3 text-sm text-popover-foreground shadow-card-hover transition-[left,top] duration-150 ease-out motion-safe:animate-in motion-safe:fade-in-0 motion-reduce:transition-none">
            {children}
        </div>
    )
}
