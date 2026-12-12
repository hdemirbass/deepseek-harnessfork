/** Imported fallback SVG visuals for every shipped persona and mood. */
import type { SpriteAssets } from '../characters.ts'
import adaExplaining from './assets/characters/sprites/ada-explaining.svg'
import adaHappy from './assets/characters/sprites/ada-happy.svg'
import adaSurprised from './assets/characters/sprites/ada-surprised.svg'
import adaThinking from './assets/characters/sprites/ada-thinking.svg'
import linaExplaining from './assets/characters/sprites/lina-explaining.svg'
import linaHappy from './assets/characters/sprites/lina-happy.svg'
import linaSurprised from './assets/characters/sprites/lina-surprised.svg'
import linaThinking from './assets/characters/sprites/lina-thinking.svg'
import mertExplaining from './assets/characters/sprites/mert-explaining.svg'
import mertHappy from './assets/characters/sprites/mert-happy.svg'
import mertSurprised from './assets/characters/sprites/mert-surprised.svg'
import mertThinking from './assets/characters/sprites/mert-thinking.svg'

export const CHARACTER_FALLBACK_SPRITES: SpriteAssets = {
  ada: { happy: adaHappy, thinking: adaThinking, explaining: adaExplaining, surprised: adaSurprised },
  lina: { happy: linaHappy, thinking: linaThinking, explaining: linaExplaining, surprised: linaSurprised },
  mert: { happy: mertHappy, thinking: mertThinking, explaining: mertExplaining, surprised: mertSurprised },
}
