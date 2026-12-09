import type { Text } from '../../i18n'
import type { Screen } from '../screens'

// The angel-user guide (/guide/): chapters of slides, read one slide at a time like a deck. Each slide is one thing
// you can try, one picture and a few numbered callouts on that picture.

/** A rectangle in the picture's own pixels: x, y, width, height. */
export type Box = [number, number, number, number]

/**
 * The picture on a slide. A drawn scene (src/components/guide/scenes) or a drawn product view from the scenario
 * pages is laid out at a fixed size (1040 × 650 unless `w`/`h` say otherwise) and scaled to fit, so the callouts
 * stay on what they point at. A real screenshot replaces it with `image`; give its pixel size so callouts with a
 * `box` line up.
 */
export type Visual = (
  | { scene: string }
  | { screen: Screen }
  | { image: string; alt: Text }
) & {
  w?: number
  h?: number
  /** The part to show on a narrow screen (a phone inside a wide picture), in the picture's pixels. */
  crop?: Box
}

/** A numbered callout on the picture, explained again in the list beside it. */
export interface Mark {
  /** The element in the scene it points at: `data-t="<t>"`. */
  t?: string
  /** Or a rectangle in the picture's pixels, for screenshots. */
  box?: Box
  /** Short text shown on the picture. */
  label: Text
  /** The longer explanation in the list; the label is used when there is none. */
  text?: Text
  /** Which side of the highlighted area the label goes. Default right. */
  side?: 'right' | 'left' | 'top' | 'bottom'
}

export interface Slide {
  id: string
  title: Text
  /** One or two short paragraphs. */
  body: Text[]
  /** Things to say to the Agent, shown as quotes to copy. */
  say?: Text[]
  /** A small note under the list: what it needs, what does not work yet. */
  note?: Text
  /** A warning shown in red under the body, for what cannot be undone (losing the recovery phrase). */
  warn?: Text
  /** Small print at the very end, with an optional link to read further. */
  fine?: { text: Text; link?: { label: Text; url: string } }
  /** Marks a capability that is still being finished. */
  preview?: boolean
  visual: Visual
  marks?: Mark[]
}

export interface Chapter {
  id: string
  title: Text
  /** Name in the table of contents. */
  short: Text
  /** One sentence under the chapter title on its first slide and in the contents. */
  lead: Text
  slides: Slide[]
}
