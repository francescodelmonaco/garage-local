"use client"

import { useState } from "react"
import { BarAxes } from "@/components/charts/bar-axes"
import { ChartTooltip } from "@/components/charts/chart-tooltip"
import { useElementSize } from "@/hooks/use-element-size"
import { createBarLayout } from "@/lib/charts/bar-layout"

type BarChartProps = {
    label: string
    labels: string[]
    values: number[]
    format: (value: number) => string
    tickFormat?: (value: number) => string
    height?: number
    highlight?: number | number[]
    /** Contenuto della scheda sulla colonna attiva; in mancanza etichetta e valore */
    tooltip?: (index: number) => React.ReactNode
}

const STEPS: Record<string, number> = { ArrowLeft: -1, ArrowRight: 1 }

/**
 * Colonne SVG: la geometria è pura e React aggiorna anche formato e altezza.
 * `height` è il minimo: in un contenitore flex il grafico occupa lo spazio libero.
 */
export function BarChart({ label, labels, values, format, tickFormat = format, height: minHeight = 200, highlight, tooltip }: BarChartProps) {
    const { ref, width, height: measured } = useElementSize<HTMLDivElement>(600, minHeight)
    const [active, setActive] = useState<number | null>(null)
    const height = Math.max(minHeight, measured)
    const layout = createBarLayout({ labels, values, width, height, tickFormat })
    const highlighted = (index: number) => highlight == null || (Array.isArray(highlight) ? highlight.includes(index) : highlight === index)
    const center = (index: number) => layout.bars[index].x + layout.bars[index].width / 2
    const current = active === null ? null : layout.bars[active] ?? null

    // Frecce tra le colonne: una sola è raggiungibile con Tab
    function onKeyDown(event: React.KeyboardEvent<SVGSVGElement>) {
        const step = STEPS[event.key]
        if (!step || active === null) return
        event.preventDefault()
        const next = Math.min(labels.length - 1, Math.max(0, active + step))
        event.currentTarget.querySelector<SVGElement>(`[data-bar="${next}"]`)?.focus()
    }

    // SVG assoluto: non contribuisce all'altezza del contenitore, così il grafico può anche restringersi
    return (
        <div ref={ref} className="relative w-full flex-1" style={{ minHeight }}
            onPointerLeave={(event) => event.pointerType === "mouse" && setActive(null)}>
            <svg viewBox={`0 0 ${width} ${height}`} width="100%" height={height} role="group" aria-label={label} onKeyDown={onKeyDown}
                className="absolute inset-x-0 top-0 block overflow-visible num">
                <BarAxes layout={layout} width={width} />
                {current && (
                    <rect x={center(current.index) - layout.band / 2} y={layout.top} width={layout.band} height={layout.bottom - layout.top}
                        fill="var(--foreground)" opacity={0.06} rx={4} />
                )}
                {layout.bars.map((bar) => (
                    <rect key={bar.index} x={bar.x} y={bar.y} width={bar.width} height={bar.height}
                        fill={highlighted(bar.index) ? "var(--chart-1)" : "var(--chart-muted)"} shapeRendering="crispEdges" />
                ))}
                {layout.bars.map((bar) => (
                    <rect key={bar.index} data-bar={bar.index} x={center(bar.index) - layout.band / 2} y={0} width={layout.band} height={layout.bottom}
                        fill="transparent" className="outline-none" role="img" tabIndex={(active ?? 0) === bar.index ? 0 : -1}
                        aria-label={`${labels[bar.index]}: ${format(bar.value)}`}
                        onPointerEnter={() => setActive(bar.index)} onClick={() => setActive(bar.index)}
                        onFocus={() => setActive(bar.index)} onBlur={() => setActive(null)} />
                ))}
            </svg>
            {current && (
                <ChartTooltip x={center(current.index)} y={current.y} width={width}>
                    {tooltip ? tooltip(current.index) : (
                        <span className="grid gap-0.5">
                            <span className="text-xs text-muted-foreground">{labels[current.index]}</span>
                            <span className="font-semibold num">{format(current.value)}</span>
                        </span>
                    )}
                </ChartTooltip>
            )}
        </div>
    )
}
