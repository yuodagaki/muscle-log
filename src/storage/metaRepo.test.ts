import { describe, expect, it } from 'vitest'
import { shouldRemindBackup } from './metaRepo'
import type { BackupMetaRow } from '../domain/types'

const DAY_MS = 24 * 60 * 60 * 1000
const now = new Date('2026-12-14T12:00:00.000Z')

function metaConfirmedAgo(ms: number, overrides: Partial<BackupMetaRow> = {}): BackupMetaRow {
  return {
    id: 1,
    revision: 5,
    lastBackupConfirmedAt: new Date(now.getTime() - ms).toISOString(),
    lastBackupRevision: 3,
    ...overrides,
  }
}

describe('shouldRemindBackup', () => {
  it('reminds when 7 or more days have passed since the last confirmation and there are later changes', () => {
    expect(shouldRemindBackup(metaConfirmedAgo(7 * DAY_MS), now)).toBe(true)
    expect(shouldRemindBackup(metaConfirmedAgo(30 * DAY_MS), now)).toBe(true)
  })

  it('does not remind before 7 days have passed', () => {
    expect(shouldRemindBackup(metaConfirmedAgo(7 * DAY_MS - 1), now)).toBe(false)
    expect(shouldRemindBackup(metaConfirmedAgo(DAY_MS), now)).toBe(false)
  })

  it('does not remind when nothing has changed since the last confirmation', () => {
    expect(shouldRemindBackup(metaConfirmedAgo(30 * DAY_MS, { revision: 3, lastBackupRevision: 3 }), now)).toBe(false)
  })

  it('does not remind when a backup has never been confirmed (the status shows "未作成" instead)', () => {
    const meta: BackupMetaRow = { id: 1, revision: 5, lastBackupConfirmedAt: null, lastBackupRevision: null }
    expect(shouldRemindBackup(meta, now)).toBe(false)
  })
})
