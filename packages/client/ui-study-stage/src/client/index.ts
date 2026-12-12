/** Browser entry: register the native study-stage Conversation View. */
import type { Context } from '@deepseek-ai/cordis'
import type { SessionId } from '@deepseek-ai/dsh-session/types'
import type {} from '@deepseek-ai/dsh-api-gateway/client'
import type {} from '@deepseek-ai/dsh-api-session-controller/client'
import type {} from '@deepseek-ai/dsh-api-workspace-files/remote'
import type {} from '@deepseek-ai/dsh-client-locale/client'
import type {} from '@deepseek-ai/dsh-client-ui-conversation/client'
import type {} from '@deepseek-ai/dsh-client-ui-primitives/client'
import type {} from '@deepseek-ai/dsh-client-ui-renderer/client'
import type {} from '@deepseek-ai/dsh-client-ui-slots/client'
import { en, NS, tr, zh } from './locales.ts'
import { StudyStageView, type StudyStageViewInjected } from './StudyStageView.tsx'

export const inject = ['slots', 'sessions', 'locale', 'remote', 'remote.workspaceFiles']
export type { StudyStageKey } from './locales.ts'
export type { StudyStageViewInjected } from './StudyStageView.tsx'

/** Register the stage dictionaries and its `conversation.view` tab. */
export function apply(ctx: Context): void {
  ctx.effect(() => ctx.locale.register(NS, { zh, en, tr }), 'ui-study-stage: dictionaries')
  const t = ctx.locale.bind(NS)
  ctx.slots.inject('conversation.view', () => ctx.slots.register({
    name: 'conversation.view',
    id: 'study-stage',
    order: 20,
    locale: NS,
    label: () => t('view.studyStage'),
    inject: (sessionId: SessionId): StudyStageViewInjected => {
      const binding = ctx.sessions.binding(sessionId)
      if (binding === undefined) throw new Error(`ui-study-stage: session "${sessionId}" is unavailable`)
      return { replies: binding.eventSource, locale: ctx.locale, workspaceFiles: ctx.remote.workspaceFiles }
    },
  }, StudyStageView))
}
