"use client"

import Link from "next/link"
import { useRouter } from "next/navigation"
import { ChoiceSelect } from "@/components/choice-select"
import { REGISTER_NAMES, registerMeta, type RegisterName } from "@/lib/register-meta"
import { cn } from "@/lib/utils"

const REGISTER_OPTIONS = REGISTER_NAMES.map((name) => ({ value: name, label: registerMeta[name].title }))

/** Schede a sottolineatura dei registri su una riga da 1px: link ad altre schermate, oppure (onSelect) schede locali. */
export function RegisterTabs({ current, onSelect }: { current: RegisterName; onSelect?: (name: RegisterName) => void }) {
    const router = useRouter()
    const select = (name: RegisterName) => onSelect ? onSelect(name) : router.push(`/${name}`)
    const tabClass = (name: RegisterName) => cn("-mb-px shrink-0 border-b-2 border-transparent py-3 text-sm text-muted-foreground transition-colors hover:text-foreground",
        current === name && "border-foreground text-foreground")

    return (
        <div className="mb-4 min-w-0">
            {/* Telefono: un menu al posto di cinque schede che non ci stanno */}
            <ChoiceSelect aria-label="Registro" value={current} onValueChange={(name) => select(name as RegisterName)}
                className="rounded-full pl-4 sm:hidden" options={REGISTER_OPTIONS} />
            <div role={onSelect ? "tablist" : undefined} className="hidden gap-6 border-b border-rule sm:flex">
                {REGISTER_NAMES.map((name) => onSelect ? (
                    <button key={name} role="tab" aria-selected={current === name} className={tabClass(name)} onClick={() => onSelect(name)}>
                        {registerMeta[name].title}
                    </button>
                ) : (
                    <Link key={name} href={`/${name}`} aria-current={current === name ? "page" : undefined} className={tabClass(name)}>
                        {registerMeta[name].title}
                    </Link>
                ))}
            </div>
        </div>
    )
}
