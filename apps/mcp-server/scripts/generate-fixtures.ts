/**
 * Writes the demo dataset to src/data/fixtures/*.json. Seeded, so running it
 * again gives identical files. Run with `pnpm --filter mcp-server fixtures`.
 */
import { mkdir, writeFile } from 'node:fs/promises'
import { dirname, join } from 'node:path'
import { fileURLToPath } from 'node:url'
import type { Customer, DailyMetric, Invoice, Project, User } from '../src/data/schema.ts'

const out = join(dirname(fileURLToPath(import.meta.url)), '..', 'src', 'data', 'fixtures')

/** Every date in the dataset is relative to this day. */
const TODAY = Date.UTC(2026, 10, 27)
const DAY = 86_400_000
const iso = (t: number) => new Date(t).toISOString().slice(0, 10)

// mulberry32
let seed = 0x6d617472 // "matr"
function rand() {
  seed |= 0
  seed = (seed + 0x6d2b79f5) | 0
  let t = Math.imul(seed ^ (seed >>> 15), 1 | seed)
  t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t
  return ((t ^ (t >>> 14)) >>> 0) / 4294967296
}
const int = (min: number, max: number) => Math.floor(rand() * (max - min + 1)) + min
const pick = <T>(xs: readonly T[]): T => xs[Math.floor(rand() * xs.length)]!
function weighted<T extends string>(weights: Record<T, number>): T {
  const entries = Object.entries(weights) as [T, number][]
  let r = rand() * entries.reduce((s, [, w]) => s + w, 0)
  for (const [k, w] of entries) if ((r -= w) < 0) return k
  return entries[0]![0]
}
const pad = (n: number, w = 3) => String(n).padStart(w, '0')

const FIRST = ['Ada', 'Ben', 'Chloe', 'Dev', 'Elena', 'Femi', 'Grace', 'Hiro', 'Ines', 'Jonah', 'Kai', 'Lena', 'Mateo', 'Nia', 'Omar', 'Priya', 'Quinn', 'Rosa', 'Sam', 'Tariq', 'Uma', 'Victor', 'Wen', 'Yara', 'Zoe']
const LAST = ['Okafor', 'Lindqvist', 'Moreau', 'Patel', 'Rossi', 'Adeyemi', 'Hopper', 'Tanaka', 'Silva', 'Brooks', 'Nakamura', 'Fischer', 'Garcia', 'Mensah', 'Haddad', 'Iyer', 'Kowalski', 'Novak', 'Reyes', 'Sato']
const TEAMS = ['Design', 'Engineering', 'Growth', 'Support', 'Finance'] as const
const COMPANIES = ['Acme Robotics', 'Bluefin Labs', 'Cobalt & Co', 'Driftwood Studio', 'Ember Health', 'Fieldnote', 'Glasshouse', 'Harbor Freight Tech', 'Ironleaf', 'Juniper Bank', 'Keystone Logistics', 'Lumen Energy', 'Mosaic Learning', 'Northwind Foods', 'Orbit Media', 'Pinecone Retail', 'Quarry Analytics', 'Redwood Legal', 'Saltmarsh Travel', 'Tidewater Games']
const PROJECTS = ['Atlas redesign', 'Billing v2', 'Checkout speedup', 'Dark mode', 'Enterprise SSO', 'Fraud signals', 'Growth experiments', 'Help center', 'iOS widgets', 'Journey analytics', 'Knowledge base search', 'Localization']

const users: User[] = []
const used = new Set<string>()
for (let i = 1; users.length < 50; i++) {
  const first = pick(FIRST)
  const last = pick(LAST)
  if (used.has(first + last)) continue
  used.add(first + last)
  users.push({
    id: `usr_${pad(users.length + 1)}`,
    name: `${first} ${last}`,
    email: `${first}.${last}@example.com`.toLowerCase(),
    role: weighted({ admin: 1, member: 6, viewer: 2 }),
    status: weighted({ active: 8, invited: 1, suspended: 0.5 }),
    team: pick(TEAMS),
    createdAt: iso(TODAY - int(10, 700) * DAY),
  })
}

const customers: Customer[] = COMPANIES.map((name, i) => ({
  id: `cus_${pad(i + 1)}`,
  name,
  plan: weighted({ starter: 4, growth: 4, enterprise: 2 }),
  seats: int(5, 400),
}))
const planPrice = { starter: 49_00, growth: 199_00, enterprise: 1_490_00 } as const

const invoices: Invoice[] = []
for (let i = 0; i < 200; i++) {
  const customer = pick(customers)
  const issued = TODAY - int(0, 180) * DAY
  const due = issued + 30 * DAY
  let status = weighted({ paid: 7, open: 2, void: 0.4 }) as Invoice['status']
  if (status === 'open' && due < TODAY) status = 'overdue'
  if (status === 'paid' && issued > TODAY - 3 * DAY) status = 'open'
  const paidAt = status === 'paid' ? Math.min(TODAY, issued + int(1, 40) * DAY) : undefined
  invoices.push({
    id: '',
    customerId: customer.id,
    customer: customer.name,
    amountCents: planPrice[customer.plan] + int(0, 40) * 1000,
    currency: 'USD',
    status,
    issuedAt: iso(issued),
    dueAt: iso(due),
    ...(paidAt ? { paidAt: iso(paidAt) } : {}),
  })
}
// Number invoices in issue order, then list newest first.
invoices.sort((a, b) => a.issuedAt.localeCompare(b.issuedAt))
invoices.forEach((inv, i) => (inv.id = `INV-${1001 + i}`))
invoices.reverse()

const projects: Project[] = PROJECTS.map((name, i) => {
  const status = weighted({ active: 6, paused: 1.5, completed: 2.5 })
  const budget = int(20, 200) * 1000_00
  const progress = status === 'completed' ? 100 : int(5, 95)
  const members = new Set<string>()
  const size = int(3, 8)
  while (members.size < size) members.add(pick(users).id)
  const memberIds = [...members]
  return {
    id: `prj_${pad(i + 1)}`,
    name,
    status,
    ownerId: memberIds[0]!,
    memberIds,
    progress,
    budgetCents: budget,
    spentCents: Math.round(budget * Math.min(1.15, (progress / 100) * (0.7 + rand() * 0.6))),
    startDate: iso(TODAY - int(30, 200) * DAY),
    dueDate: iso(TODAY + (status === 'completed' ? -int(1, 60) : int(-10, 120)) * DAY),
  }
})

const metrics: DailyMetric[] = []
let mrr = 182_000_00
let active = 3_400
for (let d = 89; d >= 0; d--) {
  const t = TODAY - d * DAY
  const weekend = [0, 6].includes(new Date(t).getUTCDay())
  const signups = int(weekend ? 8 : 25, weekend ? 25 : 70)
  const churned = int(2, weekend ? 8 : 18)
  active = active + signups - churned
  mrr = mrr + signups * int(8_00, 30_00) - churned * int(20_00, 60_00)
  metrics.push({ date: iso(t), mrrCents: mrr, activeUsers: active, signups, churned })
}

await mkdir(out, { recursive: true })
const files = { users, customers, invoices, projects, metrics }
for (const [name, data] of Object.entries(files)) {
  await writeFile(join(out, `${name}.json`), JSON.stringify(data, null, 1) + '\n')
}
console.log(`fixtures: ${Object.entries(files).map(([k, v]) => `${v.length} ${k}`).join(', ')}`)
