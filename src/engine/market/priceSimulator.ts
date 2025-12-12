import { Company, NewsEvent } from '../../types/game.types'

/**
 * Advanced price simulation
 * Phase 3: Now includes sector trends and news impact!
 */
export function calculateNewPrice(
  company: Company,
  _turn: number,
  sectorTrend: number = 0,
  relevantNews: NewsEvent[] = []
): number {
  const currentPrice = company.currentPrice

  // 1. Base random walk (-5% to +5%)
  const randomWalk = (Math.random() - 0.5) * 0.10

  // 2. Company growth drift (annualized, divide by 12 for monthly)
  const drift = company.growthRate / 12

  // 3. Sector trend influence (-10% to +10% based on trend strength)
  const sectorInfluence = sectorTrend * 0.10

  // 4. News impact (sum of all relevant news)
  const newsImpact = relevantNews.reduce((sum, news) => sum + news.impact, 0)

  // 5. Volatility multiplier (higher volatility = bigger swings)
  const volatilityFactor = 0.5 + company.volatility

  // Combined change percentage
  const changePercent = (randomWalk * volatilityFactor) + drift + sectorInfluence + newsImpact

  // Apply change
  let newPrice = currentPrice * (1 + changePercent)

  // Ensure price stays positive
  newPrice = Math.max(newPrice, 0.01)

  // Check for bankruptcy (price drops below $1 and fundamentals poor)
  if (newPrice < 1.0 && company.peRatio < 0) {
    return 0 // Bankrupt
  }

  return Number(newPrice.toFixed(2))
}

export function updateCompanyPrice(
  company: Company,
  turn: number,
  sectorTrend: number = 0,
  relevantNews: NewsEvent[] = []
): Company {
  const newPrice = calculateNewPrice(company, turn, sectorTrend, relevantNews)
  const isBankrupt = newPrice === 0

  return {
    ...company,
    currentPrice: newPrice,
    isBankrupt,
    priceHistory: [
      ...company.priceHistory,
      {
        turn,
        price: newPrice,
        date: new Date()
      }
    ]
  }
}
