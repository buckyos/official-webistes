import type { Chapter } from './types'

// Chapter 3: AI Workspace, office software upgraded for the AI era. One slide per kind of reader (never used online
// docs, used them but not Notion or Miro, Notion/Miro/Figma users, note takers), then what is new: wish blocks,
// building with the Agent, import, the Agent-human loop, a workflow with permissions by role (UI names from the
// Desktop's aiworkspace/permissions strings) and live sessions. The platform idea is the last slide, for those who
// want it. UI names follow the Desktop's AI Workspace strings.

export const workspace: Chapter = {
  id: 'workspace',
  title: { en: 'AI Workspace: office software for the AI era', zh: 'AI Workspace：办公软件在 AI 时代的升级' },
  short: { en: 'AI Workspace', zh: 'AI Workspace' },
  lead: {
    en: 'Documents, tables and boards in one place, kept on your own computer, with AI writing the formulas and building the pages for you.',
    zh: '文档、表格、白板放在一起，存在你自己的电脑上；公式和页面，交给 AI 来写、来搭。',
  },
  slides: [
    {
      id: 'ws-link',
      title: { en: 'From files to a link', zh: '从发文件，到发链接' },
      body: [
        {
          en: 'Never used Google Docs? Write in a workspace instead of a file. When others need it, send a link, not an attachment: everyone opens the same page and edits it together, live.',
          zh: '没用过在线文档？那就从这里开始：不再存一个文件发来发去，而是写在工作区里。别人要看，发一个链接，大家打开的是同一页，可以同时改。',
        },
        {
          en: 'On the Desktop it is called AI Workspace. Someone needs paper? Export a printable PDF.',
          zh: '它在桌面上叫「AI 工作区」。有人要纸质版，就导出一份可打印的 PDF。',
        },
      ],
      visual: { scene: 'workspace.link', crop: [590, 36, 440, 480] },
      marks: [
        {
          t: 'link',
          label: { en: 'Send the link', zh: '把链接发出去' },
          text: { en: 'A share entry: whoever opens it joins the workspace.', zh: '这是一个「分享入口」，打开它的人会加入这个工作区。' },
          side: 'left',
        },
        {
          t: 'options',
          label: { en: 'Limits you set', zh: '你来定规矩' },
          text: {
            en: 'How long the link works, how many people can join, and whether people can open it without signing in.',
            zh: '链接能用多久、最多几个人加入、要不要「匿名访问」（不登录也能打开）。',
          },
          side: 'left',
        },
        {
          t: 'cursor',
          label: { en: 'Editing together', zh: '一起实时编辑' },
          text: { en: 'You see who is here and where each person is typing.', zh: '谁在、谁正在哪一行打字，都看得见。' },
          side: 'bottom',
        },
        {
          t: 'pdf',
          label: { en: 'Need paper?', zh: '要纸质版' },
          text: { en: 'Export printable PDF… makes a file ready to print.', zh: '「导出可打印 PDF…」生成一份能直接打印的文件。' },
          side: 'bottom',
        },
      ],
    },
    {
      id: 'ws-canvas',
      title: { en: 'One canvas holds it all', zh: '一张画布，什么都能放' },
      body: [
        {
          en: 'Already use online docs, but never tried Notion or Miro? A free canvas lets you put text, a table, sticky notes, a mind map, a to-do list, a calendar, a chart and photos side by side.',
          zh: '用过在线文档，但没用过 Notion、Miro？在「自由画布」上，文字、表格、便签、思维导图、待办、日历、图表、照片可以摆在一起。',
        },
        {
          en: 'Prefer a page that reads top to bottom? Switch to a flow page.',
          zh: '想要一页从上往下读的文档，就切换成「流式页」。',
        },
      ],
      note: {
        en: 'Canvases are created on a computer. On a phone you can open, read and comment on them.',
        zh: '新建画布要在电脑上做；手机上可以打开、查看和评论。',
      },
      visual: { scene: 'workspace.canvas', crop: [24, 56, 430, 574] },
      marks: [
        {
          t: 'mode',
          label: { en: 'Two kinds of page', zh: '两种页面' },
          text: { en: 'Free canvas to lay things out, flow page to read top to bottom.', zh: '「自由画布」随意摆放，「流式页」从上往下读。' },
          side: 'bottom',
        },
        {
          t: 'tools',
          label: { en: 'Every block is here', zh: '积木都在这里' },
          text: { en: 'Text, table, sticky note, mind map, to-do, calendar, chart, image, pen.', zh: '文字、表格、便签、思维导图、待办、日历、图表、图片、画笔。' },
          side: 'right',
        },
        {
          t: 'table',
          label: { en: 'A real table', zh: '真正的表格' },
          text: { en: 'Sort and filter it, and other blocks can use its rows.', zh: '能排序、筛选，别的积木也能用它的数据。' },
          side: 'right',
        },
        { t: 'mind', label: { en: 'Mind map', zh: '思维导图' }, side: 'right' },
        { t: 'sticky', label: { en: 'Sticky notes', zh: '便签' }, side: 'bottom' },
      ],
    },
    {
      id: 'ws-switch',
      title: { en: 'Coming from Notion, Miro or Figma', zh: '用过 Notion、Miro、Figma 的你' },
      body: [
        {
          en: 'Those tools charge per person, every month, and each has its own storage cap. AI Workspace runs on one computer you own: no seats to buy, and as much room as its disk.',
          zh: '那些工具按人头、按月收费，每个都有自己的空间上限。AI Workspace 跑在你自己的一台电脑上：不用买席位，空间就是你的硬盘。',
        },
        {
          en: 'Documents, boards, tables and drawings live in the same workspace, so you stop copying things between apps.',
          zh: '文档、白板、表格、图形都在同一个工作区里，不用在几个软件之间来回复制。',
        },
        {
          en: 'And it is open to extension. When a feature is missing, you do not have to wait for the platform to add it: ask a wish block or your Agent to build the control you need, or install one someone else made and shared in Plaza.',
          zh: '它还允许扩展。缺一个功能，不用等平台来加：让许愿格或 Agent 把你要的控件做出来，或者装一个别人做好、分享在广场上的控件。',
        },
      ],
      visual: { scene: 'workspace.switch', crop: [530, 30, 480, 600] },
      marks: [
        {
          t: 'seats',
          label: { en: 'Before: per seat', zh: '以前：按人头付费' },
          text: { en: 'A subscription for each tool, times each person.', zh: '每个工具一份订阅，再乘以人数。' },
          side: 'bottom',
        },
        {
          t: 'allinone',
          label: { en: 'All in one place', zh: '都在一处' },
          side: 'left',
        },
        {
          t: 'disk',
          label: { en: 'Room = your disk', zh: '空间看你的硬盘' },
          text: { en: 'Need more? Add a bigger disk.', zh: '不够了就换一块更大的硬盘。' },
          side: 'left',
        },
        {
          t: 'noseat',
          label: { en: 'No seats to buy', zh: '不用买席位' },
          text: { en: 'What it costs is running this one computer.', zh: '成本就是这台电脑的运行费用。' },
          side: 'left',
        },
        {
          t: 'extend',
          label: { en: 'Extend it yourself', zh: '自己扩展' },
          text: {
            en: 'Controls are small HTML apps. Build one with a wish block or your Agent, or install one from Plaza.',
            zh: '控件就是小小的 HTML 应用。用许愿格或 Agent 做一个，或者从广场装一个。',
          },
          side: 'bottom',
        },
      ],
    },
    {
      id: 'ws-notes',
      title: { en: 'Notes you just write down', zh: '记笔记，只管记' },
      body: [
        {
          en: 'Used OneNote or Evernote? We have not forgotten people who think with a pen. Write by hand on a tablet: the pen feels pressure, and turning the pen around erases, like a pencil.',
          zh: '用过 OneNote、印象笔记？我们没有忘记习惯用笔思考的人。在平板上直接手写：笔有压感，把笔倒过来就是橡皮擦，和铅笔一样。',
        },
        {
          en: 'Just keep writing; nothing pops up to pull you out. Afterwards ask your Agent to tidy the page into points you can search and share.',
          zh: '你只管记，中间没有什么会跳出来打断你。记完让 Agent 把这一页整理成要点，之后能搜、能分享。',
        },
        {
          en: 'Handwriting is something we will keep improving, toward a quiet space where you can think in flow without interruptions.',
          zh: '手写体验我们会持续打磨，目标是一个不被打扰、能沉浸在心流里思考的空间。',
        },
      ],
      visual: { scene: 'workspace.notes', crop: [60, 34, 560, 560] },
      marks: [
        {
          t: 'ink',
          label: { en: 'Handwriting', zh: '手写' },
          text: { en: 'Lines get thicker the harder you press.', zh: '下笔越重，线条越粗。' },
          side: 'right',
        },
        {
          t: 'pen',
          label: { en: 'Pen and eraser', zh: '笔和橡皮' },
          text: { en: 'The pen’s other end erases too.', zh: '笔尾也能直接擦。' },
          side: 'bottom',
        },
        {
          t: 'tidy',
          label: { en: 'Tidied by the Agent', zh: 'Agent 帮你整理' },
          side: 'left',
        },
        {
          t: 'offline',
          label: { en: 'Works offline', zh: '离线也能记' },
          text: {
            en: 'Make available offline: write without a connection, it syncs when you are back.',
            zh: '「准备离线」之后，没网也能写，联网后再同步上去。',
          },
          side: 'bottom',
        },
      ],
    },
    {
      id: 'ws-wish',
      title: { en: 'Wish blocks: say it, the AI writes the code', zh: '许愿格：说出来，AI 写代码' },
      body: [
        {
          en: 'Instead of working out an Excel formula, write what you want in a wish block. The AI turns it into a spec and macro code, runs it, and writes the result onto the canvas.',
          zh: '不用再琢磨 Excel 公式。在「许愿格」里写下你想要什么，AI 会把它整理成需求、写成宏代码，运行后把结果写回画布。',
        },
      ],
      say: [
        {
          en: 'Total each customer’s orders by month and flag anything over 1,000.',
          zh: '按月汇总每个客户的消费，超过 1000 的标出来。',
        },
      ],
      note: {
        en: 'Results do not update by themselves yet: after the data changes, run the wish again.',
        zh: '结果暂时不会自动重算：数据改了以后，再点一次「运行」。',
      },
      visual: { scene: 'workspace.wish', crop: [350, 120, 380, 500] },
      marks: [
        {
          t: 'wish',
          label: { en: 'Your wish', zh: '写下愿望' },
          text: { en: 'One sentence is enough. No formulas needed.', zh: '一句话就够，不用懂公式。' },
          side: 'bottom',
        },
        {
          t: 'tabs',
          label: { en: 'Four tabs', zh: '四个标签页' },
          text: { en: 'Wish, Spec, Code and Result: you can read every step.', zh: '愿望、需求、宏代码、结果，每一步都能看。' },
          side: 'top',
        },
        {
          t: 'code',
          label: { en: 'Code the AI wrote', zh: 'AI 写的宏代码' },
          side: 'right',
        },
        {
          t: 'result',
          label: { en: 'Result on the canvas', zh: '结果写回画布' },
          side: 'bottom',
        },
        {
          t: 'run',
          label: { en: 'Run it again', zh: '再运行一次' },
          side: 'bottom',
        },
      ],
    },
    {
      id: 'ws-agent',
      title: { en: 'Let your Agent build the canvas', zh: '让 Agent 帮你搭画布' },
      body: [
        {
          en: 'Open Talk to your Agent inside a workspace and describe the page you need. The Agent puts the blocks on the canvas for you, then keeps adjusting as you talk.',
          zh: '在工作区里打开「与 Agent 对话」，说说你要一个什么样的页面。Agent 直接把积木搭在画布上，你接着说，它接着改。',
        },
      ],
      say: [
        {
          en: 'Build me a renovation board: one card per room, with budget and how long each job takes.',
          zh: '帮我搭一个装修进度看板：按房间分，带预算和工期。',
        },
      ],
      visual: { scene: 'workspace.agent', crop: [700, 60, 320, 570] },
      marks: [
        { t: 'talk', label: { en: 'Talk to your Agent', zh: '与 Agent 对话' }, side: 'bottom' },
        { t: 'ask', label: { en: 'Describe the page', zh: '说你要什么' }, side: 'left' },
        {
          t: 'built',
          label: { en: 'Built on the canvas', zh: '直接搭在画布上' },
          text: { en: 'Everything the Agent makes is ordinary blocks you can edit.', zh: 'Agent 搭出来的都是普通积木，你可以随手改。' },
          side: 'top',
        },
        { t: 'reply', label: { en: 'Keep talking', zh: '接着聊，接着改' }, side: 'left' },
      ],
    },
    {
      id: 'ws-import',
      title: { en: 'Bring in what you already have', zh: '把旧文件都搬进来' },
      body: [
        {
          en: 'Keep drafting in the tools you know if you like, then import here to work together and publish.',
          zh: '初稿照样可以用熟悉的软件写，写完导入进来，在这里协作和发布。',
        },
        {
          en: 'Word and PowerPoint files become content you can edit, spreadsheets become tables, and outlines become mind maps.',
          zh: 'Word、PowerPoint 变成能直接编辑的内容，电子表格变成表格，大纲变成思维导图。',
        },
      ],
      note: {
        en: 'Word and PowerPoint need to be .docx and .pptx to become editable. Numbers and ODS spreadsheets are not supported yet.',
        zh: 'Word 和 PowerPoint 要是 .docx、.pptx 格式才能变成可编辑内容；Numbers 和 ODS 表格暂不支持。',
      },
      visual: { scene: 'workspace.import', crop: [124, 66, 560, 540] },
      marks: [
        {
          t: 'drop',
          label: { en: 'Drop or paste', zh: '拖进来或粘贴' },
          text: { en: 'You can also paste a table straight in.', zh: '表格也可以直接粘贴进来。' },
          side: 'right',
        },
        {
          t: 'office',
          label: { en: 'Word and PowerPoint', zh: 'Word 和 PowerPoint' },
          text: { en: '.docx and .pptx become editable pages.', zh: '.docx、.pptx 变成可以编辑的页面。' },
          side: 'right',
        },
        {
          t: 'tables',
          label: { en: 'Tables', zh: '表格' },
          text: { en: 'From xlsx, CSV, SQLite, or pasted.', zh: '来自 xlsx、CSV、SQLite，或者直接粘贴。' },
          side: 'right',
        },
        {
          t: 'outline',
          label: { en: 'Outlines → mind maps', zh: '大纲变导图' },
          text: { en: 'Markdown and OPML outlines.', zh: 'Markdown 和 OPML 大纲。' },
          side: 'right',
        },
        {
          t: 'other',
          label: { en: 'PDF and draw.io', zh: 'PDF 和 draw.io' },
          side: 'right',
        },
      ],
    },
    {
      id: 'ws-loop',
      title: { en: 'What your Agent makes, people keep using', zh: 'Agent 做的东西，人能一直用下去' },
      body: [
        {
          en: 'When your Personal Agent plans a trip or puts out a paper, the result lands in a workspace, not in a chat that scrolls away. You and your family edit it; the Agent picks up from your edits.',
          zh: '你的 Personal Agent 排的行程、出的画报，会落在工作区里，而不是一段很快被刷走的聊天记录。你和家人在上面改，Agent 再接着你们的改动往下做。',
        },
        {
          en: 'Every change, by a person or the Agent, is in the activity list.',
          zh: '谁改了什么，人也好，Agent 也好，「动态」里都记着。',
        },
      ],
      visual: { scene: 'workspace.loop', crop: [302, 120, 428, 410] },
      marks: [
        {
          t: 'plan',
          label: { en: 'Made by the Agent', zh: 'Agent 做出来的' },
          text: { en: 'The Kyoto plan from Chapter 2, as a canvas.', zh: '第 2 章里那份京都行程，变成了一张画布。' },
          side: 'top',
        },
        {
          t: 'edit',
          label: { en: 'You change it', zh: '你来改' },
          side: 'bottom',
        },
        {
          t: 'agentnote',
          label: { en: 'The Agent follows up', zh: 'Agent 接着做' },
          text: { en: 'It updates transport and budget to match your change.', zh: '它按你的改动，更新交通和预算。' },
          side: 'bottom',
        },
        {
          t: 'activity',
          label: { en: 'Who changed what', zh: '谁改了什么' },
          side: 'top',
        },
      ],
    },
    {
      id: 'ws-roles',
      title: { en: 'A workflow, with permissions by role', zh: '一个工作流：按角色分组设权限' },
      body: [
        {
          en: 'A workflow is people taking turns on the same data. Take expense claims: employees submit, a manager approves, finance pays. In AI Workspace that is one table on one canvas, and permissions decide who can do which step.',
          zh: '工作流，就是几拨人轮流处理同一份数据。拿报销来说：员工提交，主管审批，财务付款。在 AI 工作区里，这就是一张画布上的一张表，由权限决定谁能做哪一步。',
        },
        {
          en: 'Make a group for each role and add people, or Agents, to it. Then give each group its rules: employees may add claims, managers may approve, finance may pay and export. The fixed group Creator lets everyone change only what they made themselves.',
          zh: '每个角色建一个组，把人（或者 Agent）加进去，再给每个组定规则：员工能新增报销单，主管能审批，财务能付款和导出。固定组「创建者」可以让每个人只能改自己提交的那份。',
        },
      ],
      note: {
        en: 'Rules can cover the whole workspace or a single canvas, table or folder. Check permissions shows what someone may do, and which rule decided it.',
        zh: '规则可以针对整个工作区，也可以只针对一张画布、一张表或一个文件夹。「检查权限」能看到某个人能做什么、是哪条规则决定的。',
      },
      visual: { scene: 'workspace.roles', crop: [600, 70, 416, 560] },
      marks: [
        {
          t: 'flow',
          label: { en: 'Three steps, three roles', zh: '三步，三个角色' },
          side: 'bottom',
        },
        {
          t: 'groups',
          label: { en: 'One group per role', zh: '每个角色一个组' },
          text: { en: 'Groups of this workspace, with their members.', zh: '「本工作区的组」，各有自己的成员。' },
          side: 'left',
        },
        {
          t: 'rules',
          label: { en: 'What each group may do', zh: '每个组能做什么' },
          text: {
            en: 'Read, edit, comment, delete, export and more: allow, refuse or leave unset.',
            zh: '读取、修改、评论、删除、导出等，每项可以允许、拒绝或不设置。',
          },
          side: 'left',
        },
        {
          t: 'creator',
          label: { en: 'Only your own', zh: '只改自己的' },
          text: { en: 'Creator: for each item, the person who made it.', zh: '「创建者」：每一项的创建人。' },
          side: 'left',
        },
        {
          t: 'check',
          label: { en: 'Check permissions', zh: '检查权限' },
          side: 'bottom',
        },
      ],
    },
    {
      id: 'ws-live',
      title: { en: 'Run your own radio or TV show', zh: '办一个自己的网络电台、电视台' },
      body: [
        {
          en: 'Start a public session from a workspace. Send the audience link to listeners and the speaker link to your guests; the canvas is your stage, and voice goes out live.',
          zh: '在工作区里开一场「公开课」：把观众链接发给听众，把发言嘉宾链接发给嘉宾。画布就是舞台，声音实时播出去。',
        },
        {
          en: 'It is recorded as it goes, so people who missed it can play it back.',
          zh: '边播边录，错过的人之后可以看回放。',
        },
      ],
      note: {
        en: 'Speakers use a computer. On a phone you join as a listener.',
        zh: '发言请用电脑；手机上是以听众身份加入。',
      },
      visual: { scene: 'workspace.live', crop: [750, 0, 290, 650] },
      marks: [
        {
          t: 'live',
          label: { en: 'Live and recording', zh: '直播并录制' },
          side: 'bottom',
        },
        {
          t: 'speakers',
          label: { en: 'Host and guests', zh: '主持和嘉宾' },
          text: { en: 'Guests join by the speaker link and talk with you.', zh: '嘉宾用发言链接加入，和你一起说。' },
          side: 'bottom',
        },
        {
          t: 'links',
          label: { en: 'Two links', zh: '两种链接' },
          text: { en: 'An audience link to listen, a speaker link to talk.', zh: '观众链接用来听，发言嘉宾链接用来说。' },
          side: 'bottom',
        },
        {
          t: 'listener',
          label: { en: 'Listen on a phone', zh: '手机上收听' },
          side: 'left',
        },
      ],
    },
    {
      id: 'ws-platform',
      title: { en: 'For the curious: why it is a platform', zh: '想多了解一点：它其实是个应用平台' },
      body: [
        {
          en: 'Under the office tools, AI Workspace is a way to build small apps, in three layers. You never have to think about them; they are why the Agent can build so much for you.',
          zh: '办公软件的外表下，AI Workspace 是一个搭小应用的平台，一共三层。平时你完全不用管它们；Agent 能替你搭出这么多东西，靠的就是这三层。',
        },
      ],
      visual: { scene: 'workspace.platform', crop: [36, 20, 500, 610] },
      marks: [
        {
          t: 'blocks',
          label: { en: 'Blocks: what you see', zh: '积木块：看得见的' },
          text: { en: 'HTML controls you combine; the canvas is a visual tool for building.', zh: 'HTML 控件拼起来；画布就是一个可视化的开发工具。' },
          side: 'right',
        },
        {
          t: 'macros',
          label: { en: 'Macros: the glue', zh: '宏：中间的胶水' },
          text: { en: 'Code the AI writes to keep data in sync and in shape.', zh: 'AI 写的代码，负责数据同步和转换。' },
          side: 'right',
        },
        {
          t: 'data',
          label: { en: 'Data: named data', zh: '数据：有名字的数据' },
          text: { en: 'Moves between devices over the cyfs protocol.', zh: '用 cyfs 协议在设备之间传递。' },
          side: 'right',
        },
      ],
    },
  ],
}
