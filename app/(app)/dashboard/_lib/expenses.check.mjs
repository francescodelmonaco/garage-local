import assert from "node:assert/strict"
import { monthBreakdown, monthlyValues } from "./expenses.ts"

const row = (category, month, total, vehicle_id = "a", year = 2026) => ({ vehicle_id, year, month, category, total })
const rows = [
    row("rifornimenti", 3, 60), row("rifornimenti", 3, 40, "b"), row("manutenzioni", 3, 250),
    row("bollo", 3, 0), row("assicurazioni", 4, 500), row("rifornimenti", 3, 70, "a", 2025),
]

const all = monthBreakdown(rows, 2026, 3, null)
assert.deepEqual(all.map((item) => [item.label, item.total]), [["Manutenzione", 250], ["Carburante", 100]], "Voci sommate tra veicoli, senza zeri, dalla più alta")
assert.equal(all.reduce((t, item) => t + item.total, 0), monthlyValues(rows, 2026, null)[2], "Il dettaglio somma come la colonna")
assert.deepEqual(monthBreakdown(rows, 2026, 3, ["rifornimenti"]).map((item) => item.category), ["rifornimenti"])
assert.deepEqual(monthBreakdown(rows, 2026, 5, null), [])
console.log("Spese mensili: OK (dettaglio del mese)")
