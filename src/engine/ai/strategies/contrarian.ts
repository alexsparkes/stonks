import { AIStrategy, Company, Portfolio, Holding } from '../../../types/game.types'

/**
 * Contrarian Strategy (Rebel)
 * - Goes against the crowd
 * - Buys when stocks are falling (buy the dip)
 * - Sells when stocks are rising (sell the peak)
 * - Counter-cyclical approach
 */
export class ContrarianStrategy implements AIStrategy {
  name = 'Rebel (Contrarian)'
  description = 'Goes against the crowd. Buys falling stocks, sells rising ones. Counter-cyclical strategy.'

  evaluate(company: Company, _portfolio: Portfolio, _market: Company[]): number {
    if (company.isBankrupt || company.priceHistory.length < 3) return -Infinity

    let score = 0

    // Calculate recent trend (opposite of momentum trader)
    const recentPrices = company.priceHistory.slice(-4)
    const priceChange = (company.currentPrice - recentPrices[0].close) / recentPrices[0].close;

    // INVERSE: Negative momentum = high score (buy the dip!)
    score -= priceChange * 400

    // Look for oversold conditions (big recent drop)
    if (recentPrices.length >= 2) {
      const lastPrice = recentPrices[recentPrices.length - 2].close
      const lastChange = (company.currentPrice - lastPrice) / lastPrice

      if (lastChange < -0.1) {
        score += 80 // Big drop last turn - opportunity!
      }
    }

    // Check if price is below historical average
    if (company.priceHistory.length > 6) {
      const historicalAvg = company.priceHistory.slice(-12).reduce((sum, p) => sum + p.close, 0) / Math.min(12, company.priceHistory.length)
      const deviation = (company.currentPrice - historicalAvg) / historicalAvg

      if (deviation < -0.2) {
        score += 60 // Well below average - contrarian buy!
      }
    }

    // Still prefer fundamentally sound companies
    if (company.peRatio < 25 && company.peRatio > 0) {
      score += 20
    }

    // Prefer companies with positive growth rate (not buying trash)
    if (company.growthRate > 0) {
      score += company.growthRate * 50
    }

    // Slight preference for dividends
    score += company.dividendYield * 200

    return score
  }

  shouldBuy(score: number, cash: number, price: number): boolean {
    // Buy when contrarian signals are strong
    return score > 40 && cash > price * 10
  }

  shouldSell(holding: Holding, company: Company, score: number): boolean {
    const currentValue = holding.shares * company.currentPrice
    const gainPercent = (currentValue - holding.totalCost) / holding.totalCost

    // Sell when stock has recovered and is rising (contrarian exit)
    // Low score means stock is rising (which is negative for contrarian strategy)
    if (score < -20 && gainPercent > 0.2) {
      return true // Stock rebounded, time to sell!
    }

    // Also sell if we have good gains
    if (gainPercent > 0.6) {
      return true
    }

    // Cut losses if fundamentals truly deteriorate
    if (company.peRatio < 0 || gainPercent < -0.4) {
      return true
    }

    return false
  }
}
