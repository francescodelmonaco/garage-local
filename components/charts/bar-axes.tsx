import type { BarLayout } from "@/lib/charts/bar-layout"

export function BarAxes({ layout, width }: { layout: BarLayout; width: number }) {
    return (
        <g fill="var(--axis-ink)" fontSize={12}>
            {layout.ticks.map((tick) => (
                <g key={tick.value}>
                    <line x1={layout.paddingLeft} x2={width} y1={tick.y} y2={tick.y} stroke="var(--grid)" shapeRendering="crispEdges" />
                    <text x={0} y={tick.y + 4}>{tick.label}</text>
                </g>
            ))}
            {layout.labels.map(({ index, label, x }) => <text key={index} x={x} y={layout.bottom + 16}>{label}</text>)}
        </g>
    )
}
