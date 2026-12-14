import { db } from './db'
import { EMPTY_META, type BackupMetaRow } from '../domain/types'
import { BACKUP_REMINDER_DAYS } from '../domain/constants'

export async function getMeta(): Promise<BackupMetaRow> {
  const row = await db.meta.get(1)
  return row ?? EMPTY_META
}

/**
 * 利用者がファイル保存を確認した時点のスナップショットのリビジョンを記録する。
 * 確認待ち中に新しい変更（revisionの増加）があっても、ここに渡した
 * snapshotRevision だけを記録することで「未バックアップ変更あり」の判定
 * （現在revision > lastBackupRevision）が正しく維持される。
 */
export async function confirmBackup(snapshotRevision: number): Promise<void> {
  const current = await getMeta()
  const next: BackupMetaRow = {
    ...current,
    lastBackupConfirmedAt: new Date().toISOString(),
    lastBackupRevision: snapshotRevision,
  }
  await db.meta.put(next)
}

/**
 * revisionは0から始まり、記録の変更ごとに単調増加する。
 * 一度も変更がない（revision=0）新規状態を「未バックアップ変更あり」と
 * 誤表示しないよう、lastBackupRevisionが未確認(null)の場合の基準は0とする。
 */
export function hasUnbackedChanges(meta: BackupMetaRow): boolean {
  return meta.revision > (meta.lastBackupRevision ?? 0)
}

const DAY_MS = 24 * 60 * 60 * 1000

/**
 * バックアップのリマインド（バナー）を出すか。
 * 最終確認から BACKUP_REMINDER_DAYS 日以上たち、その後に変更がある場合だけ出す。
 * 一度も確認していない場合は出さない（状態表示の「未作成」と設定への導線で案内する）。
 * 未バックアップかどうかの状態表示（hasUnbackedChanges）は、日数に関係なくすぐ出す。
 */
export function shouldRemindBackup(meta: BackupMetaRow, now: Date = new Date()): boolean {
  if (meta.lastBackupConfirmedAt === null) return false
  if (!hasUnbackedChanges(meta)) return false
  const elapsedMs = now.getTime() - new Date(meta.lastBackupConfirmedAt).getTime()
  return elapsedMs >= BACKUP_REMINDER_DAYS * DAY_MS
}
