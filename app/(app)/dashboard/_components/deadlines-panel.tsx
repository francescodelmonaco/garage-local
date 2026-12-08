"use client"

import { addMonths, differenceInCalendarDays, format, parseISO } from "date-fns"
import { it } from "date-fns/locale"
import Link from "next/link"
import { DeadlineChip, LicensePlate, Note } from "@/components/bits"
import { Panel } from "@/components/panel"
import { Tooltip, TooltipContent, TooltipTrigger } from "@/components/ui/tooltip"
import { DEADLINE_LABELS, DEADLINE_LINKS, clusterMarks, daysUntil, deadlineStatus } from "@/lib/deadlines"
import { day, vehicleName } from "@/lib/format"
import type { Deadline as DeadlineRow } from "@/lib/types"
import { cn } from "@/lib/utils"

/** Scadenze: la striscia dei prossimi 12 mesi (l'elemento di questo prodotto) e l'elenco. */
export function DeadlinesPanel({ deadlines, multi }: { deadlines: DeadlineRow[]; multi: boolean }) {
    return (
        <Panel title="Scadenze" aside={<span className="text-xs text-faint">prossimi 12 mesi</span>} className="gap-4">
            {deadlines.length === 0 ? (
                <Note>Registra assicurazione, bollo e revisione per vederne le scadenze.</Note>
            ) : (
                <>
                    <Timeline deadlines={deadlines} multi={multi} />
                    <ul className="grid divide-y divide-rule [&>li:first-child>a]:pt-0 [&>li:last-child>a]:pb-0">
                        {deadlines.map((d) => (
                            <li key={`${d.kind}-${d.id}`}>
                                <Link href={DEADLINE_LINKS[d.kind]} className="grid min-h-12 content-center gap-1 py-2.5 transition-colors hover:text-foreground">
                                    <span className="flex items-center justify-between gap-2 text-sm">
                                        <span className="flex items-center gap-2 font-medium">
                                            <KindBadge deadline={d} className="inline-flex bg-muted" />
                                            {DEADLINE_LABELS[d.kind]}
                                        </span>
                                        {d.date ? <DeadlineChip date={d.date} /> : <span className="text-xs text-muted-foreground">Data di pagamento mancante</span>}
                                    </span>
                                    {multi && <LicensePlate plate={d.vehicle.plate} className="ml-7" />}
                                </Link>
                            </li>
                        ))}
                    </ul>
                </>
            )}
        </Panel>
    )
}

/** Una striscia per veicolo: oggi a sinistra (riga gialla), i segni delle scadenze nei 12 mesi successivi. */
function Timeline({ deadlines, multi }: { deadlines: DeadlineRow[]; multi: boolean }) {
    const today = new Date()
    const span = differenceInCalendarDays(addMonths(today, 12), today)
    const position = (date: Date) => differenceInCalendarDays(date, today) / span
    const vehicles = [...new Map(deadlines.map((d) => [d.vehicle.id, d.vehicle])).values()]
    const ticks = [0, 3, 6, 9].map((m) => addMonths(today, m)).map((date) => ({ at: position(date), label: format(date, "MMM", { locale: it }) }))

    return (
        <div className="grid gap-2">
            {vehicles.map((vehicle) => {
                const marks = deadlines
                    .filter((d): d is DeadlineRow & { date: string } => d.vehicle.id === vehicle.id && d.date !== null)
                    .map((d) => ({ d, at: Math.min(1, Math.max(0, position(parseISO(d.date)))) }))
                return (
                    <div key={vehicle.id} className="grid gap-1">
                        {multi && <span className="text-xs text-muted-foreground">{vehicleName(vehicle)}</span>}
                        <div className="relative h-7 rounded-md bg-muted" aria-hidden>
                            <span className="absolute inset-y-0 left-0 w-px bg-brand" />
                            {clusterMarks(marks).map(({ items, at }) => {
                                // Pila di cerchi sovrapposti di 8px: larghezza per tenerla dentro la striscia
                                const width = 20 + (items.length - 1) * 12
                                return (
                                    <span key={items[0].d.kind} className="absolute top-1 flex" style={{ left: `calc(${at * 100}% - ${at * width}px)` }}>
                                        {items.map(({ d }, i) => (
                                            <Tooltip key={d.kind}>
                                                <TooltipTrigger asChild>
                                                    <KindBadge deadline={d} style={{ animationDelay: `${i * 60}ms` }}
                                                        className={cn("flex text-background shadow-sm ring-2 ring-muted not-first:-ml-2 motion-safe:animate-in motion-safe:fade-in-0 motion-safe:zoom-in-50 motion-safe:duration-300 motion-safe:fill-mode-both",
                                                            deadlineStatus(daysUntil(d.date)) === "ok" ? "bg-foreground" : "bg-destructive")} />
                                                </TooltipTrigger>
                                                <TooltipContent>{DEADLINE_LABELS[d.kind]}: <span className="num">{day(d.date)}</span></TooltipContent>
                                            </Tooltip>
                                        ))}
                                    </span>
                                )
                            })}
                        </div>
                    </div>
                )
            })}
            <div className="relative h-4 text-[11px] text-faint" aria-hidden>
                {ticks.map((t) => <span key={t.label} className="absolute" style={{ left: `${t.at * 100}%` }}>{t.label}</span>)}
            </div>
        </div>
    )
}

/** Cerchio con l'iniziale del tipo di scadenza (A, R, B). */
function KindBadge({ deadline, className, ...props }: { deadline: Pick<DeadlineRow, "kind"> } & React.ComponentProps<"span">) {
    return (
        <span aria-hidden className={cn("size-5 items-center justify-center rounded-full text-[11px] font-semibold", className)} {...props}>
            {deadline.kind[0].toUpperCase()}
        </span>
    )
}
