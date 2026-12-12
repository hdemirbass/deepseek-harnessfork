/** Native split-screen character stage with Single and Dual-Tutor modes. */
import { useCallback, useEffect, useMemo, useState, useSyncExternalStore } from 'react'
import type { ReactNode, SyntheticEvent } from 'react'
import { Button, Input, Pill, SegmentedTabs } from '@deepseek-ai/dsh-client-ui-primitives/client'
import type { SegmentedTab } from '@deepseek-ai/dsh-client-ui-primitives/client'
import type { ConvViewProps } from '@deepseek-ai/dsh-client-ui-conversation/client'
import type { InjectFace, PropsLocale } from '@deepseek-ai/dsh-client-ui-slots/client'
import {
  DEFAULT_CHARACTER_PACK, resolveCharacterSprite,
  type CharacterPersona, type TutorMood,
} from '../characters.ts'
import { CHARACTER_FALLBACK_SPRITES } from './character-assets.ts'
import type { StudyStageKey } from './locales.ts'
import { parseAssistantReplies, type EventStore, type LocaleStore } from './replies.ts'
import { StudyTools, type StudyWorkspaceRemote } from './StudyTools.tsx'
import css from './StudyStage.module.css'

/** Business face injected by the client plugin for one Session. */
export interface StudyStageViewInjected {
  readonly replies: EventStore
  readonly locale: LocaleStore
  readonly workspaceFiles: StudyWorkspaceRemote
}

type StudyMode = 'single' | 'dual'
type ProductLanguage = 'en' | 'tr'
interface VoiceStageState { readonly personaId: string; readonly mood: TutorMood; readonly speaking: boolean }
type VoiceStageEvent = CustomEvent<VoiceStageState>
export type StudyStageTranslate = PropsLocale<'studyStage'>['t']

/** One persona card; its PNG slot falls back to the bundled SVG placeholder. */
function CharacterCard({ persona, mood, speaking, language, t, onSpriteError }: {
  readonly persona: CharacterPersona
  readonly mood: TutorMood
  readonly speaking: boolean
  readonly language: ProductLanguage
  readonly t: StudyStageTranslate
  readonly onSpriteError: (event: SyntheticEvent<HTMLImageElement>, fallbackUrl: string) => void
}): ReactNode {
  const sprite = resolveCharacterSprite(persona, mood, CHARACTER_FALLBACK_SPRITES)
  const moodKey = `mood.${mood}` as StudyStageKey
  return (
    <section className={css.card} data-persona={persona.id} data-mood={mood} data-speaking={speaking}>
      <div className={css.body}>
        <img
          className={css.sprite}
          src={sprite.url}
          alt={persona.name[language]}
          data-fallback={sprite.isFallback ? 'true' : 'false'}
          onError={event => onSpriteError(event, sprite.fallbackUrl)}
        />
        <strong className={css.personaName}>{persona.name[language]}</strong>
        <p className={css.text}>{persona.description[language]}</p>
        <div className={css.badges}>
          <Pill active>{persona.role[language]}</Pill>
          <Pill>{t(moodKey)}</Pill>
          {sprite.isFallback && <Pill>{t('character.fallback')}</Pill>}
        </div>
      </div>
    </section>
  )
}

/** Render the study stage as one Conversation View tab. */
export function StudyStageView({ replies, locale, workspaceFiles, sessionId, inputActions, t }: ConvViewProps
  & InjectFace<StudyStageViewInjected>
  & PropsLocale<'studyStage'>): ReactNode {
  const [mode, setMode] = useState<StudyMode>('single')
  const [focus, setFocus] = useState('')
  const [voiceState, setVoiceState] = useState<VoiceStageState | undefined>()
  useEffect(() => {
    const onVoiceState = (event: Event): void => {
      const detail = (event as VoiceStageEvent).detail
      if (detail && typeof detail.personaId === 'string' && ['happy', 'thinking', 'explaining', 'surprised'].includes(detail.mood)
        && typeof detail.speaking === 'boolean') setVoiceState(detail)
    }
    document.addEventListener('dsh-study-stage:voice-state', onVoiceState)
    return () => document.removeEventListener('dsh-study-stage:voice-state', onVoiceState)
  }, [])

  const subscribeReplies = useCallback((listener: () => void) => replies.subscribe(listener), [replies])
  const getReplies = useCallback(() => replies.getSnapshot(), [replies])
  const eventWindow = useSyncExternalStore(subscribeReplies, getReplies)
  const parsedReplies = useMemo(() => parseAssistantReplies(eventWindow.entries), [eventWindow])

  const subscribeLocale = useCallback((listener: () => void) => locale.subscribe(listener), [locale])
  const getLocale = useCallback(() => locale.getSnapshot(), [locale])
  const localeSnapshot = useSyncExternalStore(subscribeLocale, getLocale)
  const language: ProductLanguage = localeSnapshot.active.toLowerCase().startsWith('tr') ? 'tr' : 'en'

  const pack = DEFAULT_CHARACTER_PACK
  const singlePersona = pack.personas.find(persona => persona.id === pack.defaultSingle) ?? pack.personas[0]!
  const dualPersonas = pack.defaultDual
    .map(id => pack.personas.find(persona => persona.id === id))
    .filter((persona): persona is CharacterPersona => persona !== undefined)
  const stagePersonas = mode === 'dual' ? dualPersonas : [singlePersona]
  const latestReply = parsedReplies.at(-1)
  const mood: TutorMood = latestReply?.mood ?? 'happy'
  const stageMood = (persona: CharacterPersona, index: number): TutorMood => {
    if (voiceState?.personaId === persona.id) return voiceState.mood
    return mode === 'dual' && index === 1 ? 'thinking' : mood
  }

  const modeItems = useMemo<readonly [SegmentedTab<StudyMode>, ...SegmentedTab<StudyMode>[]]>(() => [
    { value: 'single', label: t('mode.single'), id: 'study-stage-single', panelId: 'study-stage-single-panel' },
    { value: 'dual', label: t('mode.dual'), id: 'study-stage-dual', panelId: 'study-stage-dual-panel' },
  ], [t])

  const onModeChange = useCallback((value: StudyMode): void => {
    setMode(value)
    inputActions.setDraft(t(value === 'dual' ? 'dual.prompt' : 'single.prompt'))
  }, [inputActions, t])

  const onSpriteError = useCallback((event: SyntheticEvent<HTMLImageElement>, fallbackUrl: string): void => {
    const image = event.currentTarget
    if (image.dataset.fallback === 'true') return
    image.dataset.fallback = 'true'
    image.src = fallbackUrl
  }, [])

  const applyFocus = useCallback((): void => {
    const prompt = `${t(mode === 'dual' ? 'dual.prompt' : 'single.prompt')} ${focus}`.trim()
    inputActions.setDraft(prompt)
  }, [focus, inputActions, mode, t])

  return (
    <section className={css.root} aria-label={t('stage.title')}>
      <div className={css.column}>
        <header className={css.header}>
          <div>
            <strong className={css.title}>{t('stage.title')}</strong>
            <p className={css.text}>{t('stage.subtitle')}</p>
          </div>
          <SegmentedTabs
            className={css.modeTabs}
            items={modeItems}
            value={mode}
            onChange={onModeChange}
            label={t('mode.label')}
            size="sm"
          />
        </header>
        <div className={css.spriteRow} id={mode === 'dual' ? 'study-stage-dual-panel' : 'study-stage-single-panel'}>
          {stagePersonas.map((persona, index) => (
            <CharacterCard
              key={persona.id}
              persona={persona}
              mood={stageMood(persona, index)}
              speaking={voiceState?.personaId === persona.id && voiceState.speaking}
              language={language}
              t={t}
              onSpriteError={onSpriteError}
            />
          ))}
        </div>
      </div>

      <aside className={css.column}>
        <StudyTools t={t} inputActions={inputActions} events={replies} sessionId={sessionId} workspaceFiles={workspaceFiles} />
        <section className={css.card}>
          <div className={css.body}>
            <strong className={css.title}>{t('notes.label')}</strong>
            <div className={css.inputRow}>
              <Input
                className={css.input ?? ''}
                value={focus}
                onChange={event => setFocus(event.currentTarget.value)}
                placeholder={t('notes.placeholder')}
                aria-label={t('notes.label')}
              />
              <Button variant="outline" size="sm" onClick={applyFocus}>{t('notes.apply')}</Button>
            </div>
            <p className={css.status}>{t('reply.latest')}</p>
            <p className={css.text}>{latestReply?.text ?? t('reply.empty')}</p>
          </div>
        </section>

        <details className={css.details}>
          <summary>{t('details.title')}</summary>
          <p>{t('details.body')}</p>
        </details>
      </aside>
    </section>
  )
}
