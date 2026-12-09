import type { Text } from '../i18n'

// Invite codes (PRD "申请邀请码"). Each test account comes with AI credits that cost the team real money, so codes
// are limited: passed on by friends, granted from the waiting list, or bought in a small monthly batch. Selling them
// freely is not an option. The stock is read live from the site API (doc/site-api.md, "邀请码限量出售"); `state`
// below is what the page shows before that answer arrives or if it never does.

export type SaleState = 'unavailable' | 'plenty' | 'low' | 'sold-out' | 'paused'

export const invite = {
  /** AI credits on a test account, in USD: what one code costs the team. */
  creditsUsd: 20,
  /** Price of a code in the monthly batch, in USD. */
  priceUsd: 9.9,
  /** Shown until the live stock is known. */
  state: 'unavailable' as SaleState,
}

export const saleLabels: Record<SaleState, Text> = {
  unavailable: { en: 'Availability unconfirmed', zh: '库存待确认' },
  plenty: { en: 'Available this month', zh: '本月名额充足' },
  low: { en: 'Almost gone', zh: '即将抢完' },
  'sold-out': { en: 'Sold out this month', zh: '本月已售罄' },
  paused: { en: 'Not on sale right now', zh: '暂未开售' },
}

export const saleDot: Record<SaleState, string> = {
  unavailable: 'dot--off',
  plenty: 'dot--on',
  low: 'dot--warn',
  'sold-out': 'dot--off',
  paused: 'dot--off',
}

export const usdPrice = (n: number) => `$${n.toFixed(n % 1 ? 2 : 0)}`
