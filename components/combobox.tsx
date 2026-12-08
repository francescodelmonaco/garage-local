"use client"

import { useEffect, useId, useRef, useState } from "react"
import { Input } from "@/components/ui/input"
import { Popover, PopoverAnchor, PopoverContent } from "@/components/ui/popover"
import { cn } from "@/lib/utils"

const MAX_SUGGESTIONS = 50

type ComboboxProps = Omit<React.ComponentProps<"input">, "defaultValue" | "value" | "onChange"> & {
    defaultValue?: string
    suggestions: string[]
    onValueChange?: (value: string) => void
}

/** Testo libero con suggerimenti filtrati mentre si scrive: frecce per scorrere, Invio per scegliere. */
export function Combobox({ defaultValue = "", suggestions, onValueChange, onKeyDown, ...input }: ComboboxProps) {
    const [value, setValue] = useState(defaultValue)
    const [open, setOpen] = useState(false)
    const [active, setActive] = useState(-1)
    const inputRef = useRef<HTMLInputElement>(null)
    const listId = useId()
    const query = value.trim().toLowerCase()
    const matches = suggestions.filter((s) => s.toLowerCase().includes(query) && s.toLowerCase() !== query).slice(0, MAX_SUGGESTIONS)
    const expanded = open && matches.length > 0

    useEffect(() => {
        if (active >= 0) document.getElementById(`${listId}-${active}`)?.scrollIntoView({ block: "nearest" })
    }, [active, listId])

    function update(next: string) {
        setValue(next)
        setActive(-1)
        onValueChange?.(next)
    }

    function pick(next: string) {
        update(next)
        setOpen(false)
    }

    function handleKeyDown(event: React.KeyboardEvent<HTMLInputElement>) {
        onKeyDown?.(event)
        if (event.key === "ArrowDown" || event.key === "ArrowUp") {
            event.preventDefault()
            setOpen(true)
            const step = event.key === "ArrowDown" ? 1 : -1
            setActive((i) => Math.max(-1, Math.min(matches.length - 1, i + step)))
        } else if (event.key === "Enter" && expanded && active >= 0) {
            event.preventDefault()
            pick(matches[active])
        }
    }

    return (
        <Popover open={expanded} onOpenChange={setOpen}>
            <PopoverAnchor asChild>
                <Input {...input} ref={inputRef} value={value} autoComplete="off" role="combobox"
                    aria-expanded={expanded} aria-controls={listId} aria-autocomplete="list"
                    aria-activedescendant={expanded && active >= 0 ? `${listId}-${active}` : undefined}
                    onChange={(e) => { update(e.target.value); setOpen(true) }}
                    onFocus={() => setOpen(true)} onClick={() => setOpen(true)} onKeyDown={handleKeyDown} />
            </PopoverAnchor>
            <PopoverContent className="max-h-60 w-(--radix-popover-trigger-width) overflow-y-auto p-1.5"
                onOpenAutoFocus={(e) => e.preventDefault()} onCloseAutoFocus={(e) => e.preventDefault()}
                onInteractOutside={(e) => { if (e.target === inputRef.current) e.preventDefault() }}>
                <ul role="listbox" id={listId}>
                    {matches.map((suggestion, i) => (
                        <li key={suggestion} id={`${listId}-${i}`} role="option" aria-selected={i === active}
                            onMouseDown={(e) => e.preventDefault()} onClick={() => pick(suggestion)} onMouseMove={() => setActive(i)}
                            className={cn("cursor-pointer rounded-md px-2.5 py-2 text-sm", i === active && "bg-foreground/10")}>
                            {suggestion}
                        </li>
                    ))}
                </ul>
            </PopoverContent>
        </Popover>
    )
}
