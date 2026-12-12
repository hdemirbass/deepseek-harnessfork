/** Small offline bundled packs used when the user has not imported an exam. */
import { examPackSchema } from '@deepseek-ai/dsh-exam-engine/exam-validation'
import type { ExamPack } from '@deepseek-ai/dsh-exam-engine/types'
import tyt from './samples/tyt-mini.json'
import ielts from './samples/ielts-mini.json'

export const samplePacks: readonly ExamPack[] = [examPackSchema.parse(tyt), examPackSchema.parse(ielts)]
