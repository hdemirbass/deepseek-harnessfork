/** Startup policy for optional Electron shell preferences, independent of the Host. */
import { DesktopSettingsFile, type DesktopUpdatePreferences } from './settings-file.ts'

/** Resolved popup preference and global model-filesystem root. */
export interface DesktopSettings {
  readonly updates: Pick<DesktopUpdatePreferences, 'allowTestAuthPopupWindow'>
  /** Persisted absolute root, or the launch-time root when no valid value is saved. */
  readonly workspaceRoot: string
  /** Settings-file issue that caused the safe launch-time root to be used. */
  readonly workspaceRootProblem?: 'read' | 'invalid'
}

/**
 * Initialize the shared document explicitly, then resolve independent preferences.
 * @param userData - Electron userData, independent of DSH_HOME.
 * @param fallbackWorkspaceRoot - the Desktop launch directory selected by the native shell.
 * @returns Validated popup preference and a fail-closed model-filesystem root.
 */
export async function readDesktopSettings(
  userData: string,
  fallbackWorkspaceRoot = process.env.DSH_DESKTOP_WORKSPACE_ROOT ?? process.cwd(),
): Promise<DesktopSettings> {
  const file = new DesktopSettingsFile(userData)
  const result = await file.initialize()
  const preference = result.kind === 'ready' ? result.fields.allowTestAuthPopupWindow : undefined
  let workspaceRoot = fallbackWorkspaceRoot
  let workspaceRootProblem: DesktopSettings['workspaceRootProblem']
  if (result.kind === 'ready') {
    const root = result.fields.workspaceRoot
    if (root.kind === 'valid') workspaceRoot = root.value
    else if (root.kind === 'invalid') {
      workspaceRootProblem = 'invalid'
      logSettingsProblem(file, root.error)
    }
  } else if (result.kind === 'error') {
    workspaceRootProblem = result.error.problem.kind === 'read' ? 'read' : 'invalid'
    logSettingsProblem(file, result.error)
  }
  if (preference?.kind === 'valid') {
    return {
      updates: { allowTestAuthPopupWindow: preference.value },
      workspaceRoot,
      ...workspaceRootProblem === undefined ? {} : { workspaceRootProblem },
    }
  }
  const error = result.kind === 'error' ? result.error : preference?.kind === 'invalid' ? preference.error : undefined
  if (error !== undefined) logSettingsProblem(file, error)
  return {
    updates: { allowTestAuthPopupWindow: false },
    workspaceRoot,
    ...workspaceRootProblem === undefined ? {} : { workspaceRootProblem },
  }
}

function logSettingsProblem(file: DesktopSettingsFile, error: Error): void {
  try {
    console.warn(`desktop settings: ${file.path}: using safe defaults for the affected setting`, error)
  } catch (_logError) {
    // Optional shell settings remain disabled when diagnostic output is unavailable.
  }
}
