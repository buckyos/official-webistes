import type { Text } from './index'

// Strings shared by the header, footer, wizard and other parts used on many pages.

export const ui = {
  brand: { en: 'BuckyOS', zh: 'BuckyOS' },
  skip: { en: 'Skip to content', zh: '跳到正文' },
  nav: {
    download: { en: 'Download', zh: '下载' },
    guide: { en: 'Guide', zh: '教程' },
    hardware: { en: 'Hardware', zh: '认证硬件' },
    business: { en: 'Business', zh: '企业' },
    support: { en: 'Support', zh: '支持' },
    plaza: { en: 'Plaza', zh: '广场' },
    login: { en: 'Log in', zh: '登录' },
    start: { en: 'Get started', zh: '开始使用' },
    menu: { en: 'Menu', zh: '菜单' },
    close: { en: 'Close', zh: '关闭' },
    language: { en: 'Language', zh: '语言' },
  },
  footer: {
    tagline: {
      en: 'An open-source OS that turns the computer you already own into your personal server.',
      zh: '开源操作系统，把你已有的电脑变成个人服务器。',
    },
    product: { en: 'Product', zh: '产品' },
    help: { en: 'Help', zh: '帮助' },
    more: { en: 'More from BuckyOS', zh: 'BuckyOS 相关站点' },
    scenarios: { en: 'What you can do', zh: '能做什么' },
    installWindows: { en: 'Install on Windows', zh: '在 Windows 上安装' },
    installMac: { en: 'Install on Mac', zh: '在 Mac 上安装' },
    guide: { en: 'User guide', zh: '使用教程' },
    faq: { en: 'Common questions', zh: '常见问题' },
    contact: { en: 'Contact support', zh: '联系支持' },
    developers: { en: 'Developers · buckyos.dev', zh: '开发者 · buckyos.dev' },
    project: { en: 'Open source and a free internet', zh: '开源与自由互联网' },
    github: { en: 'GitHub', zh: 'GitHub' },
    discord: { en: 'Discord', zh: 'Discord' },
    sn: { en: 'SN account', zh: 'SN 账号' },
    license: {
      en: 'BuckyOS is free software under AGPL-3.0.',
      zh: 'BuckyOS 是以 AGPL-3.0 发布的自由软件。',
    },
    operator: {
      en: 'In the United States, BuckyOS services are provided by Fog Works, Inc.',
      zh: '在美国，BuckyOS 的服务由 Fog Works, Inc. 提供。',
    },
  },
  common: {
    watch: { en: 'Watch', zh: '播放' },
    watchDemo: { en: 'Watch the demo', zh: '看演示' },
    readStory: { en: 'Read the full story', zh: '阅读完整故事' },
    back: { en: 'Back', zh: '返回' },
    next: { en: 'Next', zh: '下一步' },
    previous: { en: 'Previous', zh: '上一步' },
    copyLink: { en: 'Copy link', zh: '复制链接' },
    copied: { en: 'Link copied', zh: '链接已复制' },
    send: { en: 'Send', zh: '发送' },
    sending: { en: 'Sending…', zh: '正在发送…' },
    required: { en: 'Required', zh: '必填' },
    optional: { en: 'Optional', zh: '选填' },
    email: { en: 'Email', zh: '邮箱' },
    stepOf: { en: 'Step {n} of {total}', zh: '第 {n} 步，共 {total} 步' },
    sendFailed: {
      en: 'Not sent. Nothing was saved, so you can try again.',
      zh: '没有发送成功，也没有保存任何内容，可以再试一次。',
    },
    offline: {
      en: 'The submission service could not be reached. Check your connection and try again.',
      zh: '连不上提交服务。请检查网络后再试一次。',
    },
  },
} satisfies Record<string, Text | Record<string, Text>>
