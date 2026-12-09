import type { Text } from '../i18n'

// The small-business cost comparison (PRD "帮小企业算一算办公订阅这笔账"). One team, two monthly bills. Everything a
// reader needs to recompute it is here: the per-seat list prices with their sources and the date they were read, and
// every assumption on the BuckyOS side. The page and the calculator both use `computeBills`.

export const pricesCheckedOn = '2026-12-07'
export const priceRegion: Text = { en: 'United States', zh: '美国' }

export interface SeatPlan {
  id: string
  name: string
  /** USD per user per month, billed annually, before tax and promotions. */
  perSeat: number
  role: Text
  source: string
  /** Hosts the team's business email, which BuckyOS does not replace in this comparison. */
  includesEmail?: boolean
}

export const seatPlans: SeatPlan[] = [
  {
    id: 'slack-pro',
    name: 'Slack Pro',
    perSeat: 7.25,
    role: { en: 'Team chat', zh: '团队聊天' },
    source: 'https://slack.com/pricing',
  },
  {
    id: 'gws-standard',
    name: 'Google Workspace Business Standard',
    perSeat: 14,
    role: { en: 'Email, drive and documents', zh: '邮箱、云盘和文档' },
    source: 'https://workspace.google.com/pricing?hl=en',
    includesEmail: true,
  },
  {
    id: 'm365-standard',
    name: 'Microsoft 365 Business Standard',
    perSeat: 14,
    role: { en: 'Email, drive and documents', zh: '邮箱、云盘和文档' },
    source: 'https://www.microsoft.com/en-us/licensing/news/2026-m365-packaging-pricing-updates',
    includesEmail: true,
  },
  {
    id: 'notion-plus',
    name: 'Notion Plus',
    perSeat: 10,
    role: { en: 'Notes and wiki', zh: '笔记和知识库' },
    source: 'https://www.notion.com/pricing',
  },
  {
    id: 'miro-starter',
    name: 'Miro Starter',
    perSeat: 8,
    role: { en: 'Whiteboards', zh: '白板' },
    source: 'https://miro.com/pricing/',
  },
]

/** Kept on the BuckyOS side so the team still has business email: the cheapest Google plan with Gmail. */
export const mailOnlyPlan: SeatPlan = {
  id: 'gws-starter',
  name: 'Google Workspace Business Starter',
  perSeat: 7,
  role: { en: 'Business email only', zh: '只保留企业邮箱' },
  source: 'https://workspace.google.com/pricing?hl=en',
}

export const assumptions = {
  /** A small office mini PC, paid off over three years. An assumption, not a quote. */
  newPcPrice: 600,
  newPcMonths: 36,
  /** Average draw of an always-on office mini PC. An assumption. */
  watts: 35,
  hoursPerMonth: 730,
  /** US average commercial electricity price, EIA Electric Power Monthly, September 2026 (preliminary). */
  centsPerKwh: 14.27,
  electricitySource: 'https://www.eia.gov/electricity/monthly/epm_table_grapher.php?t=epmt_5_6_a',
  /** SN relay traffic for reaching the office PC from outside. Example amount from the current test offer. */
  relay: 4.99,
  /** AI model credits the team chooses to buy. Example amount. */
  aiCredits: 15,
}

export interface BillInput {
  seats: number
  chat: boolean
  suite: 'gws-standard' | 'm365-standard' | 'none'
  notion: boolean
  miro: boolean
  device: 'existing' | 'new'
  relay: boolean
  aiCredits: number
  keepMail: boolean
}

export const defaultInput: BillInput = {
  seats: 6,
  chat: true,
  suite: 'gws-standard',
  notion: true,
  miro: false,
  device: 'new',
  relay: true,
  aiCredits: assumptions.aiCredits,
  keepMail: true,
}

export type BillLineId =
  | SeatPlan['id']
  | 'buckyos'
  | 'device-existing'
  | 'device-new'
  | 'electricity'
  | 'relay'
  | 'ai'

export interface BillLine {
  id: BillLineId
  label: { en: string; zh: string }
  detail: { en: string; zh: string }
  monthly: number
}

export interface Bills {
  today: BillLine[]
  buckyos: BillLine[]
  todayMonthly: number
  buckyosMonthly: number
  /** Seat fees that no longer appear on the BuckyOS bill. */
  dropped: string[]
}

const plan = (id: string) => seatPlans.find((p) => p.id === id)!
const round2 = (n: number) => Math.round(n * 100) / 100

const seatLine = (p: SeatPlan, seats: number): BillLine => ({
  id: p.id,
  label: { en: p.name, zh: p.name },
  detail: {
    en: `${seats} × $${p.perSeat.toFixed(2)} · ${p.role.en}`,
    zh: `${seats} × $${p.perSeat.toFixed(2)} · ${p.role.zh}`,
  },
  monthly: round2(p.perSeat * seats),
})

export const electricityMonthly = () =>
  round2(((assumptions.watts * assumptions.hoursPerMonth) / 1000) * (assumptions.centsPerKwh / 100))

export function computeBills(input: BillInput): Bills {
  const seats = Math.max(1, Math.min(500, Math.round(input.seats) || 1))
  const today: BillLine[] = []
  if (input.chat) today.push(seatLine(plan('slack-pro'), seats))
  if (input.suite !== 'none') today.push(seatLine(plan(input.suite), seats))
  if (input.notion) today.push(seatLine(plan('notion-plus'), seats))
  if (input.miro) today.push(seatLine(plan('miro-starter'), seats))

  const kwh = (assumptions.watts * assumptions.hoursPerMonth) / 1000
  const buckyos: BillLine[] = [
    {
      id: 'buckyos',
      label: { en: 'BuckyOS', zh: 'BuckyOS' },
      detail: { en: 'Standard edition, open source', zh: '标准版，开源' },
      monthly: 0,
    },
    input.device === 'new'
      ? {
          id: 'device-new',
          label: { en: 'Office mini PC', zh: '办公迷你主机' },
          detail: {
            en: `$${assumptions.newPcPrice} spread over ${assumptions.newPcMonths} months`,
            zh: `${assumptions.newPcPrice} 美元，分摊到 ${assumptions.newPcMonths} 个月`,
          },
          monthly: round2(assumptions.newPcPrice / assumptions.newPcMonths),
        }
      : {
          id: 'device-existing',
          label: { en: 'Office PC', zh: '办公电脑' },
          detail: { en: 'A computer the office already has', zh: '办公室已有的电脑' },
          monthly: 0,
        },
    {
      id: 'electricity',
      label: { en: 'Electricity', zh: '电费' },
      detail: {
        en: `${assumptions.watts} W, always on · ${kwh.toFixed(1)} kWh × ${assumptions.centsPerKwh}¢`,
        zh: `${assumptions.watts} 瓦，全天开机 · ${kwh.toFixed(1)} 度 × ${assumptions.centsPerKwh} 美分`,
      },
      monthly: electricityMonthly(),
    },
  ]
  if (input.relay)
    buckyos.push({
      id: 'relay',
      label: { en: 'SN relay', zh: 'SN 中转' },
      detail: { en: 'Reach the office PC from outside', zh: '从外网访问办公电脑' },
      monthly: assumptions.relay,
    })
  if (input.aiCredits > 0)
    buckyos.push({
      id: 'ai',
      label: { en: 'AI credits', zh: 'AI 额度' },
      detail: { en: 'Models for the team’s Agents', zh: '团队 Agent 使用的模型额度' },
      monthly: round2(input.aiCredits),
    })
  const suiteHasMail = input.suite !== 'none' && plan(input.suite).includesEmail
  if (input.keepMail && suiteHasMail) buckyos.push(seatLine(mailOnlyPlan, seats))

  const sum = (lines: BillLine[]) => round2(lines.reduce((a, l) => a + l.monthly, 0))
  return {
    today,
    buckyos,
    todayMonthly: sum(today),
    buckyosMonthly: sum(buckyos),
    dropped: today.map((l) => l.label.en),
  }
}

export const usd = (n: number, cents = true) =>
  `$${n.toLocaleString('en-US', { minimumFractionDigits: cents ? 2 : 0, maximumFractionDigits: cents ? 2 : 0 })}`
