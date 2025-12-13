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

  // 1. Base random walk (-2% to +2% for more stability)
  const randomWalk = (Math.random() - 0.5) * 0.04

  // 2. Company growth drift (annualized, divide by 12 for monthly)
  const drift = company.growthRate / 12

  // 3. Sector trend influence (reduced to -5% to +5%)
  const sectorInfluence = sectorTrend * 0.05

  // 4. News impact (sum of all relevant news, capped at ±30% per turn)
  let newsImpact = relevantNews.reduce((sum, event) => {
    if (event.type === 'macro' && event.sectorImpacts && event.sectorImpacts[company.sector]) {
      return sum + (event.sectorImpacts[company.sector] ?? 0);
    }
    return sum + event.impact;
  }, 0)
  
  // Cap news impact to prevent extreme movements
  newsImpact = Math.max(-0.3, Math.min(0.3, newsImpact))

  // 5. Volatility multiplier (reduced range for stability)
  const volatilityFactor = 0.7 + (company.volatility * 0.6)

  // 6. Mean reversion - pull price back toward fundamental value
  const priceToFundamentalRatio = currentPrice / company.fundamentalValue
  let meanReversionForce = 0
  
  // If price is far from fundamental, apply reversion force
  if (priceToFundamentalRatio > 1.5) {
    // Price too high, pull down (up to -5% per turn)
    meanReversionForce = -0.05 * ((priceToFundamentalRatio - 1.5) / 1.5)
  } else if (priceToFundamentalRatio < 0.67) {
    // Price too low, pull up (up to +5% per turn)
    meanReversionForce = 0.05 * ((0.67 - priceToFundamentalRatio) / 0.67)
  }
  
  // Cap mean reversion force
  meanReversionForce = Math.max(-0.05, Math.min(0.05, meanReversionForce))

  // Combined change percentage
  const totalChange = (randomWalk * volatilityFactor) + drift + sectorInfluence + newsImpact + meanReversionForce

  // Cap total change to ±25% per turn to prevent extreme movements
  const cappedChange = Math.max(-0.25, Math.min(0.25, totalChange))

  // Apply change
  let newPrice = currentPrice * (1 + cappedChange)

  // Prevent prices from going too low (minimum $0.10)
  newPrice = Math.max(newPrice, 0.10)

  // Prevent extreme prices (cap at 10x starting range)
  const maxReasonablePrice = 5000
  newPrice = Math.min(newPrice, maxReasonablePrice)

  // Check for bankruptcy (price drops below $0.50 and fundamentals poor)
  if (newPrice < 0.50 && company.peRatio < 0) {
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
  
  // Update 52-week high/low (last 12 turns)
  const recentHistory = company.priceHistory.slice(-12);
  const allPrices = [...recentHistory.map(p => p.close), newPrice];
  const newYearlyHigh = Math.max(...allPrices, company.yearlyHigh);
  const newYearlyLow = Math.min(...allPrices.filter(p => p > 0), company.yearlyLow);
  
  // Update next earnings date (earnings every 3 months)
  const newEarningsDate = company.nextEarningsDate <= turn 
    ? turn + 3 
    : company.nextEarningsDate;

  // Slowly adjust fundamental value based on company performance (±1% per turn max)
  const fundamentalDrift = company.growthRate / 12
  const newFundamentalValue = company.fundamentalValue * (1 + Math.max(-0.01, Math.min(0.01, fundamentalDrift)))

  return {
    ...company,
    previousPrice: company.currentPrice,
    currentPrice: newPrice,
    fundamentalValue: Number(newFundamentalValue.toFixed(2)),
    yearlyHigh: Number(newYearlyHigh.toFixed(2)),
    yearlyLow: Number(newYearlyLow.toFixed(2)),
    nextEarningsDate: newEarningsDate,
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
