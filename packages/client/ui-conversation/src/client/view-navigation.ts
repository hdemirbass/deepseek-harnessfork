/** Event bridge for shell-owned launchers that select a registered Conversation View. */
export const CONVERSATION_VIEW_SELECTION_EVENT = 'dsh:conversation-select-view'

/** Request that the currently mounted Conversation Session select one of its registered Views. */
export function requestConversationViewSelection(view: string): void {
  if (typeof window === 'undefined') return
  window.dispatchEvent(new CustomEvent(CONVERSATION_VIEW_SELECTION_EVENT, { detail: { view } }))
}
