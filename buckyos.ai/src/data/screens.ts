import type { Copy } from '../i18n'

// What the coded product views draw (src/components/previews). Real screenshots and recordings replace them one by
// one: a step with `image` shows that file instead of its `screen`.

export type FileKind = 'folder' | 'image' | 'pdf' | 'doc' | 'sheet' | 'video' | 'audio'

export interface FileItem {
  name: Copy
  kind: FileKind
  /** Size or item count. */
  meta?: Copy
  modified?: Copy
  /** Which drawn photo to use for an image thumbnail. */
  photo?: 'temple' | 'coast' | 'family' | 'city'
}

export interface Message {
  from: 'me' | 'them'
  name?: Copy
  text: Copy
  time?: string
  /** A link preview card under the text. */
  card?: { title: Copy; url: string }
}

export interface DocBlock {
  type: 'h' | 'p' | 'li' | 'todo' | 'done'
  text: Copy
  /** The collaborator whose cursor sits at the end of this block. */
  cursor?: string
  /** Highlight as just written by this collaborator. */
  by?: string
}

export interface Person {
  id: string
  name: string
  /** One of the Desktop app colors, so avatars match the product. */
  color: 'blue' | 'green' | 'amber' | 'red' | 'violet' | 'slate'
}

export type Screen =
  | {
      kind: 'os-folder'
      os: 'windows' | 'mac'
      folder: Copy
      items: FileItem[]
      selected?: number
    }
  | {
      kind: 'files'
      host: string
      device: Copy
      crumbs: Copy[]
      items: FileItem[]
      selected?: number
      /** Show the selected file in the preview pane. */
      preview?: boolean
      places?: 'personal' | 'team'
    }
  | {
      kind: 'doc'
      /** Zone address shown in the address bar; Alice's by default. */
      host?: string
      title: Copy
      blocks: DocBlock[]
      people: Person[]
      share?: boolean
      saved: Copy
      workspace: Copy
    }
  | {
      kind: 'chat'
      /** Other conversations in the list beside it, on wide screens. */
      list?: { name: Copy; kind: 'agent' | 'person' | 'group'; preview: Copy }[]
      title: Copy
      subtitle?: Copy
      avatar: 'agent' | 'person' | 'group'
      messages: Message[]
      draft?: Copy
      /** A system notification shown over the top of the screen. */
      notice?: { app: Copy; text: Copy }
    }
  | {
      kind: 'web'
      url: string
      chrome: 'plain' | 'agent'
      page: 'trip' | 'login-wall' | 'publish' | 'mail-signin' | 'inbox' | 'jp-form' | 'jp-handoff' | 'jp-filling' | 'reflow'
      /** Agent Browser status line, when the Agent is working in the page. */
      agent?: Copy
    }
  | { kind: 'desktop'; host: string; device: Copy; apps: ('messagehub' | 'files' | 'aiworkspace' | 'agentbrowser' | 'settings' | 'aicenter')[] }
  | { kind: 'bills' }
  | { kind: 'install'; os: 'windows' | 'mac'; stage: 'download' | 'setup' | 'activate' | 'open' }
  | { kind: 'phone'; screen: Screen }
