/** Lightweight assistant mood-tag parsing for character sprite switching. */
import { isTutorMood as isMoodValue } from './mood-values.ts'

const MOOD_TAG = /\[mood:([a-z]+)\]/gi

/** Visible reply text plus the last mood declared inside it. */
export interface ParsedAssistantReply {
  readonly text: string
  readonly mood?: import('./characters.ts').TutorMood
}

/** Strip every `[mood:…]` tag from visible text and keep the final valid mood. */
export function parseMoodTags(text: string): ParsedAssistantReply {
  let mood: import('./characters.ts').TutorMood | undefined
  const stripped = text.replace(MOOD_TAG, (_match, value: string) => {
    const candidate = value.toLowerCase()
    if (isMoodValue(candidate)) mood = candidate
    return ''
  })
  const visible = stripped
    .replace(/[ \t]+/g, ' ')
    .replace(/[ \t]*\n[ \t]*/g, '\n')
    .replace(/\n{3,}/g, '\n\n')
    .trim()
  return mood === undefined ? { text: visible } : { text: visible, mood }
}
