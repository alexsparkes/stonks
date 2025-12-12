import { AIStrategy, Company, Portfolio, Holding } from '../../../types/game.types'

/**
 * Momentum Trader Strategy (Flash)
 * - Chases price trends and momentum
 * - Buys stocks that are rising, sells stocks that are falling
 * - High turnover, quick to react to price changes
 * - Prefers volatile stocks for bigger swings
 */
export class MomentumTraderStrategy implements AIStrategy {
  name = 'Flash (Momentum Trader)'
  description = 'Chases trends and momentum. Buys rising stocks, sells falling ones. High turnover, loves volatility.'

  evaluate(company: Company, _portfolio: Portfolio, _market: Company[]): number {
    if (company.isBankrupt || company.priceHistory.length < 3) return -Infinity

    let score = 0

    // Calculate momentum (price change over last 3 turns)
    const recentPrices = company.priceHistory.slice(-3)
    const priceChange = (company.currentPrice - recentPrices[0].price) / recentPrices[0].price

    // Strong positive momentum = high score
    score += priceChange * 500

    // Prefer volatile stocks (more opportunities for gains)
    score += company.volatility * 40

    // Check if trend is accelerating
    if (recentPrices.length === 3) {
      const change1 = recentPrices[1].price - recentPrices[0].price
      const change2 = company.currentPrice - recentPrices[1].price
      if (change2 > change1 && change2 > 0) {
        score += 60 // Accelerating uptrend - jump on it!
      }
    }

    // Recent strong performance (last turn)
    if (company.priceHistory.length >= 2) {
      const lastPrice = company.priceHistory[company.priceHistory.length - 2].price
      const lastChange = (company.currentPrice - lastPrice) / lastPrice
      score += lastChange * 300
    }

    // Slightly prefer growth companies
    score += company.growthRate * 50

    return score
  }

  shouldBuy(score: number, cash: number, price: number): boolean {
    // Buy aggressively if momentum is strong
    return score > 20 && cash > price * 5
  }

  shouldSell(holding: Holding, company: Company, score: number): boolean {
    // Sell quickly if momentum reverses or slows
    if (score < -15) return true

    // Also sell if we have modest gains and momentum is fading
    const currentValue = holding.shares * company.currentPrice
    const gainPercent = (currentValue - holding.totalCost) / holding.totalCost

    // Take profits quickly if momentum is neutral/negative
    if (gainPercent > 0.15 && score < 10) return true

    // Cut losses fast
    if (gainPercent < -0.1) return true

    return false
  }
}
