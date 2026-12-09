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
        {
          en: 'The username becomes your DID, did:bns:alice. It is recorded in a public smart contract and controlled by the key made from your recovery phrase. It is not an account on some company’s server, so no company can close it or take it back.',
          zh: '用户名会成为你的 DID：did:bns:alice。它记在公开的智能合约里，由助记词生成的那把私钥控制。它不是哪家公司服务器上的一个账号，所以也没有哪家公司能封掉或收回它。',
        },
      ],
      warn: {
        en: 'The 12-word recovery phrase is that key. If you lose it, nobody can recover your identity or your name, not even us. Write it on paper, keep it somewhere safe and never send it to anyone.',
        zh: '这 12 个助记词就是那把私钥。助记词丢了，你的身份和名字谁也找不回来，我们也不行。请抄在纸上、放在安全的地方，不要发给任何人。',
      },
      fine: {
        text: {
          en: 'While BuckyOS is in testing, names are kept in a test contract. Names registered through SN are published by SN on your behalf, with a permission recorded on chain that the name’s owner can revoke.',
          zh: '测试阶段，名字记在测试合约里。通过 SN 注册的名字由 SN 代为发布文档，这项授权记在链上，名字的持有者可以撤销。',
        },
        link: { label: { en: 'The contract’s source code', zh: '合约的开源代码' }, url: 'https://github.com/buckyos/cyfs-gateway/tree/main/src/apps/bns' },
      },
      visual: { scene: 'desktop.activate', crop: [60, 150, 470, 390] },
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
          text: {
            en: 'Lost means gone for good. You will be asked to type two of the words back.',
            zh: '丢了就再也找不回来。下一步会请你填回其中两个词，确认你抄对了。',
          },
          side: 'left',
        },
        {
          t: 'name',
          label: { en: 'Name = DID = address', zh: '用户名 = DID = 网址' },
          text: {
            en: 'alice is did:bns:alice, and browsers reach it at alice.web3.buckyos.ai. You can use your own domain instead.',
            zh: 'alice 就是 did:bns:alice，浏览器里的网址是 alice.web3.buckyos.ai。也可以换成你自己的域名。',
          },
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
      title: { en: 'Open it on your phone', zh: '装好就能用手机打开' },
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
          en: 'Open Files. My files is a folder BuckyOS keeps on the computer itself, in its own data folder (home/alice), so the phone and the computer see the same files. Photos and videos open right in the browser.',
          zh: '打开「文件」。「我的文件」是 BuckyOS 在这台电脑上保管的文件夹，放在它自己的数据目录里（home/alice），所以手机和电脑看到的是同一批文件。照片和视频直接在浏览器里看。',
        },
        {
          en: 'Folders you already have, like Pictures on the computer or a share on your NAS, do not need copying: mount them and they appear in Files, while the files stay where they are.',
          zh: '已经在别处的文件夹，比如电脑上原来的「图片」、NAS 上的共享目录，不用搬：挂载一下就出现在「文件」里，文件还留在原处。',
        },
        {
          en: 'To look through the whole computer just this once, unlock This computer with your password. It stays open for 30 minutes, or until you close the window.',
          zh: '想临时翻一翻整台电脑，就用密码解锁「这台电脑」。解锁 30 分钟内有效，关掉窗口就失效。',
        },
      ],
      note: {
        en: 'Only the owner can mount a folder of this computer. Unlocking This computer is in BuckyOS Lite for now; with the edition on the Download page, mount the folders you need.',
        zh: '只有 Zone 的主人能挂载这台电脑上的文件夹。「这台电脑」的临时解锁目前只在 BuckyOS Lite 版里有；下载页的版本请用挂载。',
      },
      visual: { scene: 'desktop.files', crop: [230, 0, 310, 650] },
      marks: [
        {
          t: 'path',
          label: { en: 'Where they live', zh: '文件放在哪' },
          text: {
            en: 'My files is home/alice in BuckyOS’s data folder on the computer. Uploads from the phone land here.',
            zh: '「我的文件」就是电脑上 BuckyOS 数据目录里的 home/alice。手机上传的文件也存到这里。',
          },
          side: 'left',
        },
        {
          t: 'mount',
          label: { en: 'Mounts', zh: '挂载' },
          text: {
            en: 'A folder on this computer or a network share, shown in Files. Nothing is copied.',
            zh: '电脑上的文件夹或网络共享目录，显示在「文件」里，不复制任何东西。',
          },
          side: 'left',
        },
        {
          t: 'unlock',
          label: { en: 'Unlock, just once', zh: '临时解锁' },
          text: {
            en: 'Confirm your password to see every folder; it locks again after 30 minutes.',
            zh: '确认密码后能看到所有目录，30 分钟后自动重新上锁。',
          },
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
          side: 'top',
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
          en: 'There is no size limit and nothing to upload first. The link points at your own computer, which sends the files when your friend opens it, so a 3 GB folder of trip videos is ready the moment you copy the link.',
          zh: '没有大小限制，也不用先上传。链接指向的就是你自己的电脑，朋友打开时由它直接发送，所以 3 GB 的旅行视频，复制好链接就能发。',
        },
        {
          en: 'Your friend opens it in any browser, with no app and no account. The files never leave your computer.',
          zh: '朋友用任何浏览器都能打开，不用装 App，也不用注册。文件从头到尾都在你的电脑上。',
        },
      ],
      note: {
        en: 'Your friend downloads from your computer, so keep it on, and the speed follows your home connection’s upload speed (through the SN relay, if you use it).',
        zh: '朋友是从你的电脑下载的：电脑要开着，速度取决于你家宽带的上行速度（用 SN 中转时还要经过中转）。',
      },
      visual: { scene: 'desktop.share', crop: [600, 120, 420, 470] },
      marks: [
        { t: 'pick', label: { en: 'Pick what to share', zh: '选中要分享的' }, side: 'top' },
        {
          t: 'size',
          label: { en: 'No upload, any size', zh: '不上传，不限大小' },
          text: { en: '3.2 GB, shared in a second: it stays on your computer.', zh: '3.2 GB，一秒就分享好：文件一直在你的电脑上。' },
          side: 'left',
        },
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
