import { BACKUP_REMINDER_DAYS } from '../../domain/constants'

/** 最終バックアップ確認から一定日数たち、その後に記録が変わったときに出す控えめな注意。 */
export function BackupReminderBanner({ onAction, actionLabel }: { onAction?: () => void; actionLabel?: string }) {
  return (
    <div role="note" className="rounded-2xl border border-amber-200 bg-amber-50 px-4 py-3 text-sm text-amber-800">
      <p>
        最後のバックアップ確認から{BACKUP_REMINDER_DAYS}日以上たち、その後に記録が変更されています。JSONを書き出してバックアップしてください。
      </p>
      {onAction && actionLabel && (
        <button type="button" onClick={onAction} className="mt-2 text-sm font-medium text-amber-900 underline">
          {actionLabel}
        </button>
      )}
    </div>
  )
}
