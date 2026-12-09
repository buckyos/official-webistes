import type { Copy, Text } from '../i18n'
import type { FileItem, Person, Screen } from './screens'

// The home page's scenario cards and their detail pages (PRD "首页要讲的使用场景"). Each card tells one thing; the
// detail page opens with what you end up with, walks through one picture per step and ends on the finished result.
// `video` is the recorded short film once it exists; until then the card's play button runs through the steps.

export interface Step {
  caption: Text
  screen: Screen
  /** A real screenshot or photo under /media, used instead of `screen` once it exists. */
  image?: string
}

export interface Scenario {
  slug: string
  group: GroupId
  title: Text
  /** Name in lists such as the footer. */
  short: Text
  summary: Text
  /** Who this is for and the problem it solves, under the summary on the detail page. */
  intro?: Text
  /** Short label of what is needed, shown on the card. */
  needs: Text
  poster: Screen
  video?: string
  result: { title: Text; body: Text; screen: Screen }
  steps: Step[]
  /** Sections after the steps, rendered by the scenario page. */
  extra?: ('why-agent' | 'outside-services' | 'workspace-costs' | 'workspace-uses' | 'bills' | 'access-modes' | 'reach' | 'long-term' | 'read-yourself')[]
  /** What to do after installing, shown in the "Try it" block. */
  tryIt: Text
}

export type GroupId = 'yours' | 'teams' | 'agent'

export const groups: { id: GroupId; title: Text; body: Text }[] = [
  {
    id: 'yours',
    title: { en: 'Your computer, your files', zh: '你的电脑，你的文件' },
    body: {
      en: 'Start with the computer you already have. Everything below runs on it.',
      zh: '从你已有的电脑开始，下面这些事都在它上面运行。',
    },
  },
  {
    id: 'teams',
    title: { en: 'For small teams', zh: '小团队' },
    body: {
      en: 'Chat, a shared drive and shared documents, from one office computer.',
      zh: '团队聊天、共享云盘和合写文档，一台办公电脑就能起步。',
    },
  },
  {
    id: 'agent',
    title: { en: 'Hand it to your Agent', zh: '交给你的 Agent' },
    body: {
      en: 'Your Personal Agent runs on the same computer and works in a browser you share with it. You step in to sign in to your accounts, or to hand over a site you are stuck on.',
      zh: '你的 Personal Agent 运行在同一台电脑上，用一个和你共用的浏览器办事。你只在两种时候出手：登录自己的账号，或者把卡住你的网站交给它。',
    },
  },
]

// ---------- Shared people and files ----------

const alice: Person = { id: 'alice', name: 'Alice', color: 'blue' }
const maya: Person = { id: 'maya', name: 'Maya', color: 'green' }
const tom: Person = { id: 'tom', name: 'Tom', color: 'amber' }
const dana: Person = { id: 'dana', name: 'Dana', color: 'violet' }
const luis: Person = { id: 'luis', name: 'Luis', color: 'slate' }

const host = 'alice.web3.buckyos.ai'
const alicePC: Copy = { en: "Alice's PC", zh: 'Alice 的电脑' }

const pictures: FileItem[] = [
  { name: 'Kyoto-temple.jpg', kind: 'image', photo: 'temple', meta: '4.2 MB', modified: { en: 'Oct 14', zh: '10月14日' } },
  { name: 'Big-Sur-coast.jpg', kind: 'image', photo: 'coast', meta: '3.8 MB', modified: { en: 'Sep 2', zh: '9月2日' } },
  { name: 'Grandma-80th.jpg', kind: 'image', photo: 'family', meta: '5.1 MB', modified: { en: 'Aug 23', zh: '8月23日' } },
  { name: 'Lisbon-night.jpg', kind: 'image', photo: 'city', meta: '2.9 MB', modified: { en: 'Jun 30', zh: '6月30日' } },
  { name: { en: 'Wedding video.mp4', zh: '婚礼视频.mp4' }, kind: 'video', meta: '1.3 GB', modified: { en: 'May 18', zh: '5月18日' } },
]

const homeFolders: FileItem[] = [
  { name: { en: 'Documents', zh: '文档' }, kind: 'folder', meta: { en: '48 items', zh: '48 项' }, modified: { en: 'Today', zh: '今天' } },
  { name: { en: 'Pictures', zh: '图片' }, kind: 'folder', meta: { en: '1,204 items', zh: '1,204 项' }, modified: { en: 'Oct 14', zh: '10月14日' } },
  { name: { en: 'Music', zh: '音乐' }, kind: 'folder', meta: { en: '312 items', zh: '312 项' }, modified: { en: 'Sep 9', zh: '9月9日' } },
  { name: { en: 'Downloads', zh: '下载' }, kind: 'folder', meta: { en: '27 items', zh: '27 项' }, modified: { en: 'Yesterday', zh: '昨天' } },
  { name: { en: 'Tax return 2025.pdf', zh: '2025 年报税表.pdf' }, kind: 'pdf', meta: '820 KB', modified: { en: 'Apr 11', zh: '4月11日' } },
  { name: { en: 'Resume.docx', zh: '简历.docx' }, kind: 'doc', meta: '64 KB', modified: { en: 'Mar 3', zh: '3月3日' } },
]

const picturesCrumbs: Copy[] = [{ en: 'Home', zh: '主目录' }, { en: 'Pictures', zh: '图片' }]

const tripChat: Screen = {
  kind: 'chat',
  title: 'BuckyOS Assistant',
  subtitle: { en: 'Your Personal Agent', zh: '你的 Personal Agent' },
  avatar: 'agent',
  messages: [
    {
      from: 'me',
      text: {
        en: 'Make a page for our weekend trip to Point Reyes. Saturday schedule, who drives with whom, what to bring. Four of us.',
        zh: '做一个我们周末去 Point Reyes 的行程页：周六的安排、谁搭谁的车、要带什么。一共四个人。',
      },
      time: '9:41',
    },
    {
      from: 'them',
      text: {
        en: 'Done. I put the schedule first and the packing list at the end. Want me to publish it?',
        zh: '做好了。行程放在最前面，装备清单在最后。要发布吗？',
      },
      time: '9:44',
      card: { title: { en: 'Point Reyes · Sat, Dec 12', zh: 'Point Reyes · 12月12日 周六' }, url: `${host}/sites/point-reyes` },
    },
  ],
}

// ---------- Scenarios ----------

export const scenarios: Scenario[] = [
  {
    slug: 'personal-server',
    group: 'yours',
    title: { en: 'Turn your own computer into a personal server', zh: '把自己的电脑变成个人服务器' },
    short: { en: 'Personal server', zh: '个人服务器' },
    summary: {
      en: "Open this computer's files in a browser, from any of your devices",
      zh: '在浏览器里打开这台电脑上的文件，换哪台设备都行',
    },
    intro: {
      en: 'Install BuckyOS, then open this computer’s files from any browser: that is the moment it becomes your personal server. Your Personal Agent runs here too, on a computer you own.',
      zh: '装好 BuckyOS，在任意浏览器里打开这台电脑上的文件，它就成了你的个人服务器。你的 Personal Agent 也运行在这里，运行在你自己拥有的电脑上。',
    },
    needs: { en: 'A Windows PC or a Mac', zh: '一台 Windows 电脑或 Mac' },
    poster: {
      kind: 'files',
      host,
      device: alicePC,
      crumbs: picturesCrumbs,
      items: pictures,
      selected: 0,
      preview: true,
    },
    result: {
      title: { en: 'The photo on your PC, open in your phone’s browser', zh: '手机浏览器里打开的，就是电脑上的那张照片' },
      body: {
        en: 'The photo never left your computer. BuckyOS serves it to your browser, the way a website is served.',
        zh: '照片一直在你的电脑上。BuckyOS 像网站一样，把它提供给你的浏览器。',
      },
      screen: {
        kind: 'phone',
        screen: { kind: 'files', host, device: alicePC, crumbs: picturesCrumbs, items: pictures, selected: 0, preview: true },
      },
    },
    steps: [
      {
        caption: {
          en: 'Start with a file you know: a trip photo in the Pictures folder on your PC',
          zh: '从一个熟悉的文件开始：电脑「图片」文件夹里的一张旅行照片',
        },
        screen: { kind: 'os-folder', os: 'windows', folder: { en: 'Pictures', zh: '图片' }, items: pictures, selected: 0 },
      },
      {
        caption: {
          en: 'In a browser, open your BuckyOS address and go to Files',
          zh: '在浏览器里打开你的 BuckyOS 地址，进入「文件」',
        },
        screen: { kind: 'files', host, device: alicePC, crumbs: [{ en: 'Home', zh: '主目录' }], items: homeFolders, selected: 1 },
      },
      {
        caption: {
          en: 'Open Pictures. It is the same folder, with the same photo',
          zh: '打开「图片」，是同一个文件夹，同一张照片',
        },
        screen: { kind: 'files', host, device: alicePC, crumbs: picturesCrumbs, items: pictures, selected: 0, preview: true },
      },
      {
        caption: {
          en: 'On your phone, the same address opens the same photo',
          zh: '在手机上打开同一个地址，看到的也是这张照片',
        },
        screen: {
          kind: 'phone',
          screen: { kind: 'files', host, device: alicePC, crumbs: picturesCrumbs, items: pictures, selected: 0, preview: true },
        },
      },
    ],
    extra: ['why-agent', 'outside-services'],
    tryIt: {
      en: 'After installing, open your BuckyOS address in any browser and choose Files.',
      zh: '装好后，在任意浏览器里打开你的 BuckyOS 地址，选择「文件」。',
    },
  },
  {
    slug: 'ai-workspace',
    group: 'yours',
    title: { en: 'Use AI Workspace on your own computer', zh: '在自己的电脑上使用 AI Workspace' },
    short: { en: 'AI Workspace', zh: 'AI Workspace' },
    summary: {
      en: 'Notes, boards and shared documents that live on your own disk',
      zh: '笔记、白板和合写的文档，都放在自己的硬盘上',
    },
    intro: {
      en: 'If you pay for Notion, Miro or Google Docs, this is for you. AI Workspace comes with BuckyOS and is open source. How much it holds, and how many people can work in it together, depends on your computer, not on a plan.',
      zh: '如果你在为 Notion、Miro 或 Google Docs 付订阅费，这个场景就是为你准备的。AI Workspace 随 BuckyOS 自带，而且开源。能存多少、能多少人一起协作，只取决于你的电脑，而不是你买了哪个套餐。',
    },
    needs: { en: 'Included with BuckyOS', zh: 'BuckyOS 自带' },
    poster: {
      kind: 'doc',
      title: { en: 'Book club · winter plan', zh: '读书会 · 冬季计划' },
      workspace: { en: "Alice's workspace", zh: 'Alice 的工作区' },
      saved: { en: "Saved on Alice's PC", zh: '已保存在 Alice 的电脑上' },
      people: [alice, maya, tom],
      blocks: [
        { type: 'h', text: { en: 'December', zh: '十二月' } },
        { type: 'li', text: { en: 'Read: The Left Hand of Darkness', zh: '共读：《黑暗的左手》' } },
        { type: 'li', text: { en: 'Meet Sunday the 14th, at Maya’s', zh: '14 号周日，在 Maya 家' }, cursor: 'maya' },
        { type: 'h', text: { en: 'January', zh: '一月' } },
        { type: 'li', text: { en: 'Vote on the next three books', zh: '投票选出接下来的三本书' }, cursor: 'tom', by: 'tom' },
      ],
    },
    result: {
      title: { en: 'A document three people wrote together, saved in your workspace', zh: '三个人一起写好的文档，保存在你的工作区里' },
      body: {
        en: 'Your friends edited it from their own browsers. The document itself is on your computer.',
        zh: '朋友们在各自的浏览器里编辑，文档本身在你的电脑上。',
      },
      screen: {
        kind: 'doc',
        title: { en: 'Book club · winter plan', zh: '读书会 · 冬季计划' },
        workspace: { en: "Alice's workspace", zh: 'Alice 的工作区' },
        saved: { en: "Saved on Alice's PC", zh: '已保存在 Alice 的电脑上' },
        people: [alice, maya, tom],
        blocks: [
          { type: 'h', text: { en: 'December', zh: '十二月' } },
          { type: 'li', text: { en: 'Read: The Left Hand of Darkness', zh: '共读：《黑暗的左手》' } },
          { type: 'li', text: { en: 'Meet Sunday the 14th, at Maya’s', zh: '14 号周日，在 Maya 家' } },
          { type: 'done', text: { en: 'Maya brings tea, Tom brings snacks', zh: 'Maya 带茶，Tom 带零食' } },
          { type: 'h', text: { en: 'January', zh: '一月' } },
          { type: 'li', text: { en: 'Vote on the next three books', zh: '投票选出接下来的三本书' } },
          { type: 'li', text: { en: 'Try a library meeting room', zh: '试试图书馆的会议室' } },
        ],
      },
    },
    steps: [
      {
        caption: {
          en: 'Open AI Workspace, which comes with BuckyOS, and start a document',
          zh: '打开 BuckyOS 自带的 AI Workspace，新建一份文档',
        },
        screen: {
          kind: 'doc',
          title: { en: 'Book club · winter plan', zh: '读书会 · 冬季计划' },
          workspace: { en: "Alice's workspace", zh: 'Alice 的工作区' },
          saved: { en: "Saved on Alice's PC", zh: '已保存在 Alice 的电脑上' },
          people: [alice],
          blocks: [
            { type: 'h', text: { en: 'December', zh: '十二月' } },
            { type: 'li', text: { en: 'Read: The Left Hand of Darkness', zh: '共读：《黑暗的左手》' }, cursor: 'alice' },
          ],
        },
      },
      {
        caption: {
          en: 'Invite people with a link. They open it in their own browser',
          zh: '用链接邀请朋友，他们在自己的浏览器里打开',
        },
        screen: {
          kind: 'doc',
          title: { en: 'Book club · winter plan', zh: '读书会 · 冬季计划' },
          workspace: { en: "Alice's workspace", zh: 'Alice 的工作区' },
          saved: { en: "Saved on Alice's PC", zh: '已保存在 Alice 的电脑上' },
          people: [alice, maya, tom],
          share: true,
          blocks: [
            { type: 'h', text: { en: 'December', zh: '十二月' } },
            { type: 'li', text: { en: 'Read: The Left Hand of Darkness', zh: '共读：《黑暗的左手》' } },
          ],
        },
      },
      {
        caption: {
          en: 'Write together. You can see where each person is typing',
          zh: '一起写，能看到每个人正在写哪里',
        },
        screen: {
          kind: 'doc',
          title: { en: 'Book club · winter plan', zh: '读书会 · 冬季计划' },
          workspace: { en: "Alice's workspace", zh: 'Alice 的工作区' },
          saved: { en: "Saved on Alice's PC", zh: '已保存在 Alice 的电脑上' },
          people: [alice, maya, tom],
          blocks: [
            { type: 'h', text: { en: 'December', zh: '十二月' } },
            { type: 'li', text: { en: 'Read: The Left Hand of Darkness', zh: '共读：《黑暗的左手》' } },
            { type: 'li', text: { en: 'Meet Sunday the 14th, at Maya’s', zh: '14 号周日，在 Maya 家' }, cursor: 'maya', by: 'maya' },
            { type: 'h', text: { en: 'January', zh: '一月' } },
            { type: 'li', text: { en: 'Vote on the next three books', zh: '投票选出接下来的三本书' }, cursor: 'tom', by: 'tom' },
          ],
        },
      },
      {
        caption: {
          en: 'The finished document stays in your workspace, on your disk',
          zh: '写完的文档留在你的工作区里，也就是你的硬盘上',
        },
        screen: {
          kind: 'files',
          host,
          device: alicePC,
          crumbs: [{ en: 'Workspace', zh: '工作区' }, { en: 'Book club', zh: '读书会' }],
          items: [
            { name: { en: 'Winter plan', zh: '冬季计划' }, kind: 'doc', meta: '18 KB', modified: { en: 'Just now', zh: '刚刚' } },
            { name: { en: 'Reading list', zh: '书单' }, kind: 'sheet', meta: '9 KB', modified: { en: 'Nov 30', zh: '11月30日' } },
            { name: { en: 'Autumn notes', zh: '秋季笔记' }, kind: 'doc', meta: '24 KB', modified: { en: 'Oct 2', zh: '10月2日' } },
          ],
          selected: 0,
        },
      },
    ],
    extra: ['workspace-uses', 'workspace-costs'],
    tryIt: {
      en: 'After installing, open AI Workspace from your BuckyOS desktop and choose New document.',
      zh: '装好后，在 BuckyOS 桌面打开 AI Workspace，新建一份文档。',
    },
  },
  {
    slug: 'small-business',
    group: 'teams',
    title: { en: 'Work out what your office subscriptions cost', zh: '帮小企业算一算办公订阅这笔账' },
    short: { en: 'Office cost comparison', zh: '小企业办公账单' },
    summary: {
      en: 'Team chat, a shared drive and shared documents on one office computer. Compare the two bills',
      zh: '团队聊天、共享云盘、合写文档，一台办公电脑就能起步。对比两份账单',
    },
    intro: {
      en: 'A small law firm, accounting office or dental practice in the US pays a seat fee for Slack, another for Microsoft 365 or Google Workspace, and often more for tools like Notion. The standard edition of BuckyOS includes team chat, a shared drive and online documents, and its storage is only limited by your hardware.',
      zh: '在美国，一家小型律师事务所、会计事务所或牙科诊所，要按人头给 Slack 付一份钱，给 Microsoft 365 或 Google Workspace 再付一份，常常还要加上 Notion 这类工具。BuckyOS 标准版自带团队聊天、共享云盘和在线文档，存储空间只受你的硬件限制。',
    },
    needs: { en: 'Standard edition, one office PC', zh: '标准版，一台办公电脑' },
    poster: { kind: 'bills' },
    result: {
      title: { en: 'The same six-person team, two monthly bills', zh: '同一个六人团队的两份月账单' },
      body: {
        en: 'Same people, same daily work. One bill pays a seat fee for each tool; the other pays to run one computer.',
        zh: '同样的人，同样的日常工作。一份按人头为每个工具付席位费，另一份付的是一台电脑的运行成本。',
      },
      screen: { kind: 'bills' },
    },
    steps: [
      {
        caption: {
          en: 'Dana, at a six-person accounting firm in Austin, gets a message from Luis in Message Hub',
          zh: 'Dana 在奥斯汀一家六人会计事务所工作，她在 Message Hub 里收到 Luis 的消息',
        },
        screen: {
          kind: 'chat',
          list: [
            { name: { en: 'Front desk', zh: '前台' }, kind: 'group', preview: { en: 'Mrs. Ortiz is here for 2:30', zh: 'Ortiz 太太到了，约的 2:30' } },
            { name: 'Ana Cho', kind: 'person', preview: { en: 'Payroll is done for this week', zh: '本周工资已经发完' } },
            { name: 'BuckyOS Assistant', kind: 'agent', preview: { en: 'Here is the summary you asked for', zh: '这是你要的摘要' } },
          ],
          title: 'Luis Rivera',
          subtitle: { en: 'Rivera & Cho, CPAs', zh: 'Rivera & Cho 会计事务所' },
          avatar: 'person',
          messages: [
            {
              from: 'them',
              name: 'Luis',
              text: {
                en: 'Morning. Can you check the Q3 receipts in the Patel folder before our 3 o’clock?',
                zh: '早。下午三点开会前，能帮我核一下 Patel 文件夹里的三季度收据吗？',
              },
              time: '9:12',
            },
            { from: 'me', text: { en: 'On it. I’ll start the client letter too.', zh: '好，我顺便把给客户的信起个头。' }, time: '9:14' },
          ],
        },
      },
      {
        caption: {
          en: 'She opens the receipts from the team drive',
          zh: '她从团队云盘打开收据',
        },
        screen: {
          kind: 'files',
          host: 'riveracho.web3.buckyos.ai',
          device: { en: 'Office PC', zh: '办公电脑' },
          crumbs: [{ en: 'Team drive', zh: '团队云盘' }, { en: 'Clients', zh: '客户' }, 'Patel'],
          places: 'team',
          items: [
            { name: { en: 'Q3 receipts.pdf', zh: '三季度收据.pdf' }, kind: 'pdf', meta: '2.4 MB', modified: { en: 'Oct 3', zh: '10月3日' } },
            { name: { en: '2026 estimates.xlsx', zh: '2026 预估.xlsx' }, kind: 'sheet', meta: '88 KB', modified: { en: 'Sep 28', zh: '9月28日' } },
            { name: { en: 'Engagement letter.pdf', zh: '委托书.pdf' }, kind: 'pdf', meta: '310 KB', modified: { en: 'Jan 15', zh: '1月15日' } },
            { name: { en: 'Prior years', zh: '往年资料' }, kind: 'folder', meta: { en: '6 items', zh: '6 项' }, modified: { en: 'Jan 15', zh: '1月15日' } },
          ],
          selected: 0,
        },
      },
      {
        caption: {
          en: 'Luis joins her in the client letter, and they finish it together',
          zh: 'Luis 也打开了给客户的信，两人一起改完',
        },
        screen: {
          kind: 'doc',
          host: 'riveracho.web3.buckyos.ai',
          title: { en: 'Patel · Q3 estimated tax letter', zh: 'Patel · 三季度预缴税说明信' },
          workspace: { en: 'Rivera & Cho', zh: 'Rivera & Cho' },
          saved: { en: 'Saved on the office PC', zh: '已保存在办公电脑上' },
          people: [dana, luis],
          blocks: [
            { type: 'p', text: { en: 'Dear Mr. and Mrs. Patel,', zh: 'Patel 先生、太太：' } },
            {
              type: 'p',
              text: {
                en: 'We reviewed your third-quarter receipts. Your estimated payment for Q4 is $3,140, due January 15.',
                zh: '我们核对了你们第三季度的收据。第四季度的预缴税额为 3,140 美元，1 月 15 日前缴纳。',
              },
              cursor: 'luis',
              by: 'luis',
            },
            {
              type: 'p',
              text: { en: 'The home-office deduction is now included, which lowered the amount.', zh: '这次计入了家庭办公扣除，所以金额有所降低。' },
              cursor: 'dana',
            },
          ],
        },
      },
      {
        caption: {
          en: 'All of it runs on one office computer, with the standard edition',
          zh: '这些都跑在一台办公电脑上，用的是标准版',
        },
        screen: {
          kind: 'desktop',
          host: 'riveracho.web3.buckyos.ai',
          device: { en: 'Office PC', zh: '办公电脑' },
          apps: ['messagehub', 'files', 'aiworkspace', 'agentbrowser', 'aicenter', 'settings'],
        },
      },
    ],
    extra: ['bills'],
    tryIt: {
      en: 'Install the standard edition on one office computer, then follow the self-serve guides on the Business page.',
      zh: '在一台办公电脑上安装标准版，然后跟着企业页的自助教程配置。',
    },
  },
  {
    slug: 'agent-website',
    group: 'agent',
    title: { en: 'Have your Agent build a website, then send friends the link', zh: '让 Agent 做一个网站，发链接给朋友' },
    short: { en: 'Websites your Agent builds', zh: '让 Agent 建网站' },
    summary: {
      en: 'Your computer hosts the site, so the page that worked on your screen can reach your friends',
      zh: '这台电脑就能托管网站，自己屏幕上预览成功的页面，可以直接发给朋友',
    },
    intro: {
      en: 'Built a page with Codex or Claude Code? It probably only opens at 127.0.0.1, on your own computer. With BuckyOS that computer is already a web server: your Agent builds the site, and you decide who can open it.',
      zh: '用 Codex 或 Claude Code 做过网页？做好的页面多半只能在自己电脑的 127.0.0.1 上打开。装了 BuckyOS，这台电脑本身就是一台网站服务器：Agent 把网站做好，谁能打开由你决定。',
    },
    needs: { en: 'Personal Agent and an AI model', zh: 'Personal Agent 与一个 AI 模型' },
    poster: { kind: 'web', url: `${host}/sites/point-reyes`, chrome: 'plain', page: 'trip' },
    result: {
      title: { en: 'A trip page your friends open on their own phones', zh: '朋友在自己手机上打开的行程页' },
      body: {
        en: 'You choose who can open it: anyone with the link, or only people who sign in.',
        zh: '谁能打开由你决定：拿到链接的人都能打开，或者登录后才能打开。',
      },
      screen: { kind: 'phone', screen: { kind: 'web', url: `${host}/sites/point-reyes`, chrome: 'plain', page: 'trip' } },
    },
    steps: [
      {
        caption: {
          en: 'Tell your Agent what you need: a page for this weekend’s trip with three friends',
          zh: '把需求告诉 Agent：做一个我们四个人周末出游用的行程页',
        },
        screen: tripChat,
      },
      {
        caption: {
          en: 'Look over the preview. Ask for changes in plain words',
          zh: '看看预览，要改的地方直接说',
        },
        screen: { kind: 'web', url: `${host}/sites/point-reyes`, chrome: 'plain', page: 'trip' },
      },
      {
        caption: {
          en: 'Publish it, and choose who can open it',
          zh: '发布，并选择谁能打开',
        },
        screen: { kind: 'web', url: `${host}/sites/point-reyes`, chrome: 'plain', page: 'publish' },
      },
      {
        caption: {
          en: 'Send the link. Your friend opens it on another phone',
          zh: '把链接发出去，朋友在另一台手机上打开',
        },
        screen: { kind: 'phone', screen: { kind: 'web', url: `${host}/sites/point-reyes`, chrome: 'plain', page: 'trip' } },
      },
    ],
    extra: ['access-modes', 'reach'],
    tryIt: {
      en: 'After installing, open Message Hub, start a chat with your Agent and describe the page you want.',
      zh: '装好后，打开 Message Hub，和你的 Agent 开一个对话，描述你想要的页面。',
    },
  },
  {
    slug: 'agent-email',
    group: 'agent',
    title: { en: 'Sign in once, and let your Agent check your mail', zh: '登录一次，让 Agent 帮你查邮件' },
    short: { en: 'Agent checks your mail', zh: '让 Agent 查邮件' },
    summary: {
      en: 'Agent Browser is a browser you share with your Agent. You sign in; it works with that session',
      zh: 'Agent 浏览器是你和 Agent 共用的浏览器。你自己登录，Agent 沿用登录状态办事',
    },
    intro: {
      en: 'Agent Browser is mostly for your Agent. You open it when you need to, usually to sign in to an account. After that, the Agent can work with that account whenever you ask, and there is no end to what you can hand over this way.',
      zh: 'Agent 浏览器主要由 Agent 使用，你只在需要时打开它，通常是为了登录某个账号。登录之后，你随时可以让 Agent 用这个账号办事，能交给它的事情没有上限。',
    },
    needs: { en: 'Agent Browser, included', zh: 'Agent 浏览器，系统自带' },
    poster: {
      kind: 'web',
      url: 'mail.google.com',
      chrome: 'agent',
      page: 'inbox',
      agent: { en: 'Looking for today’s confirmation email', zh: '正在找今天的确认邮件' },
    },
    result: {
      title: { en: 'An answer from your own inbox', zh: '从你自己的收件箱里查到的答案' },
      body: {
        en: 'The Agent looked in Gmail through Agent Browser, where you had signed in, and replied in Message Hub.',
        zh: 'Agent 在你已经登录的 Agent 浏览器里查了 Gmail，然后在 Message Hub 里回复你。',
      },
      screen: {
        kind: 'phone',
        screen: {
          kind: 'chat',
          title: 'BuckyOS Assistant',
          subtitle: { en: 'Your Personal Agent', zh: '你的 Personal Agent' },
          avatar: 'agent',
          messages: [
            { from: 'me', text: { en: 'Did today’s confirmation email come in?', zh: '今天的确认邮件到了吗？' }, time: '8:02' },
            {
              from: 'them',
              text: {
                en: 'Yes. Harbor Inn confirmed your stay at 7:48 AM: Dec 12 to 14, two nights, confirmation number 58213.',
                zh: '到了。Harbor Inn 早上 7:48 发来确认：12 月 12 日至 14 日，两晚，确认号 58213。',
              },
              time: '8:03',
            },
          ],
        },
      },
    },
    steps: [
      {
        caption: {
          en: 'Open Agent Browser and go to Gmail',
          zh: '打开 Agent 浏览器，进入 Gmail',
        },
        screen: { kind: 'web', url: 'accounts.google.com', chrome: 'agent', page: 'mail-signin' },
      },
      {
        caption: {
          en: 'Sign in yourself, the way you always do. The session stays in this browser',
          zh: '像平时一样自己登录，登录状态留在这个浏览器里',
        },
        screen: { kind: 'web', url: 'mail.google.com', chrome: 'agent', page: 'inbox' },
      },
      {
        caption: {
          en: 'Ask your Agent: did today’s confirmation email come in?',
          zh: '问 Agent：今天的确认邮件到了吗？',
        },
        screen: {
          kind: 'chat',
          title: 'BuckyOS Assistant',
          subtitle: { en: 'Your Personal Agent', zh: '你的 Personal Agent' },
          avatar: 'agent',
          messages: [{ from: 'me', text: { en: 'Did today’s confirmation email come in?', zh: '今天的确认邮件到了吗？' }, time: '8:02' }],
        },
      },
      {
        caption: {
          en: 'The Agent looks through the inbox in that browser and answers',
          zh: 'Agent 在这个浏览器里查收件箱，然后回答你',
        },
        screen: {
          kind: 'web',
          url: 'mail.google.com',
          chrome: 'agent',
          page: 'inbox',
          agent: { en: 'Found it: “Your stay is confirmed”', zh: '找到了：「您的预订已确认」' },
        },
      },
    ],
    extra: ['long-term'],
    tryIt: {
      en: 'After installing, open Agent Browser from your BuckyOS desktop, sign in to your mail, then ask your Agent in Message Hub.',
      zh: '装好后，从 BuckyOS 桌面打开 Agent 浏览器登录邮箱，再到 Message Hub 里问你的 Agent。',
    },
  },
  {
    slug: 'agent-forms',
    group: 'agent',
    title: { en: 'Can’t read a website, and can’t fill it in? Let your Agent help', zh: '遇到看不懂、又难填的网站，让 Agent 搭把手' },
    short: { en: 'Agent helps with forms', zh: '让 Agent 代填表单' },
    summary: {
      en: 'Hand a form to your Agent in your own words. When it needs something, it asks you',
      zh: '用自己的话把表单交给 Agent，缺什么信息它会来问你',
    },
    intro: {
      en: 'In another country and need something done on a local website? The language is unfamiliar, there are forms to fill in, and the site may not work on a phone. Open it in Agent Browser and hand it over. You stay where you are comfortable and answer the occasional question.',
      zh: '人在国外，要在当地网站上办一件事？语言看不懂，表单一大堆，网站可能还不适合手机。用 Agent 浏览器打开它，交给 Agent。你待在自己熟悉的地方，偶尔回答一个问题就好。',
    },
    needs: { en: 'Agent Browser and Message Hub', zh: 'Agent 浏览器与 Message Hub' },
    poster: { kind: 'phone', screen: { kind: 'web', url: 'city.example.jp/juminhyo', chrome: 'agent', page: 'jp-handoff' } },
    result: {
      title: { en: 'The form is done, and you answered one question', zh: '表单填完了，你只回答了一个问题' },
      body: {
        en: 'The Agent filled in a Japanese form you could not read, stopped once to ask you, then went back and finished it.',
        zh: 'Agent 填好了一份你看不懂的日文表单，中途问过你一次，然后回到表单把它填完。',
      },
      screen: {
        kind: 'phone',
        screen: { kind: 'web', url: 'city.example.jp/juminhyo', chrome: 'agent', page: 'jp-filling', agent: { en: 'Form filled. Review before sending', zh: '已填完，提交前请你过目' } },
      },
    },
    steps: [
      {
        caption: {
          en: 'Open the site in Agent Browser. Here: a city office form in Japanese, on a phone',
          zh: '在 Agent 浏览器里打开网站。示例是一份日文的市役所申请表，在手机上',
        },
        screen: { kind: 'phone', screen: { kind: 'web', url: 'city.example.jp/juminhyo', chrome: 'agent', page: 'jp-form' } },
      },
      {
        caption: {
          en: 'Tap Hand to Agent and write what you need, in your own language',
          zh: '点「交给 Agent」，用你熟悉的语言写下要办的事',
        },
        screen: { kind: 'phone', screen: { kind: 'web', url: 'city.example.jp/juminhyo', chrome: 'agent', page: 'jp-handoff' } },
      },
      {
        caption: {
          en: 'The Agent fills in the form. When something is missing, it asks you in Message Hub',
          zh: 'Agent 开始填写，缺少信息时，通过 Message Hub 问你',
        },
        screen: {
          kind: 'phone',
          screen: {
            kind: 'chat',
            title: 'BuckyOS Assistant',
            subtitle: { en: 'Residence certificate request', zh: '住民票申请' },
            avatar: 'agent',
            notice: {
              app: 'Message Hub',
              text: { en: 'BuckyOS Assistant: The form asks when you moved in', zh: 'BuckyOS Assistant：表单要填迁入日期' },
            },
            messages: [
              {
                from: 'them',
                text: {
                  en: 'The form asks for the date you moved to your current address. When was that?',
                  zh: '表单要填你搬到现住址的日期，是哪一天？',
                },
                time: '14:20',
              },
              { from: 'me', text: { en: 'March 1, 2026', zh: '2026 年 3 月 1 日' }, time: '14:22' },
            ],
          },
        },
      },
      {
        caption: {
          en: 'Reply, and the Agent goes back to the same form and carries on',
          zh: '回复之后，Agent 回到原来的表单继续填',
        },
        screen: {
          kind: 'phone',
          screen: {
            kind: 'web',
            url: 'city.example.jp/juminhyo',
            chrome: 'agent',
            page: 'jp-filling',
            agent: { en: 'Filling in: date of moving in', zh: '正在填写：迁入日期' },
          },
        },
      },
    ],
    extra: ['read-yourself'],
    tryIt: {
      en: 'After installing, open the site in Agent Browser and tap Hand to Agent.',
      zh: '装好后，在 Agent 浏览器里打开网站，点「交给 Agent」。',
    },
  },
]

export const scenarioBySlug = (slug: string) => scenarios.find((s) => s.slug === slug)

/** Rough length of the walk-through, shown on the play button until a real video exists. */
export const walkthroughSeconds = (s: Scenario) => (s.steps.length + 1) * 6
