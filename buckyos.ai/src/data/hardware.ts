import type { Text } from '../i18n'

// Partner hardware with BuckyOS preinstalled (PRD "认证硬件页"). The card follows the device's real stage:
//   prototype   photo, description, "Prototype"            → nothing to buy
//   kickstarter photo, description, campaign status        → link to the Kickstarter project
//   on-sale     photo, description, price                  → link to the partner's store
// The list launches empty (the page then says the hardware is in development). Add a prototype once its photos may
// be published, for example:
//
//   {
//     slug: 'partner-mini',
//     name: 'Partner Mini',
//     partner: 'Partner Inc.',
//     stage: 'prototype',
//     photo: '/media/hardware/partner-mini.webp',
//     summary: { en: 'A palm-sized home server with 2 TB of storage.', zh: '巴掌大的家用服务器，2 TB 存储。' },
//   },

export type DeviceStage = 'prototype' | 'kickstarter' | 'on-sale'

export interface Device {
  slug: string
  name: string
  partner: string
  stage: DeviceStage
  /** Photo under /media/hardware, at least 1200 px wide. */
  photo: string
  summary: Text
  /** Kickstarter project or store page. */
  url?: string
  /** Shown when on sale, e.g. "$399". */
  price?: string
  /** Shown during a campaign, e.g. "Funded · 12 days left". */
  campaign?: Text
}

export const devices: Device[] = []
