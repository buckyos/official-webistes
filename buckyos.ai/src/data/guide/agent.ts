import type { Chapter } from './types'

// Chapter 2: the Personal Agent. It runs on the computer at home and you talk to it from your phone in MessageHub.
// The scenarios are the owner's list of "Personal Agent 场景" (weather with memory, a conditional reminder, big files,
// print/scan, a small website, ComputerUse, a trip plan), plus the owner's 12-09 additions: how MessageHub stores
// messages, adding a friend by DID, and asking for the file you were just using. Capabilities follow what the
// product has today: printing has no dedicated feature yet, and the trip plan leans on MessageHub's quick phrases,
// which are not built yet, so those two slides are marked as still being finished.

export const agent: Chapter = {
  id: 'agent',
  title: { en: 'Personal Agent: hand things to your own Agent', zh: 'Personal Agent：把事情交给你自己的 Agent' },
  short: { en: 'Personal Agent', zh: 'Personal Agent' },
  lead: {
    en: 'Your Agent runs on your own computer at home. You talk to it from your phone, in MessageHub, like texting a friend.',
    zh: '你的 Agent 运行在家里那台电脑上。你在手机上用 MessageHub 跟它说话，就像给朋友发消息。',
  },
  slides: [
    {
      id: 'agent-create',
      title: { en: 'Create your Agent', zh: '创建你的 Agent' },
      body: [
        {
          en: 'On the desktop, open My Agent and follow the setup: a picture, a name, one line about what it is for, what it may read and change, and where you will talk to it.',
          zh: '在桌面上点「My Agent」，跟着向导走：选个头像、取个名字、写一句它是干什么的，再定好它能看、能改哪些东西，以及在哪里跟它聊天。',
        },
        {
          en: 'It can think from the first minute: after activation, AI Center already has a model ready, using the AI credits that come with your account.',
          zh: '它一开始就能干活：激活之后，「AI 中心」里已经有可用的模型，用的是账号附带的 AI 额度。',
        },
      ],
      visual: { scene: 'agent.create', crop: [470, 70, 530, 540] },
      marks: [
        { t: 'myagent', label: { en: 'Open My Agent', zh: '点 My Agent' }, side: 'right' },
        {
          t: 'name',
          label: { en: 'Picture and name', zh: '头像和名字' },
          text: { en: 'Call it anything. In this guide it is Jarvis.', zh: '叫什么都行，本教程里叫 Jarvis。' },
          side: 'left',
        },
        {
          t: 'perms',
          label: { en: 'What it may touch', zh: '能看、能改什么' },
          text: {
            en: 'Reading your files and changing them are two separate switches.',
            zh: '「读取」和「修改」你的文件是分开的两个开关。',
          },
          side: 'left',
        },
        {
          t: 'channel',
          label: { en: 'Where you talk', zh: '在哪里聊' },
          text: {
            en: 'MessageHub by default. You can also connect a Telegram bot of your own.',
            zh: '默认是 MessageHub，也可以接上你自己的 Telegram 机器人。',
          },
          side: 'left',
        },
        {
          t: 'model',
          label: { en: 'Model ready', zh: '模型已就绪' },
          text: { en: 'SN Router in AI Center was set up when you activated.', zh: '「AI 中心」里的 SN Router 是激活时自动配好的。' },
          side: 'right',
        },
      ],
    },
    {
      id: 'messagehub',
      title: { en: 'MessageHub: where you talk to it', zh: 'MessageHub：和 Agent 说话的地方' },
      body: [
        {
          en: 'MessageHub is a messenger that runs on your own computer. Your Agent sits in the same list as your friends and groups, and friends whose BuckyOS runs on their own computers can chat with you just the same.',
          zh: 'MessageHub 是运行在你自己电脑上的聊天软件。Agent 和朋友、群聊在同一个列表里；朋友用的是他们自己电脑上的 BuckyOS，也一样能加好友、拉群。',
        },
        {
          en: 'Your Agent is not a bot on someone else’s platform, so there is no account for anyone to ban.',
          zh: 'Agent 不是挂在别人平台上的机器人，没有谁能封掉它的账号。',
        },
      ],
      visual: { scene: 'agent.messagehub', crop: [240, 10, 300, 620] },
      marks: [
        {
          t: 'agentchat',
          label: { en: 'Your Agent', zh: '你的 Agent' },
          text: { en: 'Pinned at the top. Tap it to chat.', zh: '置顶在最上面，点开就聊。' },
          side: 'left',
        },
        {
          t: 'friend',
          label: { en: 'Friends on other Zones', zh: '其他 Zone 的朋友' },
          text: { en: 'Add them by name or by their address.', zh: '按名字或者地址加好友。' },
          side: 'left',
        },
        {
          t: 'host',
          label: { en: 'On your computer', zh: '在你自己的电脑上' },
          text: {
            en: 'Your chats are kept on your computer, not on a messaging company’s servers.',
            zh: '聊天记录存在你的电脑上，不在哪家公司的服务器上。',
          },
          side: 'left',
        },
        {
          t: 'voice',
          label: { en: 'Hold to talk', zh: '按住说话' },
          text: {
            en: 'Send your Agent a voice message. When your Zone has speech recognition, it turns it into text first.',
            zh: '给 Agent 发语音。Zone 开了语音识别时，Agent 会先把语音转成文字。',
          },
          side: 'right',
        },
      ],
    },
    {
      id: 'mh-how',
      title: { en: 'How MessageHub works: the way email was meant to be', zh: 'MessageHub 的原理：回到 email 的方式' },
      body: [
        {
          en: 'Email, one of the internet’s first open protocols, was built so that anyone can run a mail server and a message travels from the sender’s server straight to the recipient’s. MessageHub goes back to that idea: everyone’s server is their own computer, and the same protocol carries messages for people and for Agents.',
          zh: 'email 是互联网最早的开放协议之一：谁都可以架自己的邮件服务器，一封信从发件人的服务器直接送到收件人的服务器。MessageHub 回到了这个做法：每个人的服务器就是自己的电脑，人和 Agent 用同一套协议收发消息。',
        },
        {
          en: 'A one-to-one message is kept twice: in Sent on your computer and in the Inbox on your friend’s. A group lives on the computer of the person who created it, and each member’s computer keeps the messages it has fetched.',
          zh: '一对一的消息存两份：一份在你电脑的「已发送」，一份在朋友电脑的「收件箱」。群聊存在建群人的电脑上，每个成员的电脑保存自己取到的消息。',
        },
      ],
      note: {
        en: 'Messages are not end-to-end encrypted yet: each copy can be read on the computer that keeps it, yours or your friend’s.',
        zh: '消息目前不是端到端加密的：每一份记录，在保存它的那台电脑（你的或朋友的）上都能读到。',
      },
      visual: { scene: 'agent.mhhow', crop: [20, 10, 510, 600] },
      marks: [
        {
          t: 'sent',
          label: { en: 'Your copy', zh: '你这边一份' },
          text: { en: 'In Sent, on your own computer.', zh: '在你自己电脑的「已发送」里。' },
          side: 'right',
        },
        {
          t: 'deliver',
          label: { en: 'Delivered directly', zh: '直接送达' },
          text: {
            en: 'From your Zone to your friend’s, with no messaging company in between. If their computer is off, yours retries until it gets through.',
            zh: '从你的 Zone 送到朋友的 Zone，中间没有哪家聊天公司。对方电脑关着时，你这边会一直重试，直到送到。',
          },
          side: 'left',
        },
        {
          t: 'inbox',
          label: { en: 'Their copy', zh: '对方那边一份' },
          text: { en: 'In the Inbox, on your friend’s computer.', zh: '在朋友电脑的「收件箱」里。' },
          side: 'right',
        },
        {
          t: 'host',
          label: { en: 'A group has a host', zh: '群有一个主机' },
          text: { en: 'The computer of the person who created it.', zh: '就是建群那个人的电脑。' },
          side: 'left',
        },
        {
          t: 'members',
          label: { en: 'Members keep copies', zh: '成员各存一份' },
          text: {
            en: 'Each member’s computer keeps what it fetched. New members see the last 32 messages from before they joined.',
            zh: '每个成员的电脑保存自己取到的消息。新成员能看到入群前的最近 32 条。',
          },
          side: 'left',
        },
      ],
    },
    {
      id: 'add-friend',
      title: { en: 'Add a friend by DID: a name no company owns', zh: '用 DID 加好友：不属于任何公司的名字' },
      body: [
        {
          en: 'To add a friend, type their name or DID, such as did:bns:maya. A did:bns name is kept in a public smart contract, and it is found the way websites are found: through ordinary DNS, at maya.web3.buckyos.ai.',
          zh: '加好友时，输入对方的名字或 DID，比如 did:bns:maya。did:bns 名字保存在公开的智能合约里，查找它的方式和查找网站一样：通过普通的 DNS，找到 maya.web3.buckyos.ai。',
        },
        {
          en: 'The contract lets only the holder of the name’s private key change it, not a company. Maya’s documents are signed with her key and your computer checks the signature, so the Maya you add is really Maya, and no platform can take her name away or put someone else behind it.',
          zh: '合约只认这个名字的私钥持有者，不认哪家公司。Maya 的文档用她的私钥签名，你的电脑会核对签名，所以你加的 Maya 就是 Maya 本人；也没有哪个平台能收走她的名字，或者换一个人顶替她。',
        },
      ],
      fine: {
        text: {
          en: 'While BuckyOS is in testing, names are kept in a test contract.',
          zh: '测试阶段，名字暂时保存在测试合约里。',
        },
        link: { label: { en: 'The contract is open source', zh: '合约代码已开源' }, url: 'https://github.com/buckyos/cyfs-gateway/tree/main/src/apps/bns' },
      },
      visual: { scene: 'agent.friend', crop: [0, 0, 300, 650] },
      marks: [
        {
          t: 'did',
          label: { en: 'Name or DID', zh: '名字或 DID' },
          text: { en: 'maya and did:bns:maya mean the same person. A domain or a share link works too.', zh: 'maya 和 did:bns:maya 指的是同一个人。也可以填域名或分享链接。' },
          side: 'right',
        },
        {
          t: 'contract',
          label: { en: 'In a smart contract', zh: '存在智能合约里' },
          text: {
            en: 'The contract records who holds the name. Only that key can change it.',
            zh: '合约记录这个名字归谁，只有那把私钥能修改。',
          },
          side: 'bottom',
        },
        {
          t: 'dns',
          label: { en: 'Found through DNS', zh: '通过 DNS 找到' },
          text: { en: 'The same DNS every browser uses points to Maya’s computer.', zh: '浏览器用的那套 DNS，把你指向 Maya 的电脑。' },
          side: 'bottom',
        },
        {
          t: 'verified',
          label: { en: 'Checked', zh: '已核对' },
          text: { en: 'Signed with Maya’s key, so it is really her.', zh: '用 Maya 的私钥签过名，确实是她本人。' },
          side: 'right',
        },
      ],
    },
    {
      id: 'recent-file',
      title: { en: 'Get the file you were just working on', zh: '把刚才在电脑上用的文件发给你' },
      body: [
        {
          en: 'You left your desk and need the file you had open a moment ago. You saw in the first chapter that you can find it yourself in Files. Or just ask: your Agent runs on that computer, looks for what you changed most recently in the folders it may read, and sends you the file in the chat.',
          zh: '人已经离开电脑，却要用刚才那份文件。第一章讲过，你可以自己在「文件」里翻；更省事的是直接问 Agent：它就运行在那台电脑上，会在它能读的文件夹里找最近改过的文件，然后在聊天里发给你。',
        },
        {
          en: 'Tap it to open it on your phone, or forward it to a friend.',
          zh: '点开就能在手机上看，也可以直接转给朋友。',
        },
      ],
      say: [
        {
          en: 'Send me the slides I was working on at my computer this afternoon.',
          zh: '把我下午在电脑上改的那份 PPT 发给我。',
        },
      ],
      note: {
        en: 'It only looks where your Agent is allowed to read. If it picks the wrong file, tell it the name or the folder.',
        zh: '它只在 Agent 有权读取的地方找。找错了，就告诉它文件名或者文件夹。',
      },
      visual: { scene: 'agent.recent', crop: [650, 0, 310, 650] },
      marks: [
        { t: 'ask', label: { en: 'Say what you remember', zh: '说你记得的' }, side: 'left' },
        {
          t: 'found',
          label: { en: 'Latest', zh: '最新那份' },
          text: { en: 'It goes by when files were last saved on the computer.', zh: '它按文件在电脑上最后保存的时间找。' },
          side: 'right',
        },
        { t: 'file', label: { en: 'Sent to you', zh: '直接发给你' }, side: 'left' },
      ],
    },
    {
      id: 'weather',
      title: { en: 'Ask about the weather, once', zh: '问个天气，它就记住你住哪' },
      body: [
        {
          en: 'Mention where you live while you ask. The Agent answers, and writes down “lives in Cupertino” as a memory.',
          zh: '问天气的时候顺口说一句你住哪。Agent 回答完，会把「住在 Cupertino」记成一条记忆。',
        },
        {
          en: 'The next day you just ask whether you need an umbrella, and it answers for Cupertino.',
          zh: '第二天只问「明天要带伞吗？」，它就按 Cupertino 回答。',
        },
      ],
      say: [
        { en: 'I live in Cupertino. What’s the weather in SF today?', zh: '我住在 Cupertino，SF 今天天气怎么样？' },
        { en: 'Do I need an umbrella tomorrow?', zh: '明天要带伞吗？' },
      ],
      visual: { scene: 'agent.weather', crop: [240, 0, 310, 650] },
      marks: [
        { t: 'memory', label: { en: 'Saved as a memory', zh: '记下了一条记忆' }, side: 'right' },
        { t: 'recall', label: { en: 'Used the next day', zh: '第二天直接用上' }, side: 'right' },
        {
          t: 'memset',
          label: { en: 'You decide', zh: '由你决定' },
          text: {
            en: 'In MessageHub, Memory can be normal, no writing, or no reading or writing.',
            zh: '在 MessageHub 里，「记忆」可以设为正常、不写入，或者不读也不写。',
          },
          side: 'bottom',
        },
      ],
    },
    {
      id: 'reminder',
      title: { en: 'A reminder that depends on something', zh: '设一个带条件的提醒' },
      body: [
        {
          en: 'You do not need to know when the game starts. Tell the Agent what to watch for; it looks up the schedule and sets the reminder.',
          zh: '你不用先去查比赛几点开始。把条件告诉 Agent，它会去查赛程，然后把提醒设好。',
        },
        {
          en: 'When the time comes, the reminder arrives on your phone like any other message.',
          zh: '时间一到，提醒像普通消息一样推送到你的手机上。',
        },
      ],
      say: [
        {
          en: 'Remind me 30 minutes before the next Warriors game starts.',
          zh: '金州勇士下一场比赛直播开始前 30 分钟提醒我。',
        },
      ],
      note: {
        en: 'Push notifications on a phone come through the BuckyOS app.',
        zh: '手机上的推送通知需要装 BuckyOS App。',
      },
      visual: { scene: 'agent.reminder', crop: [180, 0, 310, 650] },
      marks: [
        { t: 'ask', label: { en: 'Say the condition', zh: '说出条件' }, side: 'left' },
        {
          t: 'card',
          label: { en: 'It looked it up', zh: '它查好了时间' },
          text: {
            en: 'Check the time it found. If it is wrong, just reply and say so.',
            zh: '看一眼它查到的时间，不对就直接回复纠正。',
          },
          side: 'left',
        },
        { t: 'notice', label: { en: 'On time, on your phone', zh: '准时推送到手机' }, side: 'bottom' },
      ],
    },
    {
      id: 'analyze',
      title: { en: 'Have it read a huge file', zh: '让它读完一份超长的文件' },
      body: [
        {
          en: 'Pick something from your computer: a 400-page report, a two-hour recording, or a whole folder. Then ask what you want to know.',
          zh: '从你的电脑里挑一份资料：400 页的报告、两个小时的录像，或者整个文件夹，然后直接问你想知道的。',
        },
        {
          en: 'Ask it to say which page or minute each point comes from, so you can check.',
          zh: '让它标出每一条出自第几页、第几分钟，方便你核对。',
        },
      ],
      say: [
        {
          en: 'What risks does management mention? List them by importance, with page numbers.',
          zh: '管理层提到了哪些风险？按重要程度列出来，标上页码。',
        },
      ],
      note: {
        en: 'The first read of a very long PDF or video can take several minutes.',
        zh: '很长的 PDF 或视频，第一次读可能要几分钟。',
      },
      visual: { scene: 'agent.analyze', crop: [630, 0, 310, 650] },
      marks: [
        {
          t: 'pick',
          label: { en: 'From your computer', zh: '从你的电脑里选' },
          text: {
            en: 'The picker shows the same files you see in Files.',
            zh: '选择器里就是「文件」里的那些文件。',
          },
          side: 'bottom',
        },
        { t: 'folder', label: { en: 'Or a whole folder', zh: '整个文件夹也行' }, side: 'top' },
        { t: 'cite', label: { en: 'Points with page numbers', zh: '每条都带页码' }, side: 'bottom' },
      ],
    },
    {
      id: 'lan-devices',
      title: { en: 'Print and scan with what you have at home', zh: '打印、扫描：用上家里的设备' },
      preview: true,
      body: [
        {
          en: 'Your Agent runs on a computer in your home, on the same network as your printer and scanner. Ask it in a message, even when you are out.',
          zh: '你的 Agent 运行在家里的电脑上，和打印机、扫描仪在同一个网络里。人在外面，也可以发条消息让它去办。',
        },
        {
          en: 'Scans go straight into your files, ready to send on.',
          zh: '扫描好的文件直接存进「文件」，随时可以发给别人。',
        },
      ],
      say: [
        { en: 'Print pages 38 to 40 of that report.', zh: '把刚才那份报告的第 38 到 40 页打印一份。' },
        {
          en: 'Scan what is in the scanner and save it as a PDF in Documents.',
          zh: '把扫描仪里的那张纸扫成 PDF，存到「文档」。',
        },
      ],
      note: {
        en: 'Whether it works depends on your printer and scanner. Not every model does yet.',
        zh: '能不能用取决于打印机和扫描仪的型号，现在还不是每一款都行。',
      },
      visual: { scene: 'agent.lan', crop: [220, 0, 310, 650] },
      marks: [
        {
          t: 'lan',
          label: { en: 'Same home network', zh: '同一个家庭网络' },
          text: {
            en: 'Your printer and scanner are within reach of the computer the Agent runs on.',
            zh: '打印机、扫描仪和 Agent 所在的电脑连在同一个网络里。',
          },
          side: 'bottom',
        },
        { t: 'print', label: { en: 'Sent to the printer', zh: '发到打印机' }, side: 'right' },
        { t: 'scan', label: { en: 'Scan saved in Files', zh: '扫描件存进文件' }, side: 'right' },
      ],
    },
    {
      id: 'website',
      title: { en: 'Put a small website online', zh: '上线一个简单的网站' },
      body: [
        {
          en: 'Describe what you want. Jarvis writes it, installs it on your computer and sends you the link. There is no server to rent and nothing to set up.',
          zh: '说清楚你想要什么。Jarvis 写好代码、装到你的电脑上，再把链接发给你。不用买服务器，也不用配置什么。',
        },
        {
          en: 'The site gets its own address under yours. Open it on your phone, or send it to friends.',
          zh: '网站有自己的网址，挂在你的地址下面。手机上直接打开，也可以发给朋友。',
        },
      ],
      say: [{ en: 'Make a falling-blocks game and put it online.', zh: '做一个俄罗斯方块小游戏，做好后发布出来。' }],
      note: {
        en: 'The site is served by your computer, so it opens while that computer is on.',
        zh: '网站由你的电脑提供，电脑开着，网站才能打开。',
      },
      visual: { scene: 'agent.website', crop: [530, 10, 300, 620] },
      marks: [
        { t: 'link', label: { en: 'The link it sends', zh: 'Agent 发来的链接' }, side: 'left' },
        {
          t: 'addr',
          label: { en: 'Your address', zh: '挂在你的网址下' },
          text: {
            en: 'blocks.alice.web3.buckyos.ai sits under your own address and is served from your computer.',
            zh: 'blocks.alice.web3.buckyos.ai，由你自己的电脑提供。',
          },
          side: 'right',
        },
        { t: 'game', label: { en: 'Ready to play', zh: '直接能玩' }, side: 'right' },
      ],
    },
    {
      id: 'computer-use',
      title: { en: 'Let it use the computer for you', zh: '让 Agent 直接操作电脑' },
      body: [
        {
          en: 'Some sites and programs only work by clicking through them. With ComputerUse the Agent works on your computer’s screen: it looks, clicks and types, one step at a time.',
          zh: '有些网站和软件只能一下一下点。打开 ComputerUse 后，Agent 可以直接用这台电脑的屏幕：自己看、自己点、自己填。',
        },
        {
          en: 'Turn it on in Settings → Agent Runtimes → ComputerUse. With Screenshots only, it can look but not touch.',
          zh: '在「设置 → Agent 运行环境 → ComputerUse」里打开。选「只截图」时，它只能看、不能动。',
        },
      ],
      say: [
        {
          en: 'Find a Japanese restaurant with a table for 4 at 7 pm on Saturday, and book it.',
          zh: '帮我找一家周六晚上 7 点能坐 4 个人的日料店，订好座位。',
        },
      ],
      note: {
        en: 'Recommended on Windows. macOS 27.3 and later is not supported.',
        zh: '推荐在 Windows 上使用；macOS 27.3 及以后的版本暂不适用。',
      },
      visual: { scene: 'agent.computer', crop: [50, 0, 720, 610] },
      marks: [
        { t: 'status', label: { en: 'See what it is doing', zh: '看得见它在做什么' }, side: 'right' },
        { t: 'cursor', label: { en: 'It clicks and types', zh: '它自己点、自己填' }, side: 'left' },
        {
          t: 'setting',
          label: { en: 'Three levels', zh: '三档可选' },
          text: {
            en: 'Disabled, Screenshots only, or Screenshots and input.',
            zh: '关闭、只截图、截图和输入。',
          },
          side: 'bottom',
        },
      ],
    },
    {
      id: 'travel',
      title: { en: 'Plan a trip', zh: '制定一份旅游计划' },
      preview: true,
      body: [
        {
          en: 'Tell the Agent when, who is coming and what they enjoy, and say that you want it in AI Workspace. It searches the web and lays the plan out on an AI Workspace canvas: day by day, with places and a budget.',
          zh: '告诉 Agent 时间、同行的人和大家的喜好，并且说明要在 AI 工作区里做。它会上网查资料，把计划排在一张 AI 工作区的画布上：按天安排，附上地点和预算。',
        },
        {
          en: 'The plan is a page you keep. Change it yourself, share it with your family, or ask the Agent to adjust it.',
          zh: '这份计划是一个能一直用的页面：你可以自己改、发给家人一起看，也可以再让 Agent 调整。',
        },
      ],
      say: [
        {
          en: 'Plan a 5-day trip to Kyoto next month for me and my parents. Lay it out in AI Workspace.',
          zh: '下个月带爸妈去京都玩 5 天，帮我排个行程，在 AI 工作区里做。',
        },
      ],
      note: {
        en: 'Quick phrases in MessageHub are still being finished. Until then, say “in AI Workspace” yourself; otherwise the Agent answers right in the chat.',
        zh: 'MessageHub 的「快速话术」还在完善。在那之前，请自己说一句「在 AI 工作区里做」，不然 Agent 会直接在聊天里回复。',
      },
      visual: { scene: 'agent.travel', crop: [12, 16, 270, 600] },
      marks: [
        {
          t: 'phrases',
          label: { en: 'Quick phrases', zh: '快速话术' },
          text: {
            en: 'One tap adds “lay it out in AI Workspace” and other common asks to your message.',
            zh: '点一下，就把「在 AI 工作区里做」这类常用要求加进消息里。',
          },
          side: 'right',
        },
        { t: 'card', label: { en: 'A link to the plan', zh: '计划的链接' }, side: 'right' },
        { t: 'days', label: { en: 'Day by day', zh: '按天排好' }, side: 'right' },
        { t: 'budget', label: { en: 'Budget table', zh: '预算表' }, side: 'bottom' },
        {
          t: 'family',
          label: { en: 'Family edits too', zh: '家人一起改' },
          text: { en: 'More about AI Workspace in the next chapter.', zh: '下一章会细讲 AI 工作区。' },
          side: 'right',
        },
      ],
    },
  ],
}
