"use client"

import { useEffect, useRef, useState } from "react"
import { addDays, addMonths, endOfWeek, format, isSameDay, isSameMonth, isToday, setMonth, setYear, startOfMonth, startOfWeek } from "date-fns"
import { it } from "date-fns/locale"
import { ChevronLeft, ChevronRight } from "lucide-react"
import { ChoiceSelect } from "@/components/choice-select"
import { Button } from "@/components/ui/button"
import { cn } from "@/lib/utils"

const WEEK = { weekStartsOn: 1 } as const
const MONTH_CHOICES = Array.from({ length: 12 }, (_, month) => ({ value: String(month), label: format(new Date(2000, month), "LLLL", { locale: it }) }))
const HEADER_SELECT = "h-8 w-auto gap-1 border-0 bg-transparent px-2 font-medium capitalize hover:bg-foreground/10"
// Il popup ha lo sfondo di --muted: l'hover usa un velo chiaro per restare visibile
const POPUP_HOVER = "hover:bg-foreground/10"

// Frecce: giorno e settimana; PagSu/PagGiù: mese; Inizio/Fine: lunedì e domenica
const KEY_MOVES: Record<string, (date: Date) => Date> = {
    ArrowLeft: (date) => addDays(date, -1),
    ArrowRight: (date) => addDays(date, 1),
    ArrowUp: (date) => addDays(date, -7),
    ArrowDown: (date) => addDays(date, 7),
    PageUp: (date) => addMonths(date, -1),
    PageDown: (date) => addMonths(date, 1),
    Home: (date) => startOfWeek(date, WEEK),
    End: (date) => endOfWeek(date, WEEK),
}

/** Mese a griglia con scelta rapida di mese e anno; il giorno attivo è l'unico raggiungibile con Tab. */
export function Calendar({ selected, onSelect }: { selected: Date | null; onSelect: (date: Date) => void }) {
    const [focused, setFocused] = useState(() => selected ?? new Date())
    const gridRef = useRef<HTMLDivElement>(null)
    const moveFocusRef = useRef(false)
    const first = startOfWeek(startOfMonth(focused), WEEK)
    const days = Array.from({ length: 42 }, (_, i) => addDays(first, i))
    const thisYear = new Date().getFullYear()
    const fromYear = Math.min(1980, focused.getFullYear())
    const years = Array.from({ length: thisYear + 11 - fromYear }, (_, i) => String(thisYear + 10 - i))

    useEffect(() => {
        if (!moveFocusRef.current) return
        moveFocusRef.current = false
        gridRef.current?.querySelector<HTMLElement>('[tabindex="0"]')?.focus()
    }, [focused])

    function onKeyDown(event: React.KeyboardEvent) {
        const move = KEY_MOVES[event.key]
        if (!move) return
        event.preventDefault()
        moveFocusRef.current = true
        setFocused(move)
    }

    return (
        <div className="grid gap-2">
            <div className="flex items-center justify-between gap-1">
                <Button type="button" variant="ghost" size="icon-sm" className={POPUP_HOVER} aria-label="Mese precedente" onClick={() => setFocused((d) => addMonths(d, -1))}>
                    <ChevronLeft />
                </Button>
                <div className="flex">
                    <ChoiceSelect aria-label="Mese" className={HEADER_SELECT} options={MONTH_CHOICES}
                        value={String(focused.getMonth())} onValueChange={(month) => setFocused((d) => setMonth(d, Number(month)))} />
                    <ChoiceSelect aria-label="Anno" className={cn(HEADER_SELECT, "num")} options={years.map((y) => ({ value: y, label: y }))}
                        value={String(focused.getFullYear())} onValueChange={(year) => setFocused((d) => setYear(d, Number(year)))} />
                </div>
                <Button type="button" variant="ghost" size="icon-sm" className={POPUP_HOVER} aria-label="Mese successivo" onClick={() => setFocused((d) => addMonths(d, 1))}>
                    <ChevronRight />
                </Button>
            </div>
            <div ref={gridRef} role="group" aria-label={format(focused, "LLLL yyyy", { locale: it })} onKeyDown={onKeyDown} className="grid grid-cols-7 gap-0.5 text-center">
                {days.slice(0, 7).map((d) => (
                    <span key={d.toISOString()} aria-hidden className="pb-1 text-xs text-faint">
                        {format(d, "EEEEEE", { locale: it })}
                    </span>
                ))}
                {days.map((d) => {
                    const isSelected = selected !== null && isSameDay(d, selected)
                    return (
                        <button key={d.toISOString()} type="button" tabIndex={isSameDay(d, focused) ? 0 : -1}
                            aria-pressed={isSelected} aria-label={format(d, "EEEE d MMMM yyyy", { locale: it })}
                            aria-current={isToday(d) ? "date" : undefined} onClick={() => onSelect(d)}
                            className={cn("size-9 rounded-md text-sm num outline-none transition-colors hover:bg-foreground/10 focus-visible:ring-[3px] focus-visible:ring-ring/50",
                                !isSameMonth(d, focused) && "text-faint",
                                isToday(d) && "font-semibold ring-1 ring-input ring-inset",
                                isSelected && "bg-primary font-semibold text-primary-foreground hover:bg-primary/90")}>
                            {d.getDate()}
                        </button>
                    )
                })}
            </div>
        </div>
    )
}
