"use client"

import { useState } from "react"
import { addYears, format, parseISO } from "date-fns"
import { ChoiceSelect, toChoices } from "@/components/choice-select"
import { Combobox } from "@/components/combobox"
import { DatePicker } from "@/components/date-picker"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Textarea } from "@/components/ui/textarea"
import { useVehicles } from "@/hooks/queries"
import { vehicleName } from "@/lib/format"
import type { FieldDef } from "@/lib/register-meta"

/** Id del controllo di un campo: il form ci porta il focus quando il server segnala l'errore. */
export const fieldId = (name: string) => `field-${name}`

/** Id del messaggio d'errore del form, collegato al campo non valido con aria-describedby. */
export const FORM_ERROR_ID = "form-error"

type ControlProps = {
    id: string
    name: string
    required?: boolean
    defaultValue: string
    "aria-invalid"?: boolean
    "aria-describedby"?: string
}

/** Un campo del form guidato dalla sua definizione: etichetta, controllo, suggerimenti e nota. */
export function FormField({ field, defaultValue, invalid, suggestions, onValueChange }: {
    field: FieldDef
    defaultValue: unknown
    invalid: boolean
    /** Suggerimenti dei campi con `suggest` */
    suggestions?: string[]
    onValueChange?: (value: string) => void
}) {
    const id = fieldId(field.name)
    const props: ControlProps = {
        id,
        name: field.name,
        required: field.required,
        defaultValue: String(defaultValue ?? ""),
        "aria-invalid": invalid || undefined,
        "aria-describedby": invalid ? FORM_ERROR_ID : field.hint ? `${id}-hint` : undefined,
    }

    return (
        <div className="grid gap-2">
            {field.section && <h3 className="mt-3 border-t border-rule pt-4 text-sm font-semibold">{field.section}</h3>}
            <Label htmlFor={id}>{field.label}{field.required && <span className="text-muted-foreground"> *</span>}</Label>
            <Control field={field} props={props} suggestions={suggestions} onValueChange={onValueChange} />
            {field.hint && <p id={`${id}-hint`} className="text-xs text-muted-foreground">{field.hint}</p>}
        </div>
    )
}

function Control({ field, props, suggestions, onValueChange }: { field: FieldDef; props: ControlProps; suggestions?: string[]; onValueChange?: (value: string) => void }) {
    switch (field.type) {
        case "vehicle":
            return <VehicleSelect {...props} />
        case "select":
            return <ChoiceSelect {...props} options={toChoices(field.options ?? [])} emptyLabel={field.required ? undefined : "—"} />
        case "textarea":
            return <Textarea {...props} rows={3} />
        case "date":
            return <DateField field={field} props={props} />
        default:
            if (suggestions) return <Combobox {...props} suggestions={suggestions} onValueChange={onValueChange} />
            return (
                <Input
                    {...props}
                    inputMode={field.type === "number" ? (field.integer ? "numeric" : "decimal") : undefined}
                    autoComplete="off"
                    onChange={onValueChange && ((e) => onValueChange(e.target.value))}
                />
            )
    }
}

function VehicleSelect(props: ControlProps) {
    const { data: vehicles } = useVehicles()
    const options = vehicles?.map((v) => ({ value: v.id, label: `${vehicleName(v)}${v.plate ? ` · ${v.plate}` : ""}` })) ?? []
    return <ChoiceSelect {...props} options={options} placeholder="Scegli un veicolo" disabled={!vehicles} />
}

/** Data con l'eventuale scorciatoia: N anni dalla data di un altro campo dello stesso form. */
function DateField({ field, props }: { field: FieldDef; props: ControlProps }) {
    const [value, setValue] = useState(props.defaultValue)
    const shortcut = field.yearsFrom
    function applyShortcut(event: React.MouseEvent<HTMLButtonElement>) {
        if (!shortcut) return
        const from = event.currentTarget.form?.elements.namedItem(shortcut.field) as HTMLInputElement | null
        if (from?.value) setValue(format(addYears(parseISO(from.value), shortcut.years), "yyyy-MM-dd"))
    }
    return (
        <div className="flex gap-2">
            <DatePicker {...props} value={value} onValueChange={setValue} className="flex-1" />
            {shortcut && <Button type="button" variant="outline" onClick={applyShortcut}>{shortcut.label}</Button>}
        </div>
    )
}
