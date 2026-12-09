import { usd, type Bills, type BillLine } from '../data/costs'
import type { Lang } from '../i18n'

// One markup source for the two bills: Bills.astro renders it on the server, the calculator re-renders it in the
// browser when an input changes.

const esc = (s: string) => s.replace(/[&<>"]/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' })[c]!)

const L = {
  todayTitle: { en: 'Today', zh: '现在' },
  todaySub: { en: 'A seat fee for each tool', zh: '每个工具按人头付费' },
  buckyTitle: { en: 'With BuckyOS', zh: '使用 BuckyOS' },
  buckySub: { en: 'One office computer', zh: '一台办公电脑' },
  month: { en: 'Per month', zh: '每月' },
  year: { en: 'Per year', zh: '每年' },
  none: { en: 'No tools selected', zh: '没有选择工具' },
}

const line = (l: BillLine, lang: Lang) => `
  <li class="bl">
    <span class="bl-text"><span class="bl-label">${esc(l.label[lang])}</span><span class="bl-detail">${esc(l.detail[lang])}</span></span>
    <span class="bl-amt">${l.monthly === 0 ? '$0' : usd(l.monthly)}</span>
  </li>`

const bill = (kind: 'today' | 'bucky', lines: BillLine[], monthly: number, lang: Lang) => `
  <div class="bill bill--${kind}">
    <div class="bill-head">
      <span class="bill-title">${esc((kind === 'today' ? L.todayTitle : L.buckyTitle)[lang])}</span>
      <span class="bill-sub">${esc((kind === 'today' ? L.todaySub : L.buckySub)[lang])}</span>
    </div>
    <ul class="bill-lines">${lines.length ? lines.map((l) => line(l, lang)).join('') : `<li class="bl bl--empty">${esc(L.none[lang])}</li>`}</ul>
    <div class="bill-total">
      <span>${esc(L.month[lang])}</span><strong>${usd(monthly)}</strong>
    </div>
    <div class="bill-year">
      <span>${esc(L.year[lang])}</span><span>${usd(monthly * 12, false)}</span>
    </div>
  </div>`

export const billsHtml = (b: Bills, lang: Lang) =>
  bill('today', b.today, b.todayMonthly, lang) + bill('bucky', b.buckyos, b.buckyosMonthly, lang)
