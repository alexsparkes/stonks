import { AIStrategy, Company, Portfolio, Holding } from '../../../types/game.types'

/**
 * Value Investor Strategy (Warren)
 * - Seeks undervalued companies with strong fundamentals
 * - Prefers low P/E ratios, high dividends, low volatility
 * - Holds long-term, rarely sells unless fundamentals deteriorate
 */
export class ValueInvestorStrategy implements AIStrategy {
  name = 'Warren (Value Investor)'
  description = 'Seeks undervalued companies with strong fundamentals. Buys low P/E, dividend stocks and holds long-term.'

  evaluate(company: Company, _portfolio: Portfolio, market: Company[]): number {
    if (company.isBankrupt) return -Infinity

    let score = 0

    // Prefer low P/E ratios (value indicator)
    const avgPE = market.filter(c => !c.isBankrupt).reduce((sum, c) => sum + c.peRatio, 0) / market.length
    if (company.peRatio < avgPE) {
      score += (avgPE - company.peRatio) * 10
    }

    // Reward dividend stocks heavily
    score += company.dividendYield * 1000

    // Prefer stable (low volatility)
    score += (1 - company.volatility) * 30

    // Positive growth rate
    score += company.growthRate * 100

    // Check if undervalued based on price history
    if (company.priceHistory.length > 3) {
      const recentPrices = company.priceHistory.slice(-6)
      const avgPrice = recentPrices.reduce((sum, p) => sum + p.close, 0) / recentPrices.length
      if (company.currentPrice < avgPrice * 0.9) {
        score += 40 // Trading below recent average - value opportunity!
      }
    }

    // Prefer larger companies (higher market cap = safer)
    score += Math.log(company.marketCap) * 2

    return score
  }

  shouldBuy(score: number, cash: number, price: number): boolean {
    // Only buy if score is very good and we have sufficient cash
    return score > 60 && cash > price * 15 // Can afford 15+ shares
  }

  shouldSell(holding: Holding, company: Company, score: number): boolean {
    // Value investors hold for a long time
    const currentValue = holding.shares * company.currentPrice
    const gainPercent = (currentValue - holding.totalCost) / holding.totalCost

    // Sell if massive gains (>150%) or fundamentals deteriorate badly
    return gainPercent > 1.5 || score < -20
  }
}
