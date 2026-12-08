"use client"

import { useRef, useState } from "react"
import { format, parseISO } from "date-fns"
import { CalendarDays } from "lucide-react"
import { Calendar } from "@/components/calendar"
import { Button } from "@/components/ui/button"
import { Popover, PopoverContent, PopoverTrigger } from "@/components/ui/popover"
import { day } from "@/lib/format"
import { cn } from "@/lib/utils"

type DatePickerProps = Omit<React.ComponentProps<"button">, "value" | "defaultValue"> & {
    /** Data di dominio `YYYY-MM-DD`; "" se vuota */
    value?: string
    defaultValue?: string
    onValueChange?: (value: string) => void
    name?: string
    required?: boolean
    placeholder?: string
}

/** Campo data con calendario a comparsa; con `name` il valore viaggia nel form in un input nascosto. */
export function DatePicker({ value, defaultValue = "", onValueChange, name, required, placeholder = "Scegli una data", className, ...trigger }: DatePickerProps) {
    const [inner, setInner] = useState(defaultValue)
    const [open, setOpen] = useState(false)
    const contentRef = useRef<HTMLDivElement>(null)
    const current = value ?? inner

    function change(next: string) {
        setInner(next)
        onValueChange?.(next)
        setOpen(false)
    }

    return (
        <Popover open={open} onOpenChange={setOpen}>
            <PopoverTrigger asChild>
                <button type="button" {...trigger}
                    className={cn("flex h-10 w-full items-center justify-between gap-2 rounded-md border border-input bg-card px-3 text-left text-base outline-none transition-[color,box-shadow] md:text-sm",
                        "focus-visible:border-ring focus-visible:ring-[3px] focus-visible:ring-ring/50 aria-invalid:border-destructive disabled:opacity-50",
                        !current && "text-faint", className)}>
                    <span className="num truncate">{current ? day(current) : placeholder}</span>
                    <CalendarDays className="size-4 shrink-0 text-muted-foreground" aria-hidden />
                </button>
            </PopoverTrigger>
            <PopoverContent ref={contentRef} className="grid w-auto gap-2 p-3"
                onOpenAutoFocus={(event) => {
                    event.preventDefault()
                    contentRef.current?.querySelector<HTMLElement>('[role="group"] [tabindex="0"]')?.focus()
                }}>
                <Calendar selected={current ? parseISO(current) : null} onSelect={(date) => change(format(date, "yyyy-MM-dd"))} />
                <div className="flex justify-between border-t border-border pt-2">
                    <Button type="button" variant="ghost" size="sm" className="hover:bg-foreground/10" onClick={() => change(format(new Date(), "yyyy-MM-dd"))}>Oggi</Button>
                    {!required && current && <Button type="button" variant="ghost" size="sm" className="hover:bg-foreground/10" onClick={() => change("")}>Svuota</Button>}
                </div>
            </PopoverContent>
            {name && <input type="hidden" name={name} value={current} />}
        </Popover>
    )
}
