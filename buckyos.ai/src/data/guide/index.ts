import type { Text } from '../../i18n'
import type { Chapter } from './types'
import { desktop } from './desktop'
import { agent } from './agent'
import { workspace } from './workspace'
import { browser } from './browser'
import { homestation } from './homestation'

export type { Box, Chapter, Mark, Slide, Visual } from './types'

// The first guide for people who are not developers (owner's outline, 2026-12-07): only what you can try right
// away, more detail only when you need it. One chapter per product, in the order you would meet them.

export const guide = {
  title: { en: 'Getting started with BuckyOS', zh: 'BuckyOS 天使用户使用教程' },
  description: {
    en: 'A guide for angel users: turn your computer into your own web server, then try your Personal Agent, AI Workspace, Agent Browser and HomeStation, one picture at a time.',
    zh: '写给天使用户的上手教程：把你的电脑变成自己的 Web Server，再一页一页试试 Personal Agent、AI Workspace、Agent 浏览器和 HomeStation。',
  },
  eyebrow: { en: 'For angel users', zh: '写给天使用户' },
} satisfies Record<string, Text>

export const chapters: Chapter[] = [desktop, agent, workspace, browser, homestation]
