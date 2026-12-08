import type { MonthlyExpense } from "../../../../lib/types.ts"

export const MONTHS = ["gen", "feb", "mar", "apr", "mag", "giu", "lug", "ago", "set", "ott", "nov", "dic"]

// Le schede del grafico: una serie alla volta, il giallo sui dati
export const SERIES = [
    { key: "tutto", label: "Tutte le spese", categories: null },
    { key: "carburante", label: "Carburante", categories: ["rifornimenti"] },
    { key: "manutenzione", label: "Manutenzione", categories: ["manutenzioni"] },
    { key: "polizze", label: "Polizze e tasse", categories: ["assicurazioni", "bollo", "revisioni"] },
] as const satisfies readonly { key: string; label: string; categories: readonly string[] | null }[]

export type Series = (typeof SERIES)[number]

const CATEGORY_LABELS: Record<string, string> = {
    rifornimenti: "Carburante", manutenzioni: "Manutenzione", assicurazioni: "Assicurazione", bollo: "Bollo", revisioni: "Revisione", acquisto: "Acquisto",
}

const inCategories = (row: MonthlyExpense, categories: readonly string[] | null) => !categories || categories.includes(row.category)

/** Totale di un anno fino al mese `months` incluso, eventualmente solo per alcune categorie. */
export function sumExpenses(rows: MonthlyExpense[], year: number, months = 12, categories: readonly string[] | null = null) {
    return rows.filter((r) => r.year === year && r.month <= months && inCategories(r, categories)).reduce((t, r) => t + r.total, 0)
}

/** Dodici totali mensili di una serie. */
export function monthlyValues(rows: MonthlyExpense[], year: number, categories: readonly string[] | null) {
    return MONTHS.map((_, i) => rows.filter((r) => r.year === year && r.month === i + 1 && inCategories(r, categories)).reduce((t, r) => t + r.total, 0))
}

/** Voci di un mese (1-12) della serie, dalla più alta, con l'etichetta leggibile della categoria. */
export function monthBreakdown(rows: MonthlyExpense[], year: number, month: number, categories: readonly string[] | null) {
    const totals = new Map<string, number>()
    for (const row of rows) {
        if (row.year === year && row.month === month && inCategories(row, categories) && row.total > 0) {
            totals.set(row.category, (totals.get(row.category) ?? 0) + row.total)
        }
    }
    return [...totals].map(([category, total]) => ({ category, label: CATEGORY_LABELS[category] ?? category, total })).sort((a, b) => b.total - a.total)
}
