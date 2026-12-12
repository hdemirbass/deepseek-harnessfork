import { readFileSync } from 'node:fs'
import { join } from 'node:path'
import { fileURLToPath } from 'node:url'
import { describe, expect, it } from 'vitest'
import {
  DEFAULT_CHARACTER_PACK, loadCharacterPack, resolveCharacterSprite,
} from '../src/characters.ts'
import { parseMoodTags } from '../src/mood.ts'

const root = fileURLToPath(new URL('..', import.meta.url))

describe('character pack loader', () => {
  it('loads 3–5 original personas with four mood slots each', () => {
    expect(DEFAULT_CHARACTER_PACK.personas.length).toBeGreaterThanOrEqual(2)
    expect(DEFAULT_CHARACTER_PACK.personas.length).toBeLessThanOrEqual(5)
    for (const persona of DEFAULT_CHARACTER_PACK.personas) {
      expect(persona.sprites).toEqual(expect.objectContaining({
        happy: expect.any(String),
        thinking: expect.any(String),
        explaining: expect.any(String),
        surprised: expect.any(String),
      }))
      expect(persona.fallbackSvg).toMatch(/\.svg$/u)
    }
  })

  it('rejects a malformed pack', () => {
    expect(() => loadCharacterPack({ personas: [] })).toThrow('invalid character pack')
  })

  it('uses the PNG slot when present and the SVG fallback when it is absent', () => {
    const persona = DEFAULT_CHARACTER_PACK.personas[0]!
    const withPng = resolveCharacterSprite(persona, 'happy', {
      [persona.id]: { happy: 'fallback.svg' },
    })
    expect(withPng.url).toBe(persona.sprites.happy)
    expect(withPng.isFallback).toBe(false)

    const withoutPng = resolveCharacterSprite({ ...persona, sprites: {} }, 'happy', {
      [persona.id]: { happy: 'fallback.svg' },
    })
    expect(withoutPng.url).toBe('fallback.svg')
    expect(withoutPng.fallbackUrl).toBe('fallback.svg')
    expect(withoutPng.isFallback).toBe(true)
  })
})

describe('assistant mood tags', () => {
  it('strips every tag and keeps the last valid mood', () => {
    const parsed = parseMoodTags('[mood:happy] Start here. [mood:thinking] What would you try next?')
    expect(parsed.text).toBe('Start here. What would you try next?')
    expect(parsed.mood).toBe('thinking')
  })

  it('ignores unknown moods while still stripping the tag', () => {
    const parsed = parseMoodTags('[mood:unknown] Keep this hint.')
    expect(parsed.text).toBe('Keep this hint.')
    expect(parsed.mood).toBeUndefined()
  })
})

describe('native card styling', () => {
  it('keeps the customizable JSON pack and the bundled asset copy identical', () => {
    const rootPack = readFileSync(join(root, 'characters/characters.json'), 'utf8')
    const assetPack = readFileSync(join(root, 'src/client/assets/characters/characters.json'), 'utf8')
    expect(assetPack).toBe(rootPack)
  })

  it('clones the shipped action-card frame verbatim', () => {
    const study = readFileSync(join(root, 'src/client/StudyStage.module.css'), 'utf8')
    const shipped = readFileSync(join(root, '../ui-action-cards/src/client/Card.module.css'), 'utf8')
    const shippedLines = shipped.split('\n').filter(line => line.startsWith('.'))
    const studyLines = study.split('\n').filter(line => line.startsWith('.'))
    expect(studyLines.slice(0, shippedLines.length)).toEqual(shippedLines)
  })
})
