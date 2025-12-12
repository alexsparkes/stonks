import { Sector } from '../../types/game.types'

/**
 * Update sector trends with mean reversion
 * Trends persist but gradually drift back toward zero
 * Also adds random component for volatility
 */
export function updateSectorTrends(
  currentTrends: Record<Sector, number>
): Record<Sector, number> {
  const newTrends = { ...currentTrends }

  Object.keys(newTrends).forEach((sectorKey) => {
    const sector = sectorKey as Sector
    const currentTrend = newTrends[sector]

    // Mean reversion: pull toward zero
    const reversion = -currentTrend * 0.15 // 15% pull toward neutral

    // Random component: -0.2 to +0.2
    const random = (Math.random() - 0.5) * 0.4

    // Update trend
    let newTrend = currentTrend + reversion + random

    // Clamp between -1 and 1
    newTrend = Math.max(-1, Math.min(1, newTrend))

    newTrends[sector] = newTrend
  })

  return newTrends
}

/**
 * Get a human-readable description of a sector trend
 */
export function getSectorTrendLabel(trend: number): { label: string; color: string } {
  if (trend > 0.5) {
    return { label: 'Strong Uptrend', color: 'text-green-400' }
  } else if (trend > 0.2) {
    return { label: 'Bullish', color: 'text-green-300' }
  } else if (trend > -0.2) {
    return { label: 'Neutral', color: 'text-gray-400' }
  } else if (trend > -0.5) {
    return { label: 'Bearish', color: 'text-red-300' }
  } else {
    return { label: 'Strong Downtrend', color: 'text-red-400' }
  }
}
