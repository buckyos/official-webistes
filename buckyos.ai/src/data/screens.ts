import type { Copy } from '../i18n'

// What the coded product views draw (src/components/previews). Real screenshots and recordings replace them one by
// one: a step with `image` shows that file instead of its `screen`.

export type FileKind = 'folder' | 'image' | 'pdf' | 'doc' | 'sheet' | 'video' | 'audio'

/** The drawn stand-ins for the user's own photos (Photo.astro). */
export type PhotoName = 'temple' | 'coast' | 'family' | 'city' | 'torii' | 'bamboo' | 'ramen'

export interface FileItem {
  name: Copy
  kind: FileKind
  /** Size or item count. */
  meta?: Copy
  modified?: Copy
  /** Which drawn photo to use for an image thumbnail. */
  photo?: PhotoName
}

export interface Message {
  from: 'me' | 'them'
  name?: Copy
  text: Copy
  time?: string
  /** The sender is an Agent: drawn with the Agent mark and its badge in a group. */
  agent?: boolean
  /** The sender's avatar color in a group, to match the same person elsewhere. */
  color?: Person['color']
  /** A line from the conversation itself ("Priya joined"), centred, not a bubble. */
  system?: boolean
  /** A preview card under the text: a web link (default), a file on your computer, a workspace, or a quote to confirm. */
  card?: { title: Copy; url: Copy; kind?: 'link' | 'file' | 'workspace' | 'quote' }
  /** What the Agent wrote down as a memory, shown as a small chip under the bubble. */
  memory?: Copy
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

/** A block on an AI Workspace canvas (CanvasScreen). `w` is how many of the canvas's six columns it spans. */
export type CanvasBlock = { w?: 1 | 2 | 3 | 4 | 5 | 6; title?: Copy; icon?: string; hot?: boolean } & (
  | { type: 'day'; items: { time?: string; text: Copy; nav?: boolean; booked?: boolean }[] }
  | { type: 'points'; items: { text: Copy; ref?: Copy }[] }
  | { type: 'photos'; photos: PhotoName[]; more?: number; by?: Person[]; upload?: boolean }
  | { type: 'video'; photos: PhotoName[]; length: string; caption?: Copy }
  | { type: 'table'; head: Copy[]; rows: Copy[][]; hotRow?: number }
  | { type: 'quiz'; items: { q: Copy; a?: Copy; mark?: 'right' | 'wrong' }[]; note?: Copy }
  | { type: 'tool'; fields: { label: Copy; value: Copy }[]; total: { label: Copy; value: Copy }; action: Copy }
  | { type: 'code'; lines: string[] }
  | { type: 'ink'; lines: Copy[] }
  | { type: 'note'; text: Copy }
)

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
      /** A group extension's panel beside the conversation (a self-hosted group's own page), on wide screens. */
      panel?: { title: Copy; rows: { label: Copy; value: Copy }[]; action?: Copy; status?: Copy }
    }
  | {
      kind: 'web'
      url: string
      chrome: 'plain' | 'agent'
      page:
        | 'trip'
        | 'login-wall'
        | 'publish'
        | 'mail-signin'
        | 'inbox'
        | 'jp-form'
        | 'jp-handoff'
        | 'jp-filling'
        | 'jp-reserve'
        | 'classroom'
      /** Agent Browser status line, when the Agent is working in the page. */
      agent?: Copy
    }
  | {
      kind: 'canvas'
      /** Zone address of the workspace; Alice's by default. */
      host?: string
      /** The workspace's own origin is `aiws-<id>.<zone>`. */
      id?: string
      /** The workspace, then the canvas, as in the workspace's top bar. */
      workspace: Copy
      title: Copy
      people?: Person[]
      blocks: CanvasBlock[]
      /** The "Talk to your Agent" pane beside the canvas, on wide screens. */
      side?: { title: Copy; messages: Message[] }
      /** A paper-like page (a learning paper, a pictorial) instead of the dotted board. */
      paper?: { masthead: Copy; issue: Copy }
    }
  | { kind: 'choice' }
  | {
      kind: 'desktop'
      host: string
      device: Copy
      apps: ('messagehub' | 'files' | 'aiworkspace' | 'agentbrowser' | 'settings' | 'aicenter' | 'homestation')[]
      /** The Desktop's clock and sticky-note widgets, under the status card. */
      widgets?: { clock: { time: string; day: Copy }; note?: Copy }
    }
  | { kind: 'bills' }
  | { kind: 'install'; os: 'windows' | 'mac'; stage: 'download' | 'setup' | 'activate' | 'open' }
  | { kind: 'phone'; screen: Screen }
