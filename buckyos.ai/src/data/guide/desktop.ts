import type { Chapter } from './types'

// Chapter 1: BuckyOS Desktop turns your computer into a web server. The smooth install and activation, opening it
// from a phone right away, and reaching every file on the computer.

export const desktop: Chapter = {
  id: 'desktop',
  title: { en: 'BuckyOS Desktop: your computer becomes a web server', zh: 'BuckyOS Desktop：把你的电脑变成 Web Server' },
  short: { en: 'BuckyOS Desktop', zh: 'BuckyOS Desktop' },
  lead: {
    en: 'Install it on the Windows PC or Mac you already have. Ten minutes later you can open that computer from your phone, anywhere.',
    zh: '装在你已有的 Windows 电脑或 Mac 上。十分钟后，你在任何地方都能用手机打开这台电脑。',
  },
  slides: [
    {
      id: 'install',
      title: { en: 'Download and install', zh: '下载并安装' },
      body: [
        {
          en: 'Download the installer for your computer from buckyos.ai and open it. It checks the computer, copies its files and starts BuckyOS on its own.',
          zh: '在 buckyos.ai 下载对应系统的安装包，双击打开。安装程序会自己检查电脑、复制文件、启动 BuckyOS。',
        },
        {
          en: 'When it is done, your browser opens the activation page by itself.',
          zh: '装完以后，浏览器会自动打开激活页。',
        },
      ],
      visual: { scene: 'desktop.install', crop: [470, 214, 520, 380] },
      marks: [
        {
          t: 'dl',
          label: { en: 'Pick your system', zh: '选你的系统' },
          text: { en: '64-bit Windows 10 or 11, or a Mac with Apple silicon.', zh: '64 位的 Windows 10 或 11，或者搭载 Apple 芯片的 Mac。' },
          side: 'bottom',
        },
        {
          t: 'steps',
          label: { en: 'It installs itself', zh: '自动完成' },
          text: { en: 'Nothing to choose along the way.', zh: '中间没有需要你选择的东西。' },
          side: 'left',
        },
        {
          t: 'open',
          label: { en: 'Activation page opens', zh: '自动打开激活页' },
          text: { en: 'If it does not, open 127.0.0.1:3182 in a browser on this computer.', zh: '如果没有弹出来，在这台电脑的浏览器里打开 127.0.0.1:3182。' },
          side: 'bottom',
        },
      ],
    },
    {
      id: 'activate',
      title: { en: 'Activate: your name becomes your address', zh: '激活：你的名字就是你的网址' },
      body: [
        {
          en: 'The activation page walks you through four steps. For access, keep the suggested SN relay: you do not have to touch your router.',
          zh: '激活页一共四步。接入方式选默认的「SN 中转」就行，不用动路由器。',
        },
        {
          en: 'In the account step you get a recovery phrase, pick a username, enter your invitation code and set an admin password.',
          zh: '在账号这一步，你会拿到一组助记词，再取一个用户名、填邀请码、设置管理密码。',
        },
      ],
      note: {
        en: 'The 12 words are the only way to recover your account. Write them on paper and keep them somewhere safe.',
        zh: '这 12 个助记词是找回账号的唯一凭据。请抄在纸上，放在安全的地方。',
      },
      visual: { scene: 'desktop.activate', crop: [520, 150, 470, 470] },
      marks: [
        {
          t: 'stepper',
          label: { en: 'Four steps', zh: '一共四步' },
          text: { en: 'Access, account, domain, then activate.', zh: '接入方式、账号、域名，最后确认激活。' },
          side: 'bottom',
        },
        {
          t: 'phrase',
          label: { en: 'Write these down', zh: '抄下助记词' },
          text: { en: 'You will be asked to type two of the words back.', zh: '下一步会请你填回其中两个词，确认你抄对了。' },
          side: 'left',
        },
        {
          t: 'name',
          label: { en: 'Name = address', zh: '用户名就是网址' },
          text: { en: 'alice becomes alice.web3.buckyos.ai. You can use your own domain instead.', zh: 'alice 就成了 alice.web3.buckyos.ai。也可以换成你自己的域名。' },
          side: 'right',
        },
        {
          t: 'invite',
          label: { en: 'Invitation code', zh: '邀请码' },
          text: { en: 'From a friend, or apply for one in Plaza.', zh: '找朋友要一个，或者在广场申请。' },
          side: 'right',
        },
        {
          t: 'pwd',
          label: { en: 'Admin password', zh: '管理密码' },
          text: { en: 'You sign in with this, from any device.', zh: '以后在任何设备上登录都用它。' },
          side: 'right',
        },
      ],
    },
    {
      id: 'phone',
      title: { en: 'Open it on your phone right away', zh: '装好就能用手机打开' },
      body: [
        {
          en: 'When activation finishes you get your address and a QR code. Scan it with your phone and sign in: what you see is this computer’s desktop.',
          zh: '激活完成后，页面上有你的网址和一个二维码。用手机扫一下、登录，看到的就是这台电脑的桌面。',
        },
        {
          en: 'The address works from anywhere, on mobile data too, not only at home.',
          zh: '这个网址在哪里都能打开，用手机流量也行，不只是在家里。',
        },
      ],
      note: { en: 'The first start takes about two minutes.', zh: '第一次启动大约需要 2 分钟。' },
      visual: { scene: 'desktop.ready', crop: [720, 0, 320, 650] },
      marks: [
        {
          t: 'addr',
          label: { en: 'Your address', zh: '你的网址' },
          text: { en: 'Bookmark it, or add it to your phone’s home screen.', zh: '存成书签，或者添加到手机主屏幕。' },
          side: 'right',
        },
        {
          t: 'qr',
          label: { en: 'Scan with your phone', zh: '用手机扫码' },
          side: 'right',
        },
        {
          t: 'phone',
          label: { en: 'This computer, in your hand', zh: '手里的就是这台电脑' },
          text: { en: 'The same apps as on the computer: Files, MessageHub, AI Workspace and the rest.', zh: '和电脑上一样的应用：文件、MessageHub、AI 工作区……' },
          side: 'left',
        },
      ],
    },
    {
      id: 'files',
      title: { en: 'Every file on the computer, from your phone', zh: '在手机上翻电脑里的所有文件' },
      body: [
        {
          en: 'Open Files: the folders are the ones on your computer. Photos and videos open right in the browser, without downloading them first.',
          zh: '打开「文件」，里面就是你电脑上的文件夹。照片和视频直接在浏览器里看，不用先下载。',
        },
        {
          en: 'Going the other way, upload from your phone and the file lands on the computer.',
          zh: '反过来，在手机上点「上传」，文件就存到了电脑里。',
        },
      ],
      visual: { scene: 'desktop.files', crop: [180, 0, 310, 650] },
      marks: [
        {
          t: 'list',
          label: { en: 'Your computer’s folders', zh: '电脑上的文件夹' },
          side: 'left',
        },
        {
          t: 'upload',
          label: { en: 'Upload from the phone', zh: '从手机上传' },
          text: { en: 'Photos you take can go straight onto your own disk.', zh: '刚拍的照片可以直接存进自己的硬盘。' },
          side: 'top',
        },
        {
          t: 'preview',
          label: { en: 'Open it in place', zh: '点开就看' },
          text: { en: 'Photos, videos, PDFs and documents preview in the browser.', zh: '照片、视频、PDF 和文档都能在浏览器里直接预览。' },
          side: 'right',
        },
      ],
    },
    {
      id: 'share-link',
      title: { en: 'Send a link instead of an attachment', zh: '发一个链接，代替发附件' },
      body: [
        {
          en: 'Pick a file or folder and choose Share. Decide who can open it and for how long, then copy the link.',
          zh: '选中一个文件或文件夹，点「分享」。决定谁能打开、能打开多久，然后复制链接。',
        },
        {
          en: 'Your friend opens it in any browser, with no app and no account. The files never leave your computer.',
          zh: '朋友用任何浏览器都能打开，不用装 App，也不用注册。文件从头到尾都在你的电脑上。',
        },
      ],
      visual: { scene: 'desktop.share', crop: [600, 120, 420, 470] },
      marks: [
        { t: 'pick', label: { en: 'Pick what to share', zh: '选中要分享的' }, side: 'bottom' },
        {
          t: 'access',
          label: { en: 'Who can open it', zh: '谁能打开' },
          text: { en: 'Anyone with the link, or only those who also have the password.', zh: '拿到链接的人都能打开，或者还要再输一个密码。' },
          side: 'left',
        },
        {
          t: 'expiry',
          label: { en: 'For how long', zh: '能打开多久' },
          text: { en: '1, 7 or 30 days, or until you turn it off.', zh: '1 天、7 天、30 天，或者一直有效，直到你关掉。' },
          side: 'left',
        },
        { t: 'link', label: { en: 'Copy and send', zh: '复制发出去' }, side: 'left' },
      ],
    },
    {
      id: 'app',
      title: { en: 'Add the BuckyOS app to your phone', zh: '再给手机装上 BuckyOS App' },
      body: [
        {
          en: 'The browser is enough to get started. The app adds notifications, so a reply or a reminder from your Agent reaches you like any other message.',
          zh: '用浏览器已经够上手了。装上 App 多了推送通知，Agent 的回复和提醒会像普通消息一样弹出来。',
        },
        {
          en: 'The ＋ button is a shortcut for the things you do most: send a message, post, jot a note, upload a photo.',
          zh: '右下角的 ＋ 是常用操作的快捷入口：发消息、发帖子、记笔记、传照片。',
        },
      ],
      note: {
        en: 'Android: download the APK from the Download page. iPhone: coming after the App Store listing.',
        zh: 'Android 版在下载页直接下载 APK；iPhone 版要等 App Store 上架。',
      },
      visual: { scene: 'desktop.app', crop: [180, 0, 310, 650] },
      marks: [
        {
          t: 'notice',
          label: { en: 'Notifications', zh: '推送通知' },
          text: { en: 'Replies and reminders from your Agent, messages from friends.', zh: 'Agent 的回复和提醒、朋友的消息。' },
          side: 'right',
        },
        {
          t: 'tabs',
          label: { en: 'Four tabs', zh: '四个标签页' },
          text: { en: 'Your desktop, messages, the HomeStation feed and settings.', zh: '你的桌面、消息、HomeStation 动态和设置。' },
          side: 'right',
        },
        { t: 'plus', label: { en: 'Quick ＋ menu', zh: '＋ 快捷菜单' }, side: 'left' },
      ],
    },
  ],
}
