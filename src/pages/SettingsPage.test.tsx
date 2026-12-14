import { afterEach, beforeEach, describe, expect, it } from 'vitest'
import { render, screen } from '@testing-library/react'
import { AppDataProvider } from '../hooks/AppDataContext'
import { SettingsPage } from './SettingsPage'
import { db } from '../storage/db'

const DAY_MS = 24 * 60 * 60 * 1000

beforeEach(async () => {
  await db.records.clear()
  await db.meta.clear()
})

afterEach(async () => {
  await db.records.clear()
  await db.meta.clear()
})

function renderSettings() {
  return render(
    <AppDataProvider>
      <SettingsPage />
    </AppDataProvider>,
  )
}

describe('SettingsPage', () => {
  it('shows the backup reminder banner when 7+ days have passed since the last confirmation and records changed after it', async () => {
    await db.meta.put({
      id: 1,
      revision: 5,
      lastBackupConfirmedAt: new Date(Date.now() - 8 * DAY_MS).toISOString(),
      lastBackupRevision: 3,
    })
    renderSettings()

    expect(await screen.findByText(/最後のバックアップ確認から7日以上/)).toBeInTheDocument()
  })

  it('does not show the backup reminder banner when a backup has never been confirmed', async () => {
    await db.meta.put({ id: 1, revision: 5, lastBackupConfirmedAt: null, lastBackupRevision: null })
    renderSettings()

    expect(await screen.findByText('あり')).toBeInTheDocument()
    expect(screen.queryByText(/最後のバックアップ確認から7日以上/)).not.toBeInTheDocument()
  })
})
