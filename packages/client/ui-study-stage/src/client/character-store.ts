/** Offline-first tutor character data stored under the app-data `characters/` namespace. */
export type CharacterMood = 'happy' | 'thinking' | 'explaining' | 'surprised'
export interface TutorCharacter {
  readonly id: string
  readonly name: string
  readonly bio: string
  readonly role: string
  readonly personality: string
  readonly avatar?: string
  readonly moods: Readonly<Partial<Record<CharacterMood, string>>>
  readonly voiceId?: string
}
export interface CharacterLibrary {
  readonly characters: readonly TutorCharacter[]
  readonly selectedId: string
  readonly dualIds: readonly [string, string]
}

const STORAGE_KEY = 'characters/library.v1'
const DEFAULT_AVATAR = 'data:image/svg+xml,%3Csvg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 96 96"%3E%3Crect width="96" height="96" rx="48" fill="%23e6e9f2"/%3E%3Ccircle cx="48" cy="36" r="17" fill="%23818ba5"/%3E%3Cpath d="M16 88c3-20 15-30 32-30s29 10 32 30" fill="%23818ba5"/%3E%3C/svg%3E'
export const DEFAULT_CHARACTER: TutorCharacter = {
  id: 'study-guide', name: 'Study Guide', bio: 'A calm, curious partner for your learning journey.',
  role: 'Socratic study tutor', personality: '', avatar: DEFAULT_AVATAR, moods: {},
}
const DEFAULT_LIBRARY: CharacterLibrary = { characters: [DEFAULT_CHARACTER], selectedId: DEFAULT_CHARACTER.id, dualIds: [DEFAULT_CHARACTER.id, DEFAULT_CHARACTER.id] }
const CHANGE_EVENT = 'dsh-characters:changed'

function validCharacter(value: unknown): value is TutorCharacter {
  if (typeof value !== 'object' || value === null) return false
  const item = value as Partial<TutorCharacter>
  return typeof item.id === 'string' && typeof item.name === 'string' && typeof item.bio === 'string'
    && typeof item.role === 'string' && typeof item.personality === 'string'
    && typeof item.moods === 'object' && item.moods !== null && !Array.isArray(item.moods)
    && Object.entries(item.moods).every(([key, image]) => ['happy', 'thinking', 'explaining', 'surprised'].includes(key) && typeof image === 'string')
    && (item.avatar === undefined || typeof item.avatar === 'string') && (item.voiceId === undefined || typeof item.voiceId === 'string')
}
export function readCharacterLibrary(): CharacterLibrary {
  try {
    const parsed = JSON.parse(localStorage.getItem(STORAGE_KEY) ?? 'null') as Partial<CharacterLibrary> | null
    if (!parsed || !Array.isArray(parsed.characters)) return DEFAULT_LIBRARY
    const characters = parsed.characters.filter(validCharacter)
    if (!characters.some(character => character.id === DEFAULT_CHARACTER.id)) characters.unshift(DEFAULT_CHARACTER)
    const selectedId = characters.some(character => character.id === parsed.selectedId) ? parsed.selectedId! : DEFAULT_CHARACTER.id
    const ids = Array.isArray(parsed.dualIds) ? parsed.dualIds.filter(id => characters.some(character => character.id === id)) : []
    return { characters, selectedId, dualIds: [ids[0] ?? selectedId, ids[1] ?? selectedId] }
  } catch { return DEFAULT_LIBRARY }
}
export function saveCharacterLibrary(value: CharacterLibrary): void {
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(value))
    window.dispatchEvent(new Event(CHANGE_EVENT))
  } catch {
    throw new Error('Character storage is full. Use a smaller profile photo and try again.')
  }
}
export function subscribeCharacterLibrary(listener: () => void): () => void {
  window.addEventListener(CHANGE_EVENT, listener)
  window.addEventListener('storage', listener)
  return () => { window.removeEventListener(CHANGE_EVENT, listener); window.removeEventListener('storage', listener) }
}
export function avatarFor(character: TutorCharacter, mood?: CharacterMood): string {
  return (mood && character.moods[mood]) || character.avatar || DEFAULT_AVATAR
}
/** Scale and encode uploads locally so portraits work offline and fit app-data limits. */
export async function imageDataUrl(file: File): Promise<string> {
  if (!file.type.startsWith('image/')) throw new Error('Choose an image file.')
  const bitmap = await createImageBitmap(file)
  const scale = Math.min(1, 640 / Math.max(bitmap.width, bitmap.height))
  const canvas = document.createElement('canvas')
  canvas.width = Math.max(1, Math.round(bitmap.width * scale)); canvas.height = Math.max(1, Math.round(bitmap.height * scale))
  const context = canvas.getContext('2d')
  if (!context) throw new Error('This image could not be processed.')
  context.drawImage(bitmap, 0, 0, canvas.width, canvas.height); bitmap.close()
  return canvas.toDataURL('image/jpeg', 0.78)
}
