import type { Copy, Text } from '../i18n'
import type { CanvasBlock, FileItem, Message, Person, Screen } from './screens'

// The home page's stories and their detail pages. Each scenario tells one thing; the detail page opens with what you
// end up with, walks through one picture per step and ends on the finished result. `video` is the recorded short film
// once it exists; until then the play button runs through the steps.
//
// The home page has four sections, and each one only introduces its stories (owner, 12-09): the story is read on its
// own page or watched in the player, never laid out on the home page. The hero introduces the Personal AI Server story,
// the trip has one Apple-style tile, and the business and learning sections give each story a card: the first story
// of a group is its main one, with the large card and the whole intro, and the rest are side stories under it. So the
// order of the scenarios below decides which story leads its section. The rest sit in a "more things to try" row.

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
  /** A last frame after the result, in the player and as its own section on the detail page. */
  coda?: Step
  /** Plain notes on how it works and what it needs, as a table on the detail page. */
  facts?: { title: Text; lead?: Text; rows: { label: Text; value: Text }[] }
  /** Set while part of the story is still being finished: what is not ready yet, shown on the card and the page. */
  preview?: Text
  /** Sections after the steps, rendered by the scenario page. */
  extra?: ('why-agent' | 'outside-services' | 'workspace-costs' | 'workspace-uses' | 'bills' | 'access-modes' | 'reach' | 'long-term')[]
  /** What to do after installing, shown in the "Try it" block. */
  tryIt: Text
}

export type GroupId = 'home' | 'travel' | 'business' | 'learning' | 'more'

export const groups: { id: GroupId; title: Text; body: Text }[] = [
  {
    id: 'home',
    title: { en: 'Your computer, now a Personal AI Server', zh: '你的电脑，变成个人 AI 服务器' },
    body: {
      en: 'Your files, the apps you would otherwise rent, and an Agent of your own, on a computer you own.',
      zh: '你的文件、原本要按月租用的应用，还有一个属于你的 Agent，都在你自己的电脑上。',
    },
  },
  {
    id: 'travel',
    title: { en: 'Four friends, one trip to Kyoto', zh: '四个朋友，一起去京都' },
    body: {
      en: 'Plan it in the group chat, book on Japanese sites, put every photo in one place, and come home with a film.',
      zh: '在群里定计划，在日文网站上预订，所有照片放在一起，回来还有一部短片。',
    },
  },
  {
    id: 'business',
    title: { en: 'For small businesses', zh: '小企业' },
    body: {
      en: 'One office computer runs what the team uses every day. It costs less, the data stays in the office, and the Agent works where your customers and colleagues already are.',
      zh: '一台办公电脑，跑起团队每天要用的东西。花得更少，数据留在办公室，Agent 就在客户和同事已经在的地方干活。',
    },
  },
  {
    id: 'learning',
    title: { en: 'Learning, for you and for your kids', zh: '学习，为自己，也为孩子' },
    body: {
      en: 'Grace is taking an evening course, and her son Leo is in seventh grade. The same Agent helps with both.',
      zh: 'Grace 晚上在读一门课，儿子 Leo 上七年级。同一个 Agent，两边都帮得上。',
    },
  },
  {
    id: 'more',
    title: { en: 'More things to try', zh: '还可以试试' },
    body: {
      en: 'Shorter stories, each about one thing BuckyOS does.',
      zh: '更短的小故事，每个只讲 BuckyOS 的一件事。',
    },
  },
]

// The question the Personal AI Server story ends on. The memories come from the stories on the home page.
export const endGame = {
  eyebrow: { en: 'The question at the end', zh: '最后一个问题' },
  title: { en: 'In the end, whose Agent is it?', zh: '到最后，Agent 是谁的？' },
  lead: {
    en: 'An Agent gets more useful the more it knows about you. Where that knowledge is kept decides who it really answers to.',
    zh: 'Agent 越了解你就越好用。它记得的这些放在哪里，决定了它最终听谁的。',
  },
  memories: [
    { en: 'Mom turns 70 on March 3', zh: '妈妈 3 月 3 日满 70 岁' },
    { en: 'Tom is allergic to peanuts', zh: 'Tom 对花生过敏' },
    { en: 'Leo mixes up signs in equations', zh: 'Leo 解方程时总把正负号弄错' },
    { en: 'The accounts you signed in to', zh: '你登录过的那些账号' },
  ] as Text[],
  cloud: {
    title: {
      en: 'A cloud account can be suspended, change its terms or shut down, and what it remembers goes with it.',
      zh: '云端账号可能被停用、改条款、关停，它记得的一切也跟着没了。',
    },
  },
  own: {
    title: {
      en: 'An Agent you own runs on your computer. What it remembers stays on your disk.',
      zh: '你拥有的 Agent 运行在你自己的电脑上，它记得的一切都留在你的硬盘里。',
    },
  },
}

// ---------- Shared people and files ----------

const alice: Person = { id: 'alice', name: 'Alice', color: 'blue' }
const maya: Person = { id: 'maya', name: 'Maya', color: 'green' }
const tom: Person = { id: 'tom', name: 'Tom', color: 'amber' }
const sam: Person = { id: 'sam', name: 'Sam', color: 'red' }
const ben: Person = { id: 'ben', name: 'Ben', color: 'slate' }
const dana: Person = { id: 'dana', name: 'Dana', color: 'violet' }
const luis: Person = { id: 'luis', name: 'Luis', color: 'slate' }
const ana: Person = { id: 'ana', name: 'Ana', color: 'green' }
const grace: Person = { id: 'grace', name: 'Grace', color: 'violet' }
const leo: Person = { id: 'leo', name: 'Leo', color: 'amber' }

const host = 'alice.web3.buckyos.ai'
const alicePC: Copy = { en: "Alice's PC", zh: 'Alice 的电脑' }
const office = 'riveracho.web3.buckyos.ai'
const shop = 'harborbikes.web3.buckyos.ai'
const graceHost = 'grace.web3.buckyos.ai'

const jarvis: Copy = 'Jarvis'
const yourAgent: Copy = { en: 'Your Personal Agent', zh: '你的 Personal Agent' }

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
  title: jarvis,
  subtitle: yourAgent,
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

// ---------- The Personal AI Server story (the hero's play button) ----------

const aliceDesktop: Screen = {
  kind: 'desktop',
  host,
  device: alicePC,
  apps: ['messagehub', 'files', 'aiworkspace', 'agentbrowser', 'aicenter', 'homestation', 'settings'],
  widgets: {
    clock: { time: '21:08', day: { en: 'Thu, Oct 15', zh: '10月15日 周四' } },
    note: { en: 'Mom’s 70th · March 3\nBen: cake\nMe: print the Kyoto photo', zh: '妈妈 70 岁生日 · 3 月 3 日\nBen：蛋糕\n我：冲印京都那张照片' },
  },
}

const birthdayPlan: Screen = {
  kind: 'canvas',
  id: 'family',
  workspace: { en: 'Wong family', zh: 'Wong 家' },
  title: { en: 'Mom’s 70th', zh: '妈妈 70 岁生日' },
  people: [alice, ben],
  blocks: [
    {
      type: 'day',
      w: 3,
      title: { en: 'Wednesday, March 3', zh: '3 月 3 日 周三' },
      items: [
        { time: '17:30', text: { en: 'Ben picks up Mom', zh: 'Ben 去接妈妈' } },
        { time: '18:00', text: { en: 'Dinner at Golden Garden', zh: '在 Golden Garden 吃晚饭' }, booked: true },
        { time: '20:00', text: { en: 'Cake at home', zh: '回家切蛋糕' } },
      ],
    },
    {
      type: 'photos',
      w: 3,
      title: { en: 'For the slideshow', zh: '放幻灯片用' },
      photos: ['temple', 'family', 'coast', 'city'],
      more: 38,
      by: [alice, ben],
    },
    { type: 'note', w: 6, text: { en: 'Ben brings the cake. Alice prints the Kyoto temple photo, Mom’s favorite.', zh: 'Ben 带蛋糕。Alice 把京都寺庙那张照片洗出来，妈妈最喜欢那张。' } },
  ],
}

const birthdayChat: Screen = {
  kind: 'chat',
  title: jarvis,
  subtitle: yourAgent,
  avatar: 'agent',
  messages: [
    {
      from: 'me',
      text: {
        en: 'Mom turns 70 on March 3. She loved the temple photo from our Kyoto trip.',
        zh: '妈妈 3 月 3 日满 70 岁。她特别喜欢我们京都那次拍的寺庙照片。',
      },
      time: '21:10',
    },
    {
      from: 'them',
      text: {
        en: 'Noted. A week before, I’ll remind you and have the photo ready.',
        zh: '记下了。提前一周提醒你，照片也给你准备好。',
      },
      time: '21:10',
      memory: { en: 'Mom’s 70th: March 3 · loves the Kyoto temple photo', zh: '妈妈 70 岁生日：3 月 3 日 · 喜欢京都寺庙那张照片' },
    },
  ],
}

const birthdayReminder: Screen = {
  kind: 'phone',
  screen: {
    kind: 'chat',
    title: jarvis,
    subtitle: yourAgent,
    avatar: 'agent',
    notice: { app: 'Message Hub', text: { en: 'Jarvis: Mom’s 70th is next Wednesday', zh: 'Jarvis：下周三是妈妈 70 岁生日' } },
    messages: [
      {
        from: 'them',
        text: {
          en: 'Mom’s 70th is next Wednesday, March 3. Here is the Kyoto temple photo she loved, from your Pictures folder.',
          zh: '下周三，3 月 3 日，是妈妈 70 岁生日。这是她喜欢的那张京都寺庙照片，在你的「图片」文件夹里。',
        },
        time: '9:00',
        card: { title: 'Kyoto-temple.jpg', url: { en: 'Pictures · 4.2 MB', zh: '图片 · 4.2 MB' }, kind: 'file' },
      },
    ],
  },
}

// ---------- The trip to Kyoto ----------

const kyoto = { en: 'Kyoto in April', zh: '四月京都' }
const tripPeople = [alice, maya, tom, sam]

const kyotoGroup: Screen = {
  kind: 'chat',
  title: kyoto,
  subtitle: { en: 'Alice, Maya, Tom, Sam and Jarvis', zh: 'Alice、Maya、Tom、Sam 和 Jarvis' },
  avatar: 'group',
  list: [
    { name: { en: 'Family', zh: '家人' }, kind: 'group', preview: { en: 'Photos from Sunday', zh: '周日的照片' } },
    { name: jarvis, kind: 'agent', preview: { en: 'Noted', zh: '记下了' } },
    { name: 'Maya Chen', kind: 'person', preview: { en: 'Flights are booked!', zh: '机票订好了！' } },
  ],
  messages: [
    { from: 'them', name: 'Maya', color: 'green', text: { en: 'Flights are booked! April 12 to 16.', zh: '机票订好了！4 月 12 日到 16 日。' }, time: '20:31' },
    {
      from: 'them',
      name: 'Tom',
      color: 'amber',
      text: { en: 'I want one proper kaiseki dinner. And remember, no peanuts for me.', zh: '我想吃一顿正经的怀石料理。还有，别忘了我不能吃花生。' },
      time: '20:33',
    },
    {
      from: 'me',
      text: {
        en: '@Jarvis put a plan together in our workspace. Four days, one page we can all edit.',
        zh: '@Jarvis 在我们的工作区里排个计划：四天，大家都能改的一页。',
      },
      time: '20:35',
    },
    {
      from: 'them',
      name: jarvis,
      agent: true,
      text: {
        en: 'Done: day by day, with travel times. I’ll keep Tom’s peanut allergy in mind for restaurants.',
        zh: '排好了，按天列出，带上了路上的时间。订餐厅时我会记着 Tom 对花生过敏。',
      },
      time: '20:38',
      card: { title: { en: 'Kyoto in April · Plan', zh: '四月京都 · 行程' }, url: `aiws-kyoto.${host}`, kind: 'workspace' },
      memory: { en: 'Tom: allergic to peanuts', zh: 'Tom：对花生过敏' },
    },
  ],
}

const kyotoDays = (booked: boolean): CanvasBlock[] => [
  {
    type: 'day',
    w: 2,
    title: { en: 'Mon, Apr 12 · Arrive', zh: '4 月 12 日 周一 · 抵达' },
    items: [
      { time: '15:40', text: { en: 'Land at Kansai Airport', zh: '抵达关西机场' } },
      { time: '17:30', text: { en: 'Check in near Shijo', zh: '在四条附近入住' }, nav: true },
      { time: '19:00', text: { en: 'Dinner in Pontocho', zh: '在先斗町吃晚饭' } },
    ],
  },
  {
    type: 'day',
    w: 2,
    hot: booked,
    title: { en: 'Tue, Apr 13 · East side', zh: '4 月 13 日 周二 · 东山' },
    items: [
      { time: '7:00', text: { en: 'Kiyomizu-dera, before the crowds', zh: '赶在人多之前去清水寺' }, nav: true },
      { time: '11:00', text: { en: 'Walk Ninenzaka down to Gion', zh: '沿二年坂一路走到祇园' } },
      { time: '18:30', text: { en: 'Kaiseki at Gion Ishida', zh: '在祇园 いしだ 吃怀石' }, booked },
    ],
  },
  {
    type: 'day',
    w: 2,
    title: { en: 'Wed, Apr 14 · West side', zh: '4 月 14 日 周三 · 岚山' },
    items: [
      { time: '8:00', text: { en: 'Arashiyama bamboo grove', zh: '岚山竹林' }, nav: true },
      { time: '10:30', text: { en: 'Tenryu-ji garden', zh: '天龙寺庭园' } },
      { time: '16:00', text: { en: 'Fushimi Inari, in the late light', zh: '傍晚去伏见稻荷' } },
    ],
  },
  {
    type: 'day',
    w: 2,
    title: { en: 'Thu, Apr 15 · Nara', zh: '4 月 15 日 周四 · 奈良' },
    items: [
      { time: '8:30', text: { en: 'Train to Nara, 45 minutes', zh: '坐电车去奈良，45 分钟' }, nav: true },
      { time: '10:00', text: { en: 'Deer park and Todai-ji', zh: '奈良公园和东大寺' } },
      { time: '18:00', text: { en: 'Back in Kyoto, last dinner', zh: '回京都，最后一顿晚饭' } },
    ],
  },
  {
    type: 'table',
    w: 4,
    title: { en: 'Bookings', zh: '预订' },
    head: [{ en: 'What', zh: '项目' }, { en: 'Status', zh: '状态' }],
    rows: [
      [{ en: 'Flights, Apr 12–16', zh: '机票，4 月 12 日–16 日' }, { en: 'Booked by Maya', zh: 'Maya 已订' }],
      [{ en: 'Hotel near Shijo, 4 nights', zh: '四条附近的酒店，4 晚' }, { en: 'Booked by Sam', zh: 'Sam 已订' }],
      [{ en: 'Kaiseki dinner, Apr 13', zh: '怀石晚餐，4 月 13 日' }, booked ? { en: 'Booked by Jarvis', zh: 'Jarvis 已订' } : { en: 'Not yet', zh: '还没订' }],
    ],
    hotRow: booked ? 2 : undefined,
  },
]

const kyotoPlan: Screen = {
  kind: 'canvas',
  id: 'kyoto',
  workspace: kyoto,
  title: { en: 'Plan', zh: '行程' },
  people: tripPeople,
  blocks: [
    ...kyotoDays(false),
    { type: 'note', w: 6, text: { en: 'Maya: ICOCA cards for everyone? Let’s decide by Friday.', zh: 'Maya：每人办一张 ICOCA 卡？周五前定下来。' } },
  ],
  side: {
    title: jarvis,
    messages: [
      { from: 'them', name: 'Tom', color: 'amber', text: { en: 'Can we fit in Fushimi Inari?', zh: '能把伏见稻荷也排进去吗？' } },
      {
        from: 'them',
        name: jarvis,
        agent: true,
        text: { en: 'Added on day 3, late afternoon. Fewer people then, and better light.', zh: '加在第三天傍晚，那时人少，光线也好。' },
      },
    ],
  },
}

const kyotoPhotos: Screen = {
  kind: 'canvas',
  id: 'kyoto',
  workspace: kyoto,
  title: { en: 'Photos', zh: '照片' },
  people: tripPeople,
  blocks: [
    {
      type: 'photos',
      title: { en: '214 photos, from all four of us', zh: '214 张照片，来自我们四个人' },
      photos: ['torii', 'temple', 'bamboo', 'ramen', 'city', 'coast', 'family'],
      more: 207,
      by: tripPeople,
      upload: true,
    },
    { type: 'note', text: { en: 'Sam is adding 38 photos from the bamboo grove…', zh: 'Sam 正在传竹林那天的 38 张照片…' } },
  ],
}

const kyotoFilm = (done: boolean): Screen => ({
  kind: 'canvas',
  id: 'kyoto',
  workspace: kyoto,
  title: { en: 'Photos', zh: '照片' },
  people: tripPeople,
  blocks: done
    ? [
        {
          type: 'video',
          w: 4,
          title: { en: 'Kyoto, April 2027', zh: '京都，2027 年 4 月' },
          photos: ['torii', 'temple', 'bamboo', 'ramen', 'city'],
          length: '2:04',
          caption: { en: 'Four friends, four days', zh: '四个朋友，四天' },
          hot: true,
        },
        {
          type: 'photos',
          w: 2,
          title: { en: '214 photos', zh: '214 张照片' },
          photos: ['torii', 'temple', 'bamboo', 'ramen'],
          more: 210,
          by: tripPeople,
        },
      ]
    : [
        {
          type: 'photos',
          title: { en: '214 photos, from all four of us', zh: '214 张照片，来自我们四个人' },
          photos: ['torii', 'temple', 'bamboo', 'ramen', 'city', 'coast', 'family'],
          more: 207,
          by: tripPeople,
        },
      ],
  side: {
    title: jarvis,
    messages: [
      {
        from: 'me',
        text: {
          en: 'Cut everyone’s photos and clips into a two-minute film. Keep it light, and end on the torii gates.',
          zh: '把大家的照片和视频剪成两分钟的短片，轻快一点，最后停在千本鸟居。',
        },
      },
      done
        ? {
            from: 'them',
            name: jarvis,
            agent: true,
            text: { en: 'Here it is: 2:04, 52 photos and 6 clips, in the order you took them.', zh: '剪好了：2 分 04 秒，用了 52 张照片和 6 段视频，按拍摄顺序排。' },
          }
        : {
            from: 'them',
            name: jarvis,
            agent: true,
            text: { en: 'On it. I’ll pick the sharpest shots and skip the near-duplicates.', zh: '好的。我会挑最清楚的，跳过差不多重复的。' },
          },
    ],
  },
})

// ---------- Rivera & Cho's tools ----------

const estimateTool = (who: 'patel' | 'nguyen', withState: boolean): CanvasBlock => ({
  type: 'tool',
  w: 3,
  hot: true,
  title: { en: 'Q4 estimate', zh: '第四季度预缴税' },
  icon: 'calculator',
  fields: [
    { label: { en: 'Client', zh: '客户' }, value: who === 'patel' ? 'Patel' : 'Nguyen' },
    { label: { en: 'Income, Q1–Q3', zh: '前三季度收入' }, value: who === 'patel' ? '$96,400' : '$61,800' },
    { label: { en: 'Paid so far', zh: '已预缴' }, value: who === 'patel' ? '$9,420' : '$5,100' },
    ...(withState ? [{ label: { en: 'State', zh: '州' }, value: 'Texas' }] : []),
  ],
  total: { label: { en: 'Due January 15', zh: '1 月 15 日前缴纳' }, value: who === 'patel' ? '$3,140' : '$1,960' },
  action: { en: 'Save to client folder', zh: '存到客户文件夹' },
})

const howToUse: CanvasBlock = {
  type: 'note',
  w: 3,
  title: { en: 'How to use it', zh: '怎么用' },
  text: { en: 'Pick a client, check the numbers, save. Ask Ana if something looks off.', zh: '选客户，核对数字，保存。哪里不对就找 Ana。' },
}

const savedEstimates = (withNguyen: boolean): CanvasBlock => ({
  type: 'table',
  w: 3,
  title: { en: 'Saved this week', zh: '本周已保存' },
  head: [{ en: 'Client', zh: '客户' }, { en: 'Q4 estimate', zh: '第四季度' }, { en: 'By', zh: '经手' }],
  rows: [
    ...(withNguyen ? [['Nguyen', '$1,960', 'Luis'] as Copy[]] : []),
    ['Patel', '$3,140', 'Dana'],
    ['Ortiz', '$2,410', 'Ana'],
    ['Kim', '$870', 'Luis'],
  ],
  hotRow: withNguyen ? 0 : undefined,
})

const toolCanvas = (blocks: CanvasBlock[], people: Person[], side?: { title: Copy; messages: Message[] }): Screen => ({
  kind: 'canvas',
  host: office,
  id: 'office',
  workspace: 'Rivera & Cho',
  title: { en: 'Client tools', zh: '客户工具' },
  people,
  blocks,
  side,
})

// ---------- Grace and Leo ----------

const courseFiles: FileItem[] = [
  { name: { en: 'Ch 3 Adjusting entries.pdf', zh: '第 3 章 调整分录.pdf' }, kind: 'pdf', meta: '6.8 MB', modified: { en: 'Today', zh: '今天' } },
  { name: { en: 'Ch 2 The accounting cycle.pdf', zh: '第 2 章 会计循环.pdf' }, kind: 'pdf', meta: '5.2 MB', modified: { en: 'Mar 30', zh: '3月30日' } },
  { name: { en: 'Lecture 5 recording.mp4', zh: '第 5 讲录像.mp4' }, kind: 'video', meta: '412 MB', modified: { en: 'Mar 28', zh: '3月28日' } },
  { name: { en: 'Homework 2, marked.pdf', zh: '作业 2（已批改）.pdf' }, kind: 'pdf', meta: '1.1 MB', modified: { en: 'Mar 27', zh: '3月27日' } },
  { name: { en: 'My notes', zh: '我的笔记' }, kind: 'doc', meta: '22 KB', modified: { en: 'Mar 26', zh: '3月26日' } },
]

const studyPoints: CanvasBlock = {
  type: 'points',
  w: 3,
  title: { en: 'Chapter 3, in six lines', zh: '第 3 章，六句话' },
  items: [
    { text: { en: 'Adjusting entries match income and costs to the month they belong to', zh: '调整分录让收入和费用落到它们所属的月份' }, ref: 'p. 84' },
    { text: { en: 'Prepaid rent starts as an asset and is used up month by month', zh: '预付房租先记为资产，再按月摊销' }, ref: 'p. 87' },
    { text: { en: 'Accrued wages are owed before they are paid', zh: '应计工资：先欠下，后支付' }, ref: 'p. 90' },
    { text: { en: 'Depreciation spreads a machine’s cost over its useful life', zh: '折旧把设备成本分摊到使用年限里' }, ref: 'p. 93' },
  ],
}

const studyQuiz = (marked: boolean): CanvasBlock => ({
  type: 'quiz',
  w: 3,
  hot: marked,
  title: { en: 'Before Thursday’s class', zh: '周四上课前' },
  items: [
    {
      q: { en: 'You pay $3,600 for a year of rent in January. What is the rent expense for March?', zh: '1 月一次付了一年房租 3,600 美元，3 月的房租费用是多少？' },
      a: marked ? '$300' : undefined,
      mark: marked ? 'right' : undefined,
    },
    {
      q: { en: 'Wages of $2,000 are earned in March and paid April 2. Which month gets the expense?', zh: '员工 3 月干活挣了 2,000 美元工资，4 月 2 日发。费用记在哪个月？' },
      a: marked ? { en: 'April', zh: '4 月' } : undefined,
      mark: marked ? 'wrong' : undefined,
    },
    { q: { en: 'A $12,000 van lasts 5 years. What is one year’s depreciation?', zh: '一辆 12,000 美元的货车用 5 年，每年折旧多少？' } },
  ],
  note: marked
    ? {
        en: 'Question 2: the expense belongs to March, when the work was done. Payment day doesn’t move it. See p. 90.',
        zh: '第 2 题：费用属于干活的 3 月，什么时候发钱不影响。见第 90 页。',
      }
    : undefined,
})

const classroomUrl = 'classroom.google.com/c/grade7-math'

const leoPaper = (answered: boolean): Screen => ({
  kind: 'canvas',
  host: graceHost,
  id: 'leo',
  workspace: { en: 'Leo', zh: 'Leo' },
  title: { en: 'Weekly paper · No. 8', zh: '学习周报 · 第 8 期' },
  people: [grace, leo],
  paper: { masthead: { en: 'Leo’s Weekly', zh: 'Leo 周报' }, issue: { en: 'Week of April 12 · No. 8', zh: '4 月 12 日这一周 · 第 8 期' } },
  blocks: [
    {
      type: 'table',
      w: 3,
      title: { en: 'This week', zh: '这一周' },
      head: [{ en: 'Class', zh: '科目' }, { en: 'What happened', zh: '情况' }],
      rows: [
        [{ en: 'Math', zh: '数学' }, { en: 'Unit 4 quiz 14/20 · set B due Fri', zh: '第 4 单元小测 14/20 · B 组周五交' }],
        [{ en: 'Science', zh: '科学' }, { en: 'Lab report returned, 18/20', zh: '实验报告已发回，18/20' }],
        [{ en: 'English', zh: '英语' }, { en: 'Reading log up to date', zh: '阅读记录已补齐' }],
      ],
      hotRow: 0,
    },
    {
      type: 'points',
      w: 3,
      title: { en: 'Review: moving a term across =', zh: '回顾：移项' },
      icon: 'book-open',
      items: [
        { text: { en: 'Moving a term to the other side flips its sign: x + 5 = 12 → x = 12 − 5', zh: '把一项移到等号另一边，要变号：x + 5 = 12 → x = 12 − 5' } },
        { text: { en: 'Why: you subtract 5 from both sides, so the equation stays balanced', zh: '道理：等号两边同时减 5，天平依然平衡' } },
        { text: { en: 'Your quiz, Q3: 3x − 4 = 11 → 3x = 7. Check the sign of 4', zh: '你小测的第 3 题：3x − 4 = 11 → 3x = 7，看看 4 的符号' } },
      ],
    },
    {
      type: 'quiz',
      w: 6,
      title: { en: 'Practice, made from your own mistakes', zh: '练习：从你自己的错题改编' },
      items: [
        { q: '2x − 7 = 9', a: answered ? 'x = 8' : undefined, mark: answered ? 'right' : undefined },
        { q: '5 − 3x = 14', a: answered ? 'x = −3' : undefined, mark: answered ? 'right' : undefined },
        { q: { en: 'A bike rental is $4 plus $3 an hour. Mia paid $19. How many hours?', zh: '租自行车起步 4 美元，每小时 3 美元。Mia 付了 19 美元，租了几小时？' } },
      ],
      note: answered
        ? { en: 'For Mom: two right in a row on signs. Worth a high five.', zh: '给妈妈：正负号连对两题，值得夸一句。' }
        : { en: 'Try these before Thursday’s test. Answers are on the back page.', zh: '周四考试前做一做，答案在最后一页。' },
    },
  ],
})

// ---------- Scenarios ----------

export const scenarios: Scenario[] = [
  {
    slug: 'agent-at-home',
    group: 'home',
    title: { en: 'Your computer, now a Personal AI Server', zh: '你的电脑，变成个人 AI 服务器' },
    short: { en: 'Personal AI Server', zh: '个人 AI 服务器' },
    summary: {
      en: 'Your files, the apps you would otherwise rent, and an Agent of your own, on a computer you own',
      zh: '你的文件、原本要按月租用的应用，还有一个属于你的 Agent，都在你自己的电脑上',
    },
    intro: {
      en: 'Install BuckyOS on the Windows PC or Mac you already have. Its files open in any browser, apps like chat and AI Workspace run on it, and your Personal Agent lives there too, with what it remembers kept on your own disk.',
      zh: '在你已有的 Windows 电脑或 Mac 上装好 BuckyOS。它的文件在任何浏览器里都能打开，聊天、AI Workspace 这些应用在它上面运行，你的 Personal Agent 也住在这里，它记得的事都存在你自己的硬盘上。',
    },
    needs: { en: 'A Windows PC or a Mac, and an AI model', zh: '一台 Windows 电脑或 Mac，以及一个 AI 模型' },
    poster: birthdayPlan,
    result: {
      title: { en: 'Months later, it remembers, and the photo comes from your own disk', zh: '几个月后它还记得，照片也来自你自己的硬盘' },
      body: {
        en: 'A week before the birthday, Jarvis reminded Alice and brought the photo from her Pictures folder. Nothing it used had to leave her computer.',
        zh: '生日前一周，Jarvis 提醒了 Alice，还把照片从她的「图片」文件夹里找了出来。它用到的东西，没有一样需要离开她的电脑。',
      },
      screen: birthdayReminder,
    },
    steps: [
      {
        caption: {
          en: 'Install BuckyOS on the computer you already have. It becomes your Personal AI Server',
          zh: '在你已有的电脑上装好 BuckyOS，它就成了你的个人 AI 服务器',
        },
        screen: aliceDesktop,
      },
      {
        caption: {
          en: 'Its files open in any browser, on your phone too',
          zh: '它上面的文件，在任何浏览器里都能打开，手机上也一样',
        },
        screen: {
          kind: 'phone',
          screen: { kind: 'files', host, device: alicePC, crumbs: picturesCrumbs, items: pictures, selected: 0, preview: true },
        },
      },
      {
        caption: {
          en: 'Apps you would otherwise rent run on it too. Here the family plans Mom’s birthday in AI Workspace',
          zh: '原本要按月租用的应用，也在它上面运行。比如一家人在 AI Workspace 里准备妈妈的生日',
        },
        screen: birthdayPlan,
      },
      {
        caption: {
          en: 'Your Agent, Jarvis, lives on it. Tell it something once, and it keeps it',
          zh: '你的 Agent，Jarvis，也住在这里。告诉它一次，它就记住了',
        },
        screen: birthdayChat,
      },
    ],
    coda: {
      caption: { en: 'One last question: in the end, whose Agent is it?', zh: '最后一个问题：到最后，Agent 是谁的？' },
      screen: { kind: 'choice' },
    },
    extra: ['why-agent', 'outside-services'],
    tryIt: {
      en: 'After installing, open Message Hub and tell Jarvis something worth remembering.',
      zh: '装好后，打开 Message Hub，告诉 Jarvis 一件值得记住的事。',
    },
  },
  {
    slug: 'group-trip',
    group: 'travel',
    title: { en: 'Four friends, one trip to Kyoto', zh: '四个朋友，一起去京都' },
    short: { en: 'A trip with friends', zh: '和朋友去旅行' },
    summary: {
      en: 'Plan it in the group chat, book on Japanese sites, put every photo in one place, and come home with a film',
      zh: '在群里定计划，在日文网站上预订，所有照片放在一起，回来还有一部短片',
    },
    intro: {
      en: 'Alice and three friends are going to Kyoto in April. The plan lives in a shared AI Workspace on Alice’s computer, her Agent books on local sites in Japanese, and after the trip everyone’s photos end up in one place.',
      zh: 'Alice 和三个朋友四月要去京都。行程放在 Alice 电脑上的一个共享 AI Workspace 里，她的 Agent 在当地的日文网站上预订，旅行结束后，所有人的照片汇到同一个地方。',
    },
    needs: { en: 'Message Hub, AI Workspace and Agent Browser', zh: 'Message Hub、AI Workspace 与 Agent 浏览器' },
    poster: kyotoPlan,
    result: {
      title: { en: 'A two-minute film of the trip, made from everyone’s photos', zh: '一部两分钟的旅行短片，用每个人的照片剪成' },
      body: {
        en: 'It sits in the workspace next to the plan and all 214 photos, on Alice’s computer. Everyone can watch it and download it.',
        zh: '它和行程、214 张照片放在同一个工作区里，在 Alice 的电脑上。每个人都能看，也能下载。',
      },
      screen: kyotoFilm(true),
    },
    steps: [
      {
        caption: {
          en: 'It starts in the group chat. Ask the Agent to put a plan together',
          zh: '从群聊开始：让 Agent 把计划理出来',
        },
        screen: kyotoGroup,
      },
      {
        caption: {
          en: 'The plan is a shared AI Workspace. Everyone edits the same page',
          zh: '计划就是一个共享的 AI Workspace，大家改的是同一页',
        },
        screen: kyotoPlan,
      },
      {
        caption: {
          en: 'The restaurant’s site is only in Japanese. The Agent books it in Agent Browser, and shows you before it confirms',
          zh: '餐厅的网站只有日文。Agent 在 Agent 浏览器里帮你订，确认之前先给你过目',
        },
        screen: {
          kind: 'web',
          url: 'gion-ishida.example.jp/yoyaku',
          chrome: 'agent',
          page: 'jp-reserve',
          agent: { en: 'Filling in allergies: Tom, peanuts', zh: '正在填写过敏信息：Tom，花生' },
        },
      },
      {
        caption: {
          en: 'On the trip, everyone adds photos from their phone to the same workspace',
          zh: '旅途中，每个人用手机把照片传到同一个工作区',
        },
        screen: { kind: 'phone', screen: kyotoPhotos },
      },
      {
        caption: {
          en: 'Back home, ask the Agent to cut them into a short film',
          zh: '回来以后，让 Agent 把它们剪成一部短片',
        },
        screen: kyotoFilm(false),
      },
    ],
    facts: {
      title: { en: 'How each part works', zh: '每一步是怎么做到的' },
      rows: [
        {
          label: { en: 'The group chat', zh: '群聊' },
          value: {
            en: 'A Message Hub group. The Agent is in it like any other member.',
            zh: '一个 Message Hub 群，Agent 和其他成员一样在群里。',
          },
        },
        {
          label: { en: 'Friends', zh: '朋友们' },
          value: {
            en: 'They open the shared workspace from a link, in their own browser.',
            zh: '他们用链接在自己的浏览器里打开共享工作区。',
          },
        },
        {
          label: { en: 'Booking on Japanese sites', zh: '在日文网站上预订' },
          value: {
            en: 'Agent Browser opens the restaurant’s own site and fills in the form. It shows you the booking before confirming. Payment and sign-ins stay with you.',
            zh: 'Agent 浏览器打开餐厅自己的网站并填写表单，确认之前先给你看。付款和登录仍由你来。',
          },
        },
        {
          label: { en: 'The film', zh: '短片' },
          value: {
            en: 'Edited from the photos and clips you took. Making new footage from scratch needs a video model, added in AI Center.',
            zh: '用你们拍的照片和视频剪辑而成。要凭空生成新画面，需要在 AI Center 里接入视频模型。',
          },
        },
      ],
    },
    tryIt: {
      en: 'After installing, make a group in Message Hub, add your Agent, and ask it to start a plan in AI Workspace.',
      zh: '装好后，在 Message Hub 里建一个群，把 Agent 拉进来，让它在 AI Workspace 里起个计划。',
    },
  },
  {
    slug: 'small-business',
    group: 'business',
    title: { en: 'Pay less for office software, and keep your data in the office', zh: '办公软件花得更少，数据留在自己的办公室' },
    short: { en: 'Office costs and privacy', zh: '办公账单与隐私' },
    summary: {
      en: 'Team chat, a shared drive and shared documents on one office computer. Compare the two bills, and see where your data lives',
      zh: '团队聊天、共享云盘、合写文档，一台办公电脑就能起步。对比两份账单，也看清数据放在哪里',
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
            { name: 'Jarvis', kind: 'agent', preview: { en: 'Here is the summary you asked for', zh: '这是你要的摘要' } },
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
          host: office,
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
          host: office,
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
          host: office,
          device: { en: 'Office PC', zh: '办公电脑' },
          apps: ['messagehub', 'files', 'aiworkspace', 'agentbrowser', 'aicenter', 'settings'],
        },
      },
    ],
    facts: {
      title: { en: 'Where your data lives', zh: '数据放在哪里' },
      lead: {
        en: 'Privacy here does not rest on a provider’s promise. It follows from where things are stored.',
        zh: '这里的隐私不靠服务商的承诺，而是取决于东西存在哪里。',
      },
      rows: [
        {
          label: { en: 'Chat, files and documents', zh: '聊天、文件和文档' },
          value: { en: 'On the office computer’s disk. Not copied to a cloud service.', zh: '存在办公电脑的硬盘上，不会复制到云服务。' },
        },
        {
          label: { en: 'Who can get in', zh: '谁能进来' },
          value: { en: 'People with an account on your BuckyOS. You add them and remove them.', zh: '在你的 BuckyOS 上有账号的人。由你添加，也由你移除。' },
        },
        {
          label: { en: 'When the Agent uses a cloud model', zh: 'Agent 用云端模型时' },
          value: {
            en: 'The text it sends for that task goes to the provider you chose in AI Center. Run a model on the office computer to keep that in the office too.',
            zh: '这项任务发出的文字会交给你在 AI Center 里选的服务商。在办公电脑上运行本地模型，这部分也能留在办公室里。',
          },
        },
        {
          label: { en: 'Reaching it from outside', zh: '在外面访问' },
          value: {
            en: 'Through the optional SN relay, or directly when the office computer can be reached from the internet.',
            zh: '经过可选的 SN 中转；办公电脑能从互联网直接访问时，也可以直连。',
          },
        },
        {
          label: { en: 'Backups', zh: '备份' },
          value: {
            en: 'Your data is on your hardware, so backups are yours to plan, as with any office server.',
            zh: '数据在你自己的硬件上，备份也要你自己安排，和任何办公服务器一样。',
          },
        },
      ],
    },
    extra: ['bills'],
    tryIt: {
      en: 'Install the standard edition on one office computer, then follow the self-serve guides on the Business page.',
      zh: '在一台办公电脑上安装标准版，然后跟着企业页的自助教程配置。',
    },
  },
  {
    slug: 'support-group',
    group: 'business',
    title: { en: 'A customer group where your Agent answers first', zh: '客户群里，先由 Agent 接待' },
    short: { en: 'Customer service group', zh: '客服群' },
    summary: {
      en: 'A group your shop hosts itself: the Agent answers in the chat, and your booking page opens right beside it',
      zh: '店里自己托管的群：Agent 在群里接待，预约页面就开在聊天旁边',
    },
    intro: {
      en: 'Harbor Bikes is a two-person repair shop. Its customer group runs on the shop’s own BuckyOS: the shop’s Agent answers the everyday questions at any hour, and the shop’s booking extension runs inside the group, so customers book without leaving the chat.',
      zh: 'Harbor Bikes 是一家只有两个人的修车铺。它的客户群跑在店里自己的 BuckyOS 上：店里的 Agent 随时回答日常问题，店里的预约扩展就在群里运行，客户不用离开聊天就能约好时间。',
    },
    needs: { en: 'A group extension built with the SDK', zh: '一个用 SDK 开发的群扩展' },
    preview: {
      en: 'Group extensions are a developer capability today. The booking extension shown here is an example of what a developer or partner builds for a shop.',
      zh: '群扩展目前是面向开发者的能力。图中的预约扩展是一个示例，需要开发者或合作伙伴为店铺开发。',
    },
    poster: {
      kind: 'chat',
      title: 'Harbor Bikes',
      subtitle: { en: 'Customer group · hosted by the shop', zh: '客户群 · 店铺自己托管' },
      avatar: 'group',
      messages: [
        {
          from: 'them',
          name: 'Priya',
          color: 'violet',
          text: { en: 'My rear brake squeaks. Can I bring it in Saturday?', zh: '我的后刹车有异响，周六能送过来吗？' },
          time: '22:14',
        },
        {
          from: 'them',
          name: { en: 'Shop Agent', zh: '店铺 Agent' },
          agent: true,
          text: {
            en: 'Saturday has 10:30 and 14:00 open. A brake tune is $35 and is usually done the same day.',
            zh: '周六 10:30 和 14:00 有空位。刹车调校 35 美元，一般当天就能修好。',
          },
          time: '22:14',
          card: { title: { en: 'Brake tune · Sat 10:30', zh: '刹车调校 · 周六 10:30' }, url: '$35', kind: 'quote' },
        },
      ],
      panel: {
        title: { en: 'Repair booking', zh: '维修预约' },
        status: { en: 'Waiting for Priya', zh: '等 Priya 确认' },
        rows: [
          { label: { en: 'Bike', zh: '车' }, value: { en: 'Commuter, rear disc brake', zh: '通勤车，后碟刹' } },
          { label: { en: 'Slot', zh: '时间' }, value: { en: 'Sat 10:30', zh: '周六 10:30' } },
          { label: { en: 'Price', zh: '价格' }, value: '$35' },
        ],
        action: { en: 'Confirm booking', zh: '确认预约' },
      },
    },
    result: {
      title: { en: 'Booked from the chat, at ten at night', zh: '晚上十点，在聊天里就约好了' },
      body: {
        en: 'The Agent answered, the booking extension took the slot, and Marco saw it in the morning. The conversation and the booking are kept on the shop’s computer.',
        zh: 'Agent 回答问题，预约扩展记下时间，Marco 第二天早上就看到了。聊天记录和预约都存在店里的电脑上。',
      },
      screen: {
        kind: 'chat',
        title: 'Harbor Bikes',
        subtitle: { en: 'Customer group · hosted by the shop', zh: '客户群 · 店铺自己托管' },
        avatar: 'group',
        messages: [
          { from: 'them', name: 'Priya', color: 'violet', text: { en: '10:30, please.', zh: '10:30 吧。' }, time: '22:15' },
          {
            from: 'them',
            name: { en: 'Shop Agent', zh: '店铺 Agent' },
            agent: true,
            text: { en: 'Booked: Saturday 10:30, brake tune. See you then.', zh: '约好了：周六 10:30，刹车调校。到时见。' },
            time: '22:15',
          },
          {
            from: 'them',
            name: 'Marco',
            color: 'blue',
            text: { en: 'Morning Priya! I’ll check the gears while it’s here.', zh: '早上好 Priya！车在店里的时候，我顺便看看变速。' },
            time: '8:02',
          },
        ],
        panel: {
          title: { en: 'Repair booking', zh: '维修预约' },
          status: { en: 'Confirmed', zh: '已确认' },
          rows: [
            { label: { en: 'Bike', zh: '车' }, value: { en: 'Commuter, rear disc brake', zh: '通勤车，后碟刹' } },
            { label: { en: 'Slot', zh: '时间' }, value: { en: 'Sat 10:30', zh: '周六 10:30' } },
            { label: { en: 'Note', zh: '备注' }, value: { en: 'Gears skip, Marco to check', zh: '变速跳挡，Marco 看看' } },
          ],
        },
      },
    },
    steps: [
      {
        caption: {
          en: 'Customers join the shop’s group with an invite link. The group runs on the shop’s own computer',
          zh: '客户用邀请链接加入店里的群，这个群就跑在店里自己的电脑上',
        },
        screen: {
          kind: 'chat',
          title: 'Harbor Bikes',
          subtitle: { en: 'Customer group · hosted by the shop', zh: '客户群 · 店铺自己托管' },
          avatar: 'group',
          list: [
            { name: { en: 'Shop Agent', zh: '店铺 Agent' }, kind: 'agent', preview: { en: '3 bookings today', zh: '今天 3 个预约' } },
            { name: 'Marco', kind: 'person', preview: { en: 'Parts arrive Tuesday', zh: '配件周二到' } },
          ],
          messages: [
            { from: 'them', system: true, text: { en: 'Priya joined the group', zh: 'Priya 加入了群' } },
            {
              from: 'them',
              name: { en: 'Shop Agent', zh: '店铺 Agent' },
              agent: true,
              text: {
                en: 'Welcome, Priya! Ask me about repairs, prices or opening hours. Marco and Jen read along too.',
                zh: '欢迎 Priya！维修、价格、营业时间都可以问我。Marco 和 Jen 也在群里。',
              },
              time: '22:13',
            },
          ],
        },
      },
      {
        caption: {
          en: 'The Agent answers first, from the shop’s own prices and calendar',
          zh: 'Agent 先来接待，依据的是店里自己的价目表和日程',
        },
        screen: {
          kind: 'chat',
          title: 'Harbor Bikes',
          subtitle: { en: 'Customer group · hosted by the shop', zh: '客户群 · 店铺自己托管' },
          avatar: 'group',
          list: [
            { name: { en: 'Shop Agent', zh: '店铺 Agent' }, kind: 'agent', preview: { en: '3 bookings today', zh: '今天 3 个预约' } },
            { name: 'Marco', kind: 'person', preview: { en: 'Parts arrive Tuesday', zh: '配件周二到' } },
          ],
          messages: [
            {
              from: 'them',
              name: 'Priya',
              color: 'violet',
              text: { en: 'My rear brake squeaks. Can I bring it in Saturday?', zh: '我的后刹车有异响，周六能送过来吗？' },
              time: '22:14',
            },
            {
              from: 'them',
              name: { en: 'Shop Agent', zh: '店铺 Agent' },
              agent: true,
              text: {
                en: 'Saturday has 10:30 and 14:00 open. A brake tune is $35 and is usually done the same day.',
                zh: '周六 10:30 和 14:00 有空位。刹车调校 35 美元，一般当天就能修好。',
              },
              time: '22:14',
            },
          ],
        },
      },
      {
        caption: {
          en: 'The shop’s booking extension opens in the group. Priya confirms right there',
          zh: '店里的预约扩展就开在群里，Priya 当场确认',
        },
        screen: {
          kind: 'chat',
          title: 'Harbor Bikes',
          subtitle: { en: 'Customer group · hosted by the shop', zh: '客户群 · 店铺自己托管' },
          avatar: 'group',
          messages: [
            {
              from: 'them',
              name: 'Priya',
              color: 'violet',
              text: { en: 'My rear brake squeaks. Can I bring it in Saturday?', zh: '我的后刹车有异响，周六能送过来吗？' },
              time: '22:14',
            },
            {
              from: 'them',
              name: { en: 'Shop Agent', zh: '店铺 Agent' },
              agent: true,
              text: { en: 'Saturday 10:30 works. Here is the booking: tap Confirm to hold the slot.', zh: '周六 10:30 可以。预约单在这里，点「确认」就为你留好时间。' },
              time: '22:14',
              card: { title: { en: 'Brake tune · Sat 10:30', zh: '刹车调校 · 周六 10:30' }, url: '$35', kind: 'quote' },
            },
          ],
          panel: {
            title: { en: 'Repair booking', zh: '维修预约' },
            status: { en: 'Waiting for Priya', zh: '等 Priya 确认' },
            rows: [
              { label: { en: 'Bike', zh: '车' }, value: { en: 'Commuter, rear disc brake', zh: '通勤车，后碟刹' } },
              { label: { en: 'Slot', zh: '时间' }, value: { en: 'Sat 10:30', zh: '周六 10:30' } },
              { label: { en: 'Price', zh: '价格' }, value: '$35' },
            ],
            action: { en: 'Confirm booking', zh: '确认预约' },
          },
        },
      },
      {
        caption: {
          en: 'When a question needs a person, the Agent leaves it for Marco',
          zh: '需要人来回答的问题，Agent 留给 Marco',
        },
        screen: {
          kind: 'chat',
          title: 'Harbor Bikes',
          subtitle: { en: 'Customer group · hosted by the shop', zh: '客户群 · 店铺自己托管' },
          avatar: 'group',
          messages: [
            {
              from: 'them',
              name: 'Priya',
              color: 'violet',
              text: { en: 'Also, my gears skip on hills. Is that a big job?', zh: '还有，上坡时变速会跳挡，这个修起来麻烦吗？' },
              time: '22:16',
            },
            {
              from: 'them',
              name: { en: 'Shop Agent', zh: '店铺 Agent' },
              agent: true,
              text: {
                en: 'That depends on what Marco finds. I’ve added it to your booking so he looks on Saturday.',
                zh: '这要看 Marco 检查的结果。我已经把它写进你的预约，周六他会一起看。',
              },
              time: '22:16',
            },
          ],
          panel: {
            title: { en: 'Repair booking', zh: '维修预约' },
            status: { en: 'Confirmed', zh: '已确认' },
            rows: [
              { label: { en: 'Slot', zh: '时间' }, value: { en: 'Sat 10:30', zh: '周六 10:30' } },
              { label: { en: 'Note', zh: '备注' }, value: { en: 'Gears skip, Marco to check', zh: '变速跳挡，Marco 看看' } },
            ],
          },
        },
      },
    ],
    facts: {
      title: { en: 'How it fits together', zh: '它是怎么组合起来的' },
      rows: [
        {
          label: { en: 'The group', zh: '群' },
          value: { en: 'A Message Hub group hosted on the shop’s own computer.', zh: '一个 Message Hub 群，托管在店里自己的电脑上。' },
        },
        {
          label: { en: 'The Agent', zh: 'Agent' },
          value: {
            en: 'A member of the group. It answers from what the shop gives it: prices, opening hours, the booking calendar.',
            zh: '群里的一个成员，依据店里给它的资料回答：价目表、营业时间、预约日程。',
          },
        },
        {
          label: { en: 'The booking panel', zh: '预约面板' },
          value: {
            en: 'A group extension built with the BuckyOS SDK. It runs on the shop’s computer and keeps its records there.',
            zh: '一个用 BuckyOS SDK 开发的群扩展，在店里的电脑上运行，记录也存在那里。',
          },
        },
      ],
    },
    tryIt: {
      en: 'Building a group extension starts in the developer docs. Or ask one of our partners to build one for your business.',
      zh: '开发群扩展可以从开发者文档开始，也可以请合作伙伴为你的店铺开发。',
    },
  },
  {
    slug: 'code-agent-tools',
    group: 'business',
    title: { en: 'One person builds the tool, the whole office uses it', zh: '一个人做工具，全办公室都能用' },
    short: { en: 'Tools built in AI Workspace', zh: '在 AI Workspace 里做工具' },
    summary: {
      en: 'Describe a tool in AI Workspace and a coding agent builds it there. Everyone else just uses it',
      zh: '在 AI Workspace 里说出想要的工具，编码 Agent 就在里面把它做出来，其他人直接用',
    },
    intro: {
      en: 'At Rivera & Cho, Ana is the one who likes to tinker. She describes a quarterly-estimate calculator in AI Workspace, a coding agent builds it as a block on the page, and the other five use it from their browsers. Only Ana needs a coding agent.',
      zh: '在 Rivera & Cho，Ana 是那个爱折腾的人。她在 AI Workspace 里描述了一个季度预缴税计算器，编码 Agent 把它做成页面上的一个块，另外五个人在浏览器里直接用。只有 Ana 需要用到编码 Agent。',
    },
    needs: { en: 'AI Workspace and a coding agent', zh: 'AI Workspace 与一个编码 Agent' },
    poster: toolCanvas([estimateTool('patel', false), savedEstimates(false), howToUse], [dana, luis, ana]),
    result: {
      title: { en: 'A tool the whole office uses, built by one person', zh: '一个人做出来、全办公室都在用的工具' },
      body: {
        en: 'Luis works out the Nguyen estimate in a minute. He never opened a coding agent, and neither did the other four.',
        zh: 'Luis 一分钟就算好了 Nguyen 的预缴税。他从来没打开过编码 Agent，另外四个人也没有。',
      },
      screen: toolCanvas([estimateTool('nguyen', true), savedEstimates(true), howToUse], [dana, luis, ana]),
    },
    steps: [
      {
        caption: {
          en: 'Ana describes the tool she wants in a wish block, in plain words',
          zh: 'Ana 在许愿格里用大白话写下想要的工具',
        },
        screen: toolCanvas(
          [
            {
              type: 'note',
              w: 6,
              hot: true,
              title: { en: 'Wish', zh: '许愿格' },
              icon: 'sparkles',
              text: {
                en: 'A calculator: pick a client, enter income for the first three quarters and what they have paid, and show the Q4 estimated payment and its due date. Save the result to the client’s folder.',
                zh: '一个计算器：选客户，填前三季度收入和已预缴的金额，算出第四季度要预缴多少、哪天截止。结果存到客户文件夹。',
              },
            },
          ],
          [ana],
          {
            title: { en: 'Coding agent', zh: '编码 Agent' },
            messages: [
              { from: 'them', name: { en: 'Coding agent', zh: '编码 Agent' }, agent: true, text: { en: 'I’ll build it as a block on this page. A couple of minutes.', zh: '我把它做成这个页面上的一个块，几分钟就好。' } },
            ],
          },
        ),
      },
      {
        caption: {
          en: 'A coding agent writes it, right there in the workspace',
          zh: '编码 Agent 就在工作区里把它写出来',
        },
        screen: toolCanvas(
          [
            {
              type: 'code',
              w: 6,
              title: { en: 'q4-estimate', zh: 'q4-estimate' },
              lines: [
                'export function estimate(income: number[], paid: number) {',
                '  const yearly = (income[0] + income[1] + income[2]) * 4 / 3',
                '  const owed = taxOn(yearly) * 0.9',
                '  return { amount: Math.max(0, owed - paid), due: "Jan 15" }',
                '}',
              ],
            },
          ],
          [ana],
          {
            title: { en: 'Coding agent', zh: '编码 Agent' },
            messages: [
              {
                from: 'them',
                name: { en: 'Coding agent', zh: '编码 Agent' },
                agent: true,
                text: { en: 'Done. I checked it against last year’s Patel numbers: same result as your letter.', zh: '做好了。我用去年 Patel 的数字核对过，和你们信里的结果一致。' },
              },
            ],
          },
        ),
      },
      {
        caption: {
          en: 'Everyone in the office uses it in their own browser. None of them needs a coding agent',
          zh: '办公室里每个人都在自己的浏览器里用它，谁都不需要编码 Agent',
        },
        screen: toolCanvas([estimateTool('patel', false), savedEstimates(false), howToUse], [dana, luis, ana]),
      },
      {
        caption: {
          en: 'Luis asks for a state line. Ana changes it once, and every copy in the office updates',
          zh: 'Luis 想加一栏州税。Ana 改一次，办公室里每一份都跟着更新',
        },
        screen: toolCanvas(
          [estimateTool('patel', true)],
          [dana, luis, ana],
          {
            title: { en: 'Coding agent', zh: '编码 Agent' },
            messages: [
              { from: 'me', text: { en: 'Add a State field. Texas has no income tax, but our Oklahoma clients do.', zh: '加一栏「州」。得州没有州所得税，俄克拉何马的客户有。' } },
              { from: 'them', name: { en: 'Coding agent', zh: '编码 Agent' }, agent: true, text: { en: 'Added. Every copy of the block now has it.', zh: '加好了。所有用到这个块的地方都已更新。' } },
            ],
          },
        ),
      },
    ],
    facts: {
      title: { en: 'What it takes', zh: '需要什么' },
      rows: [
        {
          label: { en: 'Who needs a coding agent', zh: '谁需要编码 Agent' },
          value: {
            en: 'Only the person who builds or changes the tool. The rest of the team just uses it.',
            zh: '只有做工具、改工具的那个人。团队其他人直接用就好。',
          },
        },
        {
          label: { en: 'Where it runs', zh: '在哪里运行' },
          value: { en: 'In AI Workspace on the office computer, like any other block.', zh: '和其他块一样，在办公电脑上的 AI Workspace 里运行。' },
        },
        {
          label: { en: 'Changing it', zh: '修改' },
          value: {
            en: 'Rebuild it once and every copy updates. It can also be exported as a package for another workspace.',
            zh: '重新构建一次，所有副本一起更新；也可以导出成扩展包，给别的工作区用。',
          },
        },
        {
          label: { en: 'Cost', zh: '费用' },
          value: {
            en: 'The coding agent uses a model you choose in AI Center, and costs what that model costs. Using the finished tool costs nothing extra.',
            zh: '编码 Agent 用的是你在 AI Center 里选的模型，费用取决于这个模型。用做好的工具不额外花钱。',
          },
        },
      ],
    },
    tryIt: {
      en: 'After installing, open AI Workspace, add a wish block and describe the tool you need.',
      zh: '装好后，打开 AI Workspace，加一个许愿格，写下你需要的工具。',
    },
  },
  {
    slug: 'adult-learning',
    group: 'learning',
    title: { en: 'Back to studying, at your own pace', zh: '重新开始学习，按自己的节奏' },
    short: { en: 'Learning for yourself', zh: '给自己充电' },
    summary: {
      en: 'Your Agent turns course material into a study page, explains what you missed, and quizzes you before class',
      zh: 'Agent 把课程资料整理成学习页，讲清楚没懂的地方，上课前再考考你',
    },
    intro: {
      en: 'Grace works full time and takes an evening bookkeeping course. She keeps the course PDFs on her BuckyOS; her Agent pulls out the key points with page numbers, answers her questions at eleven at night, and quizzes her before each class.',
      zh: 'Grace 白天上班，晚上在读一门会计课。课程 PDF 都放在她的 BuckyOS 上，Agent 整理出要点并标好页码，晚上十一点也能回答她的问题，每次上课前再给她出一组题。',
    },
    needs: { en: 'AI Workspace and an AI model', zh: 'AI Workspace 与一个 AI 模型' },
    poster: {
      kind: 'canvas',
      host: graceHost,
      id: 'study',
      workspace: { en: 'Bookkeeping course', zh: '会计课' },
      title: { en: 'Chapter 3', zh: '第 3 章' },
      people: [grace],
      blocks: [studyPoints, studyQuiz(true)],
    },
    result: {
      title: { en: 'A study page for each chapter, and a quiz that knows what you missed', zh: '每一章一张学习页，还有一组知道你哪里没懂的题' },
      body: {
        en: 'The points point back to the pages they came from. The course files and her notes stay on Grace’s own computer.',
        zh: '每条要点都标着出处页码。课程文件和她的笔记都留在 Grace 自己的电脑上。',
      },
      screen: {
        kind: 'canvas',
        host: graceHost,
        id: 'study',
        workspace: { en: 'Bookkeeping course', zh: '会计课' },
        title: { en: 'Chapter 3', zh: '第 3 章' },
        people: [grace],
        blocks: [studyPoints, studyQuiz(true)],
      },
    },
    steps: [
      {
        caption: {
          en: 'Keep the course material in one folder on your BuckyOS: PDFs, recordings, marked homework',
          zh: '把课程资料放进 BuckyOS 上的一个文件夹：PDF、录像、批改过的作业',
        },
        screen: {
          kind: 'files',
          host: graceHost,
          device: { en: 'Grace’s Mac', zh: 'Grace 的 Mac' },
          crumbs: [{ en: 'Documents', zh: '文档' }, { en: 'Bookkeeping course', zh: '会计课' }],
          items: courseFiles,
          selected: 0,
        },
      },
      {
        caption: {
          en: 'The Agent pulls out the key points, with the page each one comes from',
          zh: 'Agent 整理出要点，每条都标着出自哪一页',
        },
        screen: {
          kind: 'canvas',
          host: graceHost,
          id: 'study',
          workspace: { en: 'Bookkeeping course', zh: '会计课' },
          title: { en: 'Chapter 3', zh: '第 3 章' },
          people: [grace],
          blocks: [{ ...studyPoints, w: 6 } as CanvasBlock],
        },
      },
      {
        caption: {
          en: 'Stuck at eleven at night? Ask. It explains with the book’s own example',
          zh: '晚上十一点卡住了？直接问，它用课本里的例子给你讲',
        },
        screen: {
          kind: 'canvas',
          host: graceHost,
          id: 'study',
          workspace: { en: 'Bookkeeping course', zh: '会计课' },
          title: { en: 'Chapter 3', zh: '第 3 章' },
          people: [grace],
          blocks: [{ ...studyPoints, w: 6 } as CanvasBlock],
          side: {
            title: jarvis,
            messages: [
              { from: 'me', text: { en: 'Why is prepaid rent an asset? The money is gone.', zh: '预付房租为什么算资产？钱都付出去了。' } },
              {
                from: 'them',
                name: jarvis,
                agent: true,
                text: {
                  en: 'Because you bought something you haven’t used yet: eleven more months in the office. Page 87 does it with $3,600 for a year.',
                  zh: '因为你买到了一样还没用掉的东西：之后十一个月的办公室。第 87 页用一年 3,600 美元的例子讲了这件事。',
                },
              },
            ],
          },
        },
      },
      {
        caption: {
          en: 'Before class, it quizzes you, and explains the ones you miss',
          zh: '上课前它出题考你，做错的再讲一遍',
        },
        screen: {
          kind: 'canvas',
          host: graceHost,
          id: 'study',
          workspace: { en: 'Bookkeeping course', zh: '会计课' },
          title: { en: 'Chapter 3', zh: '第 3 章' },
          people: [grace],
          blocks: [{ ...studyQuiz(true), w: 6 } as CanvasBlock],
        },
      },
    ],
    facts: {
      title: { en: 'What it uses', zh: '用到了什么' },
      rows: [
        {
          label: { en: 'Your material', zh: '你的资料' },
          value: { en: 'Files on your BuckyOS. Long PDFs are read chapter by chapter.', zh: '你 BuckyOS 上的文件，长 PDF 会按章节读。' },
        },
        {
          label: { en: 'The AI model', zh: 'AI 模型' },
          value: {
            en: 'The one you choose in AI Center. When it is a cloud model, the passages it reads for your question go to that provider.',
            zh: '你在 AI Center 里选的模型。如果是云端模型，为回答你的问题读到的段落会发给该服务商。',
          },
        },
      ],
    },
    tryIt: {
      en: 'After installing, put a course PDF in Files, open AI Workspace and ask your Agent for the key points.',
      zh: '装好后，把一份课程 PDF 放进「文件」，打开 AI Workspace，让 Agent 帮你整理要点。',
    },
  },
  {
    slug: 'kid-learning',
    group: 'learning',
    title: { en: 'Keep up with your child’s class, and make the help fit', zh: '跟上孩子的课，辅导也量身定做' },
    short: { en: 'A weekly paper for your child', zh: '孩子的学习周报' },
    summary: {
      en: 'The Agent reads Google Classroom for you, sums up the week, and makes a paper with review, explanations and practice made for your child',
      zh: 'Agent 替你看 Google Classroom，总结这一周，再做一份周报：知识回顾、讲解，还有为孩子定制的练习',
    },
    intro: {
      en: 'Grace’s son Leo is in seventh grade. She signs in to his Google Classroom once, in Agent Browser. Each week the Agent reads what was posted and returned, tells her what needs attention, and puts together a weekly paper for Leo in AI Workspace.',
      zh: 'Grace 的儿子 Leo 上七年级。她在 Agent 浏览器里登录一次 Leo 的 Google Classroom。之后每周，Agent 读一遍老师发了什么、批改了什么，告诉她哪些要留意，再在 AI Workspace 里给 Leo 做一份学习周报。',
    },
    needs: { en: 'Agent Browser and AI Workspace', zh: 'Agent 浏览器与 AI Workspace' },
    preview: {
      en: 'Reading the class and making the weekly paper are still being worked out. The pictures show where it is heading.',
      zh: '读取课堂、生成周报的流程还在打磨，图中展示的是它的方向。',
    },
    poster: leoPaper(false),
    result: {
      title: { en: 'Leo’s weekly paper, with practice made from his own mistakes', zh: 'Leo 的学习周报，练习题就从他自己的错题来' },
      body: {
        en: 'Leo opens it with his own account on the family’s BuckyOS, or Grace prints it to PDF. His grades and mistakes stay on the family’s computer.',
        zh: 'Leo 用自己在家里 BuckyOS 上的账号打开，或者 Grace 把它打印成 PDF。他的成绩和错题都留在家里的电脑上。',
      },
      screen: leoPaper(true),
    },
    steps: [
      {
        caption: {
          en: 'Sign in to your child’s Google Classroom once, in Agent Browser',
          zh: '在 Agent 浏览器里登录一次孩子的 Google Classroom',
        },
        screen: { kind: 'web', url: classroomUrl, chrome: 'agent', page: 'classroom' },
      },
      {
        caption: {
          en: 'Each week, the Agent reads what was posted and what came back graded',
          zh: '每周，Agent 读一遍老师发的内容和批改回来的作业',
        },
        screen: {
          kind: 'web',
          url: classroomUrl,
          chrome: 'agent',
          page: 'classroom',
          agent: { en: 'Reading the returned Unit 4 quiz', zh: '正在读发回的第 4 单元小测' },
        },
      },
      {
        caption: {
          en: 'It tells you what matters this week, and what to do about it',
          zh: '它告诉你这周该留意什么，以及可以怎么做',
        },
        screen: {
          kind: 'phone',
          screen: {
            kind: 'chat',
            title: jarvis,
            subtitle: yourAgent,
            avatar: 'agent',
            messages: [
              {
                from: 'them',
                text: {
                  en: 'Leo’s week: Unit 4 quiz 14/20, and both misses were sign errors when moving a term. Ratio set B is due Friday, not turned in yet. Unit 5 test next Thursday.',
                  zh: 'Leo 这周：第 4 单元小测 14/20，两处丢分都是移项时符号弄错。比例应用题 B 组周五截止，还没交。下周四考第 5 单元。',
                },
                time: '19:30',
              },
              {
                from: 'them',
                text: {
                  en: 'Suggestion: 15 minutes on signs tonight, set B tomorrow. His weekly paper has practice for both.',
                  zh: '建议：今晚花 15 分钟练符号，明天做 B 组。周报里两样都给他准备了练习。',
                },
                time: '19:30',
                memory: { en: 'Leo: mixes up signs when moving terms', zh: 'Leo：移项时容易弄错符号' },
              },
            ],
          },
        },
      },
      {
        caption: {
          en: 'And it makes Leo a weekly paper: a review, the explanation, and practice from his own mistakes',
          zh: '再给 Leo 做一份周报：知识回顾、讲解，还有从他自己的错题改编的练习',
        },
        screen: leoPaper(false),
      },
    ],
    facts: {
      title: { en: 'Who signs in, and where it is kept', zh: '谁来登录，内容放在哪里' },
      rows: [
        {
          label: { en: 'The class', zh: '课堂' },
          value: {
            en: 'You sign in yourself, in Agent Browser, with the account the school gave. The Agent reads with that session.',
            zh: '由你自己在 Agent 浏览器里，用学校给的账号登录，Agent 沿用这个登录状态读取。',
          },
        },
        {
          label: { en: 'Leo’s paper', zh: 'Leo 的周报' },
          value: {
            en: 'A page in AI Workspace on your BuckyOS. Leo opens it with his own account there, or you print it to PDF.',
            zh: '你 BuckyOS 上 AI Workspace 里的一页。Leo 用他在这里的账号打开，或者你打印成 PDF。',
          },
        },
      ],
    },
    tryIt: {
      en: 'After installing, open Agent Browser and sign in to the class site, then ask your Agent in Message Hub what happened this week.',
      zh: '装好后，打开 Agent 浏览器登录课堂网站，再到 Message Hub 里问 Agent 这周发生了什么。',
    },
  },
  {
    slug: 'personal-server',
    group: 'more',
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
    group: 'more',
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
    slug: 'agent-website',
    group: 'more',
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
    group: 'more',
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
          title: jarvis,
          subtitle: yourAgent,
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
          title: jarvis,
          subtitle: yourAgent,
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
    group: 'more',
    title: { en: 'Can’t read a website, and can’t fill it in? Let your Agent help', zh: '遇到看不懂、又难填的网站，让 Agent 搭把手' },
    short: { en: 'Agent helps with forms', zh: '让 Agent 代填表单' },
    summary: {
      en: 'Tell your Agent what you need done on the site, in your own words. When it needs something, it asks you',
      zh: '用自己的话告诉 Agent 要在这个网站上办什么，缺什么信息它会来问你',
    },
    intro: {
      en: 'In another country and need something done on a local website? The language is unfamiliar, there are forms to fill in, and the site may not work on a phone. Open it in Agent Browser and tell your Agent what you need. You stay where you are comfortable and answer the occasional question.',
      zh: '人在国外，要在当地网站上办一件事？语言看不懂，表单一大堆，网站可能还不适合手机。用 Agent 浏览器打开它，告诉 Agent 你要办什么。你待在自己熟悉的地方，偶尔回答一个问题就好。',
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
          en: 'Tap the Agent beside the address bar and write what you need, in your own language',
          zh: '点地址栏旁的 Agent，用你熟悉的语言写下要办的事',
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
            title: jarvis,
            subtitle: { en: 'Residence certificate request', zh: '住民票申请' },
            avatar: 'agent',
            notice: {
              app: 'Message Hub',
              text: { en: 'Jarvis: The form asks when you moved in', zh: 'Jarvis：表单要填迁入日期' },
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
    tryIt: {
      en: 'After installing, open the site in Agent Browser, tap the Agent beside the address bar and say what you need.',
      zh: '装好后，在 Agent 浏览器里打开网站，点地址栏旁的 Agent，说出你要办的事。',
    },
  },
]

export const scenarioBySlug = (slug: string) => scenarios.find((s) => s.slug === slug)

/** Rough length of the walk-through, shown on the play button until a real video exists. */
export const walkthroughSeconds = (s: Scenario) => (s.steps.length + 1 + (s.coda ? 1 : 0)) * 6

/** The scenarios of one home-page group, in order. */
export const scenariosIn = (group: GroupId) => scenarios.filter((s) => s.group === group)
