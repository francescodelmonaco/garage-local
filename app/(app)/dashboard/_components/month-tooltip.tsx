import { euro } from "@/lib/format"
import type { MonthlyExpense } from "@/lib/types"
import { cn } from "@/lib/utils"
import { MONTHS, monthBreakdown, type Series } from "../_lib/expenses"

const MONTH_NAMES = ["gennaio", "febbraio", "marzo", "aprile", "maggio", "giugno", "luglio", "agosto", "settembre", "ottobre", "novembre", "dicembre"]
const sum = (items: { total: number }[]) => items.reduce((t, item) => t + item.total, 0)

/** Scheda di un mese del grafico: totale, voci della serie e confronto con lo stesso mese dell'anno prima. */
export function MonthTooltip({ rows, year, month, series }: { rows: MonthlyExpense[]; year: number; month: number; series: Series }) {
    const items = monthBreakdown(rows, year, month, series.categories)
    const total = sum(items)
    const previous = sum(monthBreakdown(rows, year - 1, month, series.categories))
    const hasPrevious = rows.some((r) => r.year === year - 1)
    const change = total - previous
    const showItems = items.length > 1 || (series.categories === null && items.length === 1)

    return (
        <div className="grid gap-2">
            <div className="grid gap-0.5">
                <span className="text-xs text-muted-foreground first-letter:uppercase">{MONTH_NAMES[month - 1]} {year}</span>
                <span className="text-base font-semibold num">{total ? euro(total) : "Nessuna spesa"}</span>
            </div>
            {showItems && (
                <ul className="grid gap-1 border-t border-border pt-2">
                    {items.map((item) => (
                        <li key={item.category} className="flex items-baseline justify-between gap-3 text-xs">
                            <span className="text-muted-foreground">{item.label}</span>
                            <span className="num">{euro(item.total)}<span className="text-faint"> · {Math.round((item.total / total) * 100)}%</span></span>
                        </li>
                    ))}
                </ul>
            )}
            {hasPrevious && (
                <p className="text-xs text-faint">
                    <span className={cn("num", change > 0 ? "text-destructive" : "text-muted-foreground")}>
                        {change > 0 ? "+" : change < 0 ? "−" : ""}{euro(Math.abs(change))}
                    </span> rispetto a {MONTHS[month - 1]} {year - 1}
                </p>
            )}
        </div>
    )
}
