"use client"

import { useState } from "react"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"

export type Choice = { value: string; label: string }

// Radix non accetta voci con valore vuoto: "nessuna scelta" usa un segnaposto e verso fuori torna ""
const NONE = "__none__"

type ChoiceSelectProps = Omit<React.ComponentProps<typeof SelectTrigger>, "value" | "defaultValue"> & {
    options: readonly Choice[]
    value?: string
    defaultValue?: string
    onValueChange?: (value: string) => void
    /** Con `name` il valore viaggia nel form in un input nascosto, "" compreso */
    name?: string
    required?: boolean
    placeholder?: string
    /** Prima voce che svuota la scelta, per esempio "Tutti i veicoli" */
    emptyLabel?: string
}

/** Select con il menu del progetto al posto di quello del browser, controllato o no. */
export function ChoiceSelect({ options, value, defaultValue = "", onValueChange, name, required, placeholder = "Scegli…", emptyLabel, disabled, ...trigger }: ChoiceSelectProps) {
    const [inner, setInner] = useState(defaultValue)
    const current = value ?? inner

    function change(next: string) {
        const chosen = next === NONE ? "" : next
        setInner(chosen)
        onValueChange?.(chosen)
    }

    return (
        <>
            <Select value={current || (emptyLabel ? NONE : "")} onValueChange={change} disabled={disabled}>
                <SelectTrigger aria-required={required || undefined} {...trigger}>
                    <SelectValue placeholder={placeholder} />
                </SelectTrigger>
                <SelectContent>
                    {emptyLabel && <SelectItem value={NONE}>{emptyLabel}</SelectItem>}
                    {options.map((option) => <SelectItem key={option.value} value={option.value}>{option.label}</SelectItem>)}
                </SelectContent>
            </Select>
            {name && <input type="hidden" name={name} value={current} disabled={disabled} />}
        </>
    )
}

/** Opzioni con etichetta uguale al valore, come gli enum del dominio. */
export const toChoices = (values: readonly (string | number)[]): Choice[] => values.map((value) => ({ value: String(value), label: String(value) }))
