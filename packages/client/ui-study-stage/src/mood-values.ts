import { TUTOR_MOODS, type TutorMood } from './characters.ts'

/** Narrow a lower-case tag value to a supported tutor mood. */
export function isTutorMood(value: string): value is TutorMood {
  return (TUTOR_MOODS as readonly string[]).includes(value)
}
