import type { Text } from '../i18n'

// What each kind of request is called on the record page and in the "messages from this browser" list.
export const typeLabels: Record<'support' | 'uninstall' | 'enterprise' | 'waitlist' | 'work', Text> = {
  support: { en: 'Support message', zh: '支持留言' },
  uninstall: { en: 'Feedback from uninstalling', zh: '卸载时的反馈' },
  enterprise: { en: 'Business inquiry', zh: '企业咨询' },
  waitlist: { en: 'Invite code request', zh: '邀请码申请' },
  work: { en: 'Work submission', zh: '作品投稿' },
}
