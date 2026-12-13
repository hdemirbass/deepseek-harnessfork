/** Browser entry for localized flashcard, exam, and tutor action-card UI. */
import type { Context } from '@deepseek-ai/cordis'
import type { SessionId } from '@deepseek-ai/dsh-session/types'
import type {} from '@deepseek-ai/dsh-api-gateway/client'
import type {} from '@deepseek-ai/dsh-client-locale/client'
import type {} from '@deepseek-ai/dsh-client-ui-action-cards/client'
import type {} from '@deepseek-ai/dsh-client-ui-conversation/client'
import type {} from '@deepseek-ai/dsh-client-ui-primitives/client'
import type {} from '@deepseek-ai/dsh-client-ui-renderer/client'
import type {} from '@deepseek-ai/dsh-client-ui-slots/client'
import type {} from '@deepseek-ai/dsh-exam-engine/remote'
import { en, NS, tr, zh } from './locales.ts'
import { FlashcardActionBody } from './FlashcardActionBody.tsx'
import { ExamPracticeView, type ExamPracticeInjected } from './PracticeView.tsx'

declare module '@deepseek-ai/dsh-client-ui-slots/client' {
  interface LocaleNamespaceMap { examEngine: keyof typeof en }
}

/** Client Cordis services accessed by this entry. */
export const inject = ['actionCards', 'slots', 'locale', 'remote', 'remote.examEngine']

/** Register the Practice tab and the tutor's native action-card body. */
export function apply(ctx: Context): void {
  ctx.effect(() => ctx.locale.register(NS, { en, tr, zh }), 'exam-engine: locale')
  ctx.effect(() => ctx.actionCards.register({
    action: 'study_flashcard_save', locale: NS, Body: FlashcardActionBody,
  }), 'exam-engine: tutor flashcard body')
  const t = ctx.locale.bind(NS)
  ctx.slots.inject('conversation.view', () => ctx.slots.register({
    name: 'conversation.view',
    id: 'study-practice',
    order: 2,
    locale: NS,
    label: () => t('view.label'),
    inject: (_sessionId: SessionId): ExamPracticeInjected => ({ remote: ctx.remote.examEngine }),
  }, ExamPracticeView))
}
