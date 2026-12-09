import type { Chapter } from './types'

// Chapter 4: Agent Browser and Spider. The Agent uses today's internet for you in a browser of its own: it does
// tasks on sites, keeps watch on the ones you read, publishes papers and keeps AI Threads going in HomeStation.
// Re-laying out pages was dropped (2026-12-02), so it is not mentioned.

export const browser: Chapter = {
  id: 'browser',
  title: { en: 'Agent Browser: your Agent uses the web for you', zh: 'Agent 浏览器：让 Agent 替你用好现在的互联网' },
  short: { en: 'Agent Browser', zh: 'Agent 浏览器' },
  lead: {
    en: 'Your Agent gets a browser of its own, so it can work on today’s websites for you without getting in your way.',
    zh: 'Agent 有一个自己的浏览器，替你在现在的网站上办事，又不打扰你。',
  },
  slides: [
    {
      id: 'ab-own',
      title: { en: 'Your Agent has its own browser', zh: 'Agent 有自己的浏览器' },
      body: [
        {
          en: 'Agent Browser is separate from the browser you use every day, so the Agent can work while you keep browsing. Your only job is to sign in to an account for it when it asks.',
          zh: 'Agent 浏览器和你平时用的浏览器是分开的，Agent 干活时你照样上你的网。你要做的，只是在它需要时帮它登录一下账号。',
        },
        {
          en: 'You type the password yourself and the sign-in stays, like in any browser. Giving the Agent an account of its own is fine too.',
          zh: '密码由你自己输入，登录状态会像普通浏览器一样保留下来。给 Agent 单独注册一个账号也可以。',
        },
      ],
      visual: { scene: 'browser.own', crop: [690, 60, 336, 476] },
      marks: [
        {
          t: 'signin',
          label: { en: 'You sign in', zh: '你来登录' },
          text: { en: 'The Agent never types your passwords.', zh: 'Agent 从来不替你输密码。' },
          side: 'right',
        },
        {
          t: 'agent',
          label: { en: 'The Agent’s avatar', zh: 'Agent 头像' },
          text: {
            en: 'Tap it to talk to the Agent, or to pause or stop what it is doing.',
            zh: '点它打开聊天框；Agent 干活时，也可以在这里暂停或停止。',
          },
          side: 'bottom',
        },
        {
          t: 'signed',
          label: { en: 'Websites signed in to', zh: '登录过的网站' },
          text: {
            en: 'Every site the Agent can use with your accounts. Sign out of one and that site’s data is cleared.',
            zh: 'Agent 能用你的账号打开哪些网站，一目了然。退出某个网站，会清掉这个网站的数据。',
          },
          side: 'left',
        },
        {
          t: 'rings',
          label: { en: 'Who is driving', zh: '谁在操作' },
          text: {
            en: 'The ring around the avatar: blue while the Agent works, amber when it is your turn, red when it is stuck.',
            zh: '看头像的边框：蓝色是 Agent 在操作，黄色是轮到你，红色是卡住了。',
          },
          side: 'left',
        },
      ],
    },
    {
      id: 'ab-task',
      title: { en: 'Hand over a site you can’t use well', zh: '把难用的网站交给 Agent' },
      body: [
        {
          en: 'Travelling, on a phone, in front of a site in another language that was never made for phones? Tap ＋ and write what you need in your own language.',
          zh: '在旅途中、拿着手机，面对一个外语网站，还没有手机版？点 ＋，用你熟悉的语言写下要办的事。',
        },
        {
          en: 'When the Agent needs something it asks you in MessageHub. A picture code it can’t read is handed to you; type it and let the Agent carry on.',
          zh: 'Agent 缺什么信息，会在 MessageHub 里问你。碰到它认不出的验证码，它会暂停交给你；你填好后，再让它继续。',
        },
      ],
      say: [
        { en: 'Book the day pass for Dec 20, afternoon, two adults. Use my name.', zh: '帮我约 12 月 20 日下午的日归温泉，两个大人，名字用我的。' },
      ],
      note: {
        en: 'The Agent does one task at a time. New tasks wait in a queue and start when the one before succeeds.',
        zh: 'Agent 一次只办一件事。新的交办会排队，前一件成功后自动开始。',
      },
      visual: { scene: 'browser.task', crop: [30, 0, 310, 650] },
      marks: [
        {
          t: 'm-ask',
          label: { en: '＋, then ask', zh: '点 ＋ 交办' },
          text: { en: 'Ask Jarvis to do something on this website.', zh: '「让 Jarvis 在这个网站上办一件事」。' },
          side: 'bottom',
        },
        {
          t: 'question',
          label: { en: 'It asks you', zh: '缺信息就问你' },
          text: { en: 'Questions come in MessageHub, like any message.', zh: '问题像普通消息一样发到 MessageHub。' },
          side: 'bottom',
        },
        {
          t: 'resume',
          label: { en: 'Your turn, then back', zh: '你填完，交还给它' },
          text: { en: 'After the code, tap Let Jarvis continue.', zh: '填好验证码，点「让 Jarvis 继续」。' },
          side: 'top',
        },
      ],
    },
    {
      id: 'ab-sources',
      title: { en: 'Turn the sites you read into one feed', zh: '把常去的网站变成一条 Feed' },
      body: [
        {
          en: 'On a site you check often, tap ＋ and choose Add this website to your sources. From then on the Agent watches it for you.',
          zh: '在常去的网站上点 ＋，选「把本站加入源站」。从此由 Agent 替你盯着它。',
        },
        {
          en: 'New articles arrive in HomeStation translated into your language and in one tidy format, whichever site they came from. When several sites cover the same story, they are put together.',
          zh: '新文章会出现在 HomeStation，翻译成你的语言，不管来自哪个网站都是统一的格式。几个网站说的是同一件事，会被归到一起。',
        },
      ],
      note: {
        en: 'Preparing a new source takes a few minutes. Recommended sources help you start. Sources can also collect orders, events and mail from sites you signed in to.',
        zh: '准备一个新源站需要几分钟；刚开始可以先从推荐的源站选。源站也能收集你登录过的网站上的订单、活动和邮件。',
      },
      visual: { scene: 'browser.sources', crop: [716, 0, 310, 650] },
      marks: [
        {
          t: 'add-source',
          label: { en: 'Add as a source', zh: '加入源站' },
          side: 'bottom',
        },
        {
          t: 'translated',
          label: { en: 'In your language', zh: '翻译成你的语言' },
          text: { en: 'Same layout for every site: title, picture, where it came from.', zh: '每个网站都是一样的样式：标题、图片、出处。' },
          side: 'left',
        },
        {
          t: 'topic',
          label: { en: 'Across sites', zh: '跨站聚合' },
          text: { en: 'One story, several sites: read it once.', zh: '同一件事，几个网站都在说，只看一次就够了。' },
          side: 'left',
        },
      ],
    },
    {
      id: 'ab-paper',
      title: { en: 'A paper that publishes itself', zh: '会定期出版的画报' },
      body: [
        {
          en: 'Like the moving newspapers in Harry Potter, your Agent puts out an issue on a schedule: the stories that matter to you, with their pictures and videos, laid out as a front page.',
          zh: '像《哈利·波特》里会动的魔法报纸：Agent 按时为你出一期画报，把你关心的内容连同图片和视频排成一张头版。',
        },
        {
          en: 'Every issue is an AI Workspace canvas. Keep it for good, make your own version of it, or share it with friends.',
          zh: '每一期都是一张 AI Workspace 画布：可以一直留着，可以改成你自己的版本，也可以分享给朋友。',
        },
      ],
      visual: { scene: 'browser.paper', crop: [40, 70, 520, 560] },
      marks: [
        {
          t: 'mast',
          label: { en: 'One issue at a time', zh: '一期一期地出' },
          text: { en: 'Numbered and dated, on the schedule you choose. Past issues stay.', zh: '有期号、有日期，按你定的时间出版，往期都留着。' },
          side: 'right',
        },
        {
          t: 'lead',
          label: { en: 'Pictures that move', zh: '图会动' },
          text: { en: 'Videos can sit in the page, next to the pictures.', zh: '视频也能和图片一起放进版面。' },
          side: 'right',
        },
        {
          t: 'remix',
          label: { en: 'Make it yours', zh: '二次创作' },
          text: { en: 'Copy the issue and edit it like any canvas.', zh: '复制一份，像编辑普通画布一样改。' },
          side: 'left',
        },
        {
          t: 'share',
          label: { en: 'Share with friends', zh: '分享给朋友' },
          side: 'bottom',
        },
      ],
    },
    {
      id: 'ab-thread',
      title: { en: 'AI Thread: a topic your Agent follows', zh: 'AI Thread：让 Agent 跟进一个话题' },
      body: [
        {
          en: 'Start an AI Thread in HomeStation on something you care about, space exploration for example. The Agent keeps collecting for it, from your sources and from searches.',
          zh: '在 HomeStation 里为你关心的事开一个 AI Thread，比如「太空探索」。Agent 会从你的源站和搜索里持续为它收集内容。',
        },
        {
          en: 'Turn on Follow up and the thread becomes a paper that comes out regularly.',
          zh: '打开「持续跟进」，这个话题就会定期出一期画报。',
        },
      ],
      visual: { scene: 'browser.thread', crop: [100, 60, 640, 568] },
      marks: [
        {
          t: 'rail',
          label: { en: 'In HomeStation', zh: '在 HomeStation 里' },
          side: 'right',
        },
        {
          t: 'topic',
          label: { en: 'Your topic', zh: '你的话题' },
          side: 'right',
        },
        {
          t: 'follow',
          label: { en: 'Follow up', zh: '持续跟进' },
          text: { en: 'Pick when it comes out; each issue is a paper.', zh: '定好出版时间，每期都是一份画报。' },
          side: 'right',
        },
        {
          t: 'items',
          label: { en: 'What it found', zh: 'Agent 找到的内容' },
          text: { en: 'Each item says where it came from.', zh: '每一条都标着出处。' },
          side: 'bottom',
        },
      ],
    },
    {
      id: 'ab-garden',
      title: { en: 'A board of your own, from your accounts', zh: '用自己的账号，搭一个专属面板' },
      preview: true,
      body: [
        {
          en: 'Sign in to the sites you use for work or study, and the Agent can build a page from them that only you can open: what is due this week, how far along each course is, which orders are on their way. We call it a secret garden.',
          zh: '登录你工作、学习常用的网站，Agent 就能用这些数据给你搭一个只有你能打开的页面：本周要交什么、每门课学到哪了、哪些订单在路上。我们叫它「秘密花园」。',
        },
        {
          en: 'Papers and secret gardens show up on Agent Browser’s home page, next to the Agent’s to-do list and the sites you signed in to.',
          zh: '画报和秘密花园都在 Agent 浏览器的主页上，旁边是 Agent 的待办和登录过的网站。',
        },
      ],
      note: {
        en: 'Still being finished: what a garden can show, and how it is built, are changing.',
        zh: '这部分还在完善：花园能展示什么、怎么搭，都还在调整。',
      },
      visual: { scene: 'browser.garden', crop: [630, 140, 396, 480] },
      marks: [
        {
          t: 'garden-card',
          label: { en: 'Secret garden', zh: '秘密花园' },
          side: 'bottom',
        },
        {
          t: 'garden',
          label: { en: 'Only you can open it', zh: '只有你能打开' },
          text: { en: 'A small private site on your own computer.', zh: '一个放在你自己电脑上的私人小网站。' },
          side: 'top',
        },
        {
          t: 'garden-from',
          label: { en: 'From your sign-ins', zh: '来自你登录的网站' },
          side: 'bottom',
        },
        {
          t: 'todo',
          label: { en: 'Agent’s to-do', zh: 'Agent 待办' },
          text: { en: 'What it is doing now and what waits in the queue.', zh: '正在办的、排队等着的。' },
          side: 'right',
        },
      ],
    },
  ],
}
