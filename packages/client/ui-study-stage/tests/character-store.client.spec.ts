// @vitest-environment jsdom
import { afterEach, describe, expect, it, vi } from 'vitest'
import {
  DEFAULT_CHARACTER, readCharacterLibrary, saveCharacterLibrary, subscribeCharacterLibrary,
} from '../src/client/character-store.ts'

afterEach(() => { localStorage.clear() })

describe('offline character library', () => {
  it('starts with a neutral Study Guide and no placeholder personas', () => {
    expect(DEFAULT_CHARACTER.id).toBe('study-guide')
    expect(readCharacterLibrary()).toMatchObject({ selectedId: 'study-guide', characters: [DEFAULT_CHARACTER] })
  })

  it('stores custom characters and the active Single/Dual choices under characters/', () => {
    const custom = { ...DEFAULT_CHARACTER, id: 'character-test', name: 'Curious guide', bio: 'A gentle questioner.' }
    const library = { characters: [DEFAULT_CHARACTER, custom], selectedId: custom.id, dualIds: [DEFAULT_CHARACTER.id, custom.id] as const }
    saveCharacterLibrary(library)
    expect(localStorage.getItem('characters/library.v1')).toBeTruthy()
    expect(readCharacterLibrary()).toEqual(library)
  })

  it('notifies header, stage, and voice surfaces after changes', () => {
    const listener = vi.fn()
    const unsubscribe = subscribeCharacterLibrary(listener)
    saveCharacterLibrary(readCharacterLibrary())
    expect(listener).toHaveBeenCalledOnce()
    unsubscribe()
  })

  it('falls back safely when app data is malformed', () => {
    localStorage.setItem('characters/library.v1', '{broken')
    expect(readCharacterLibrary().selectedId).toBe('study-guide')
  })
})
