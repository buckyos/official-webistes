import type { Text } from '../i18n'

// Plaza works (PRD "广场与种子用户邀请"): AI Workspace templates and PIKG extensions that suit public sharing. The
// first entries are what the BuckyOS team ships today (the AI Workspace demo templates and released extensions);
// community submissions are added here once selected.

export interface Work {
  slug: string
  kind: 'template' | 'extension'
  name: Text
  summary: Text
  author: Text
  art: 'quarterly' | 'film' | 'models' | 'fonts'
  /** What is inside, shown on the detail page. */
  contents: Text[]
  /** How to use it, one step per line. */
  howTo: Text[]
  /** Package or template identifier, for people who know where to look. */
  id: string
}

const team: Text = { en: 'BuckyOS team', zh: 'BuckyOS 团队' }

export const works: Work[] = [
  {
    slug: 'quarterly-review',
    kind: 'template',
    name: { en: 'Quarterly business review', zh: '季度经营分析' },
    summary: {
      en: 'A sales table, KPI cards and a wish block that writes the quarter’s analysis from the numbers',
      zh: '销售数据表、指标卡，加一个根据数字写出季度分析的许愿格',
    },
    author: team,
    art: 'quarterly',
    id: 'aiworkspace/demo/quarterly',
    contents: [
      { en: 'A sales table with region, product, revenue, cost and target', zh: '按地区、产品记录收入、成本和目标的销售表' },
      { en: 'KPI cards that read from the table', zh: '从表格取数的指标卡' },
      { en: 'A wish block that turns the table into a written analysis', zh: '把表格写成分析报告的许愿格' },
    ],
    howTo: [
      { en: 'Open it in AI Workspace and make a copy', zh: '在 AI Workspace 里打开并复制一份' },
      { en: 'Replace the sample rows with your own sales', zh: '把示例数据换成你自己的销售数据' },
      { en: 'Run the wish block to write this quarter’s analysis', zh: '运行许愿格，写出本季度的分析' },
    ],
  },
  {
    slug: 'short-film',
    kind: 'template',
    name: { en: 'AI short film: The Rainy Night Courier', zh: 'AI 短片：《雨夜快递员》' },
    summary: {
      en: 'From a script outline to character sheets, a storyboard and a final-cut preview, one wish block at a time',
      zh: '从剧本大纲到角色设定、分镜和成片预览，一个许愿格接一个',
    },
    author: team,
    art: 'film',
    id: 'aiworkspace/demo/film',
    contents: [
      { en: 'A script outline and character profiles', zh: '剧本大纲和角色设定' },
      { en: 'Three wish blocks: character sheets, storyboard, final cut', zh: '三个许愿格：角色图、分镜、成片' },
      { en: 'A page that explains the whole workflow', zh: '一页说明完整流程' },
    ],
    howTo: [
      { en: 'Open it in AI Workspace and make a copy', zh: '在 AI Workspace 里打开并复制一份' },
      { en: 'Rewrite the outline with your own story', zh: '用你自己的故事改写大纲' },
      { en: 'Run the wish blocks in order', zh: '按顺序运行三个许愿格' },
    ],
  },
  {
    slug: 'local-models',
    kind: 'extension',
    name: { en: 'Local model loader', zh: '本地模型加载器' },
    summary: {
      en: 'Lets BuckyOS run AI models on this computer’s own hardware',
      zh: '让 BuckyOS 用这台电脑自己的硬件运行 AI 模型',
    },
    author: team,
    art: 'models',
    id: 'ext-model-loader',
    contents: [
      { en: 'The engine that loads and runs local models', zh: '加载和运行本地模型的引擎' },
      { en: 'Models then show up as providers in AI Center', zh: '模型随后作为 Provider 出现在 AI Center 里' },
    ],
    howTo: [
      { en: 'Install it from your BuckyOS desktop', zh: '在 BuckyOS 桌面上安装' },
      { en: 'Pick a model that fits your computer', zh: '选一个适合这台电脑的模型' },
      { en: 'Choose it in AI Center for the tasks you want', zh: '在 AI Center 里把它用在你想要的任务上' },
    ],
  },
  {
    slug: 'print-fonts',
    kind: 'extension',
    name: { en: 'Fonts for PDF export', zh: 'PDF 导出字体包' },
    summary: {
      en: 'The fonts AI Workspace uses when it prints a page to PDF, so it looks the same everywhere',
      zh: 'AI Workspace 打印成 PDF 时使用的字体，在哪里打开都一样',
    },
    author: team,
    art: 'fonts',
    id: 'ext-fonts',
    contents: [
      { en: 'Sans, serif and monospace families', zh: '无衬线、衬线和等宽字体' },
      { en: 'Coverage for Latin, Chinese and Japanese', zh: '覆盖拉丁文、中文和日文' },
    ],
    howTo: [
      { en: 'Install it from your BuckyOS desktop', zh: '在 BuckyOS 桌面上安装' },
      { en: 'Export any AI Workspace page to PDF', zh: '把任意 AI Workspace 页面导出为 PDF' },
    ],
  },
]

export const kindLabel: Record<Work['kind'], Text> = {
  template: { en: 'AI Workspace template', zh: 'AI Workspace 模板' },
  extension: { en: 'Extension (PIKG)', zh: '扩展包（PIKG）' },
}

export const workBySlug = (slug: string) => works.find((w) => w.slug === slug)
