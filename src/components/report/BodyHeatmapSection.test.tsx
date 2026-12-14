import { describe, expect, it, vi } from 'vitest'
import { render, screen } from '@testing-library/react'
import { BodyHeatmapSection } from './BodyHeatmapSection'
import type { BodyPart } from '../../domain/types'

// 人体図はSVGの取得を伴うため、比率の表示だけを確かめるこのテストでは描画しない。
vi.mock('../body-map/BodyFigure', () => ({ BodyFigure: () => null }))

const zeroIntensities: Record<BodyPart, number> = { chest: 0, back: 0, shoulders: 0, arms: 0, abs: 0, legs: 0 }

describe('BodyHeatmapSection', () => {
  it('shows each part count with its ratio rounded to an integer percentage', () => {
    const partTotals: Record<BodyPart, number> = { chest: 1, back: 2, shoulders: 0, arms: 0, abs: 0, legs: 0 }
    render(<BodyHeatmapSection partTotals={partTotals} intensities={zeroIntensities} grandTotal={3} />)

    expect(screen.getByText('1回 ・ 33%')).toBeInTheDocument()
    expect(screen.getByText('2回 ・ 67%')).toBeInTheDocument()
    expect(screen.getAllByText('0回 ・ 0%')).toHaveLength(4)
  })

  it('shows "記録がありません。" without ratios when the grand total is 0', () => {
    render(<BodyHeatmapSection partTotals={zeroIntensities} intensities={zeroIntensities} grandTotal={0} />)

    expect(screen.getByText('記録がありません。')).toBeInTheDocument()
    expect(screen.queryByText(/%/)).not.toBeInTheDocument()
  })
})
