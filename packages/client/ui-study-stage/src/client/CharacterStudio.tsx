import { useState } from 'react'
import type { ChangeEvent, ReactNode } from 'react'
import { Button, Input, Pill } from '@deepseek-ai/dsh-client-ui-primitives/client'
import type { CharacterMood, CharacterLibrary, TutorCharacter } from './character-store.ts'
import { avatarFor, imageDataUrl, saveCharacterLibrary } from './character-store.ts'
import type { StudyStageTranslate } from './StudyStageView.tsx'
import css from './StudyStage.module.css'

const moods: readonly CharacterMood[] = ['happy', 'thinking', 'explaining', 'surprised']

/** Local character editor. Portraits are resized and persisted as offline data URLs. */
export function CharacterStudio({ open, onClose, library, t, embedded = false }: {
  readonly open: boolean
  readonly onClose: () => void
  readonly library: CharacterLibrary
  readonly t: StudyStageTranslate
  readonly embedded?: boolean
}): ReactNode {
  const [editing, setEditing] = useState<TutorCharacter | undefined>()
  const [draft, setDraft] = useState<TutorCharacter>({ id: '', name: '', bio: '', role: '', personality: '', moods: {} })
  const [error, setError] = useState('')
  if (!open) return null
  const update = (key: 'name' | 'bio' | 'role' | 'personality' | 'voiceId', value: string): void => setDraft(current => ({ ...current, [key]: value }))
  const upload = async (event: ChangeEvent<HTMLInputElement>, mood?: CharacterMood): Promise<void> => {
    const file = event.currentTarget.files?.[0]
    if (!file) return
    try {
      const data = await imageDataUrl(file)
      setDraft(current => mood ? { ...current, moods: { ...current.moods, [mood]: data } } : { ...current, avatar: data })
      setError('')
    } catch (reason) { setError(reason instanceof Error ? reason.message : t('character.saveError')) }
    event.currentTarget.value = ''
  }
  const beginEdit = (character: TutorCharacter): void => { setEditing(character); setDraft({ ...character, moods: { ...character.moods } }); setError('') }
  const save = (): void => {
    const name = draft.name.trim()
    if (!name) { setError(t('character.nameRequired')); return }
    if (!editing && library.characters.length >= 20) { setError(t('character.saveError')); return }
    const id = editing?.id ?? `character-${crypto.randomUUID()}`
    const next = { ...draft, id, name, bio: draft.bio.trim(), role: draft.role.trim(), personality: draft.personality.trim() }
    const characters = editing
      ? library.characters.map(item => item.id === id ? next : item)
      : [...library.characters, next]
    try {
      saveCharacterLibrary({ ...library, characters, selectedId: id })
      setEditing(undefined); setDraft({ id: '', name: '', bio: '', role: '', personality: '', moods: {} }); setError('')
    } catch (reason) { setError(reason instanceof Error ? reason.message : t('character.saveError')) }
  }
  const remove = (character: TutorCharacter): void => {
    if (character.id === 'study-guide') return
    const characters = library.characters.filter(item => item.id !== character.id)
    const selectedId = library.selectedId === character.id ? 'study-guide' : library.selectedId
    const dualIds = library.dualIds.map(id => id === character.id ? 'study-guide' : id) as [string, string]
    saveCharacterLibrary({ characters, selectedId, dualIds })
    if (editing?.id === character.id) setEditing(undefined)
  }
  const panel = (
      <section className={embedded ? css.studioPageCard : css.studio} role={embedded ? undefined : 'dialog'} aria-modal={embedded ? undefined : true} aria-labelledby="character-studio-title">
        <header className={css.studioHeader}><div><strong id="character-studio-title">{t('character.studio')}</strong><p>{t('character.studioHint')}</p></div>{!embedded && <Button variant="outline" size="sm" onClick={onClose}>{t('character.close')}</Button>}</header>
        <div className={css.studioGrid}>
          <div className={css.characterList}>
            {library.characters.map(character => <article key={character.id} className={css.characterRow}>
              <img src={avatarFor(character)} alt="" className={css.miniAvatar} />
              <div className={css.characterRowText}><strong>{character.id === 'study-guide' && ['Study Guide', 'Çalışma Rehberi'].includes(character.name) ? t('character.defaultName') : character.name}</strong><small>{character.bio}</small></div>
              <Button size="sm" variant="outline" onClick={() => beginEdit(character)}>{t('character.edit')}</Button>
              {character.id !== 'study-guide' && <Button size="sm" variant="outline" onClick={() => remove(character)}>{t('character.delete')}</Button>}
            </article>)}
            <Button variant="primary" onClick={() => { setEditing(undefined); setDraft({ id: '', name: '', bio: '', role: '', personality: '', moods: {} }) }}>{t('character.create')}</Button>
            <p className={css.studioNote}><Pill active>{t('character.offline')}</Pill></p>
          </div>
          <div className={css.editor}>
            <label>{t('character.name')}<Input value={draft.name} onChange={event => update('name', event.currentTarget.value)} maxLength={48} /></label>
            <label>{t('character.bio')}<Input value={draft.bio} onChange={event => update('bio', event.currentTarget.value)} maxLength={180} /></label>
            <label>{t('character.role')}<Input value={draft.role} onChange={event => update('role', event.currentTarget.value)} maxLength={120} /></label>
            <label>{t('character.personality')}<textarea value={draft.personality} onChange={event => update('personality', event.currentTarget.value)} maxLength={1500} rows={4} /></label>
            <label>{t('character.voiceId')}<Input value={draft.voiceId ?? ''} onChange={event => update('voiceId', event.currentTarget.value)} maxLength={100} /></label>
            <label>{t('character.profilePhoto')}<input type="file" accept="image/*" onChange={event => { void upload(event) }} /></label>
            <div className={css.moodUploads}><strong>{t('character.moodPhotos')}</strong>{moods.map(mood => <label key={mood}>{t(`mood.${mood}` as Parameters<StudyStageTranslate>[0])}<input type="file" accept="image/*" onChange={event => { void upload(event, mood) }} /></label>)}</div>
            {error && <p role="alert" className={css.error}>{error}</p>}
            <div className={css.footer}><Button variant="primary" onClick={save}>{editing ? t('character.save') : t('character.create')}</Button></div>
          </div>
        </div>
      </section>
  )
  if (embedded) return <div className={css.studioPage}>{panel}</div>
  return <div className={css.modalBackdrop} role="presentation" onMouseDown={event => { if (event.target === event.currentTarget) onClose() }}>{panel}</div>
}
