import type { Text } from '../i18n'

// What the download page and the setup guide link to. File names follow buckyos-pack-installer's
// `package_filename` (buckyos-<platform>-<arch>-<version>.<ext>). Until a release is published at a fixed URL, every
// desktop link goes to the GitHub release page. An empty `href` means "not available yet": the page says so instead
// of showing a dead button. Confirm URLs, versions and requirements before launch (PRD "下载与站点对接").

export interface Package {
  label: Text
  file: string
  size: string
  href: string
  requirements: Text
}

const release = 'https://github.com/buckyos/buckyos/releases/latest'
export const version = '0.7.0'

export const downloads = {
  windows: {
    label: { en: 'Download for Windows', zh: '下载 Windows 版' },
    file: `buckyos-windows-amd64-${version}.exe`,
    size: '',
    href: release,
    requirements: { en: 'Windows 10 or 11, 64-bit', zh: 'Windows 10 或 11，64 位' },
  } satisfies Package,
  mac: {
    label: { en: 'Download for Mac', zh: '下载 Mac 版' },
    file: `buckyos-macos-arm64-${version}.pkg`,
    size: '',
    href: release,
    requirements: { en: 'macOS on Apple silicon', zh: '搭载 Apple 芯片的 Mac' },
  } satisfies Package,
  android: {
    label: { en: 'Download the APK', zh: '下载 APK' },
    file: `buckyos-android-${version}.apk`,
    size: '',
    href: release,
    requirements: { en: 'Android 10 or later', zh: 'Android 10 及以上' },
    /** Google Play listing, once published. */
    store: '',
  },
  ios: {
    /** App Store listing, once published. */
    store: '',
  },
  // Released separately from BuckyOS (design/arch/agent_daemon.md in the buckyos repo): the moving
  // `agent-daemon-latest` pre-release holds the newest build for every platform.
  agentDaemon: {
    label: { en: 'Agent Node Daemon', zh: 'Agent Node Daemon' },
    href: 'https://github.com/buckyos/buckyos/releases/tag/agent-daemon-latest',
    platforms: {
      en: 'Windows (x64, ARM64), macOS (Apple silicon, Intel), Linux (x86-64, ARM64)',
      zh: 'Windows（x64、ARM64）、macOS（Apple 芯片、Intel）、Linux（x86-64、ARM64）',
    },
  },
}
