import { Company, GameEvent } from '../../types/game.types'

/**
 * Advanced price simulation
 * Phase 4: Now includes complex events!
 */
export function calculateNewPrice(
  company: Company,
  _turn: number,
  sectorTrend: number = 0,
  relevantNews: GameEvent[] = []
): number {
  const currentPrice = company.currentPrice

  // 1. Base random walk (-5% to +5%)
  const randomWalk = (Math.random() - 0.5) * 0.10

  // 2. Company growth drift (annualized, divide by 12 for monthly)
  const drift = company.growthRate / 12

  // 3. Sector trend influence (-10% to +10% based on trend strength)
  const sectorInfluence = sectorTrend * 0.10

  // 4. News impact (sum of all relevant news)
  const newsImpact = relevantNews.reduce((sum, event) => {
    if (event.type === 'macro' && event.sectorImpacts && event.sectorImpacts[company.sector]) {
      return sum + (event.sectorImpacts[company.sector] ?? 0);
    }
    return sum + event.impact;
  }, 0)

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
  relevantNews: GameEvent[] = []
): Company {
  const open = company.currentPrice;
  const newPrice = calculateNewPrice(company, turn, sectorTrend, relevantNews)
  const isBankrupt = newPrice === 0

  const volatilityEffect = company.volatility * 0.05; // 5% volatility effect
  const high = Math.max(open, newPrice) * (1 + volatilityEffect);
  const low = Math.min(open, newPrice) * (1 - volatilityEffect);

  return {
    ...company,
    currentPrice: newPrice,
    isBankrupt,
    priceHistory: [
      ...company.priceHistory,
      {
        turn,
        open,
        high,
        low,
        close: newPrice,
        date: new Date()
      }
    ]
  }
}
