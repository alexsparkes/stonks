import { Player, Company, AIStrategyType } from '../../types/game.types'
import { ValueInvestorStrategy } from './strategies/valueInvestor'
import { MomentumTraderStrategy } from './strategies/momentumTrader'
import { ContrarianStrategy } from './strategies/contrarian'
import { executeTrade } from '../game/tradeExecutor'

// Map AI strategy types to their implementations
const strategyMap = {
  [AIStrategyType.VALUE_INVESTOR]: new ValueInvestorStrategy(),
  [AIStrategyType.MOMENTUM_TRADER]: new MomentumTraderStrategy(),
  [AIStrategyType.CONTRARIAN]: new ContrarianStrategy(),
  // Phase 4 will add more strategies
  [AIStrategyType.DIVIDEND_FOCUSED]: new ValueInvestorStrategy(), // Placeholder
  [AIStrategyType.SECTOR_SPECIALIST]: new ValueInvestorStrategy(), // Placeholder
}

/**
 * Execute AI player's turn - make buy/sell decisions
 */
export function executeAITurn(
  aiPlayer: Player,
  companies: Company[],
  currentTurn: number
): Player {
  if (!aiPlayer.aiStrategy) {
    return aiPlayer // Not an AI player
  }

  const strategy = strategyMap[aiPlayer.aiStrategy]
  let updatedPlayer = { ...aiPlayer }

  // Phase 1: Sell decisions (evaluate current holdings)
  const sellDecisions: string[] = []

  updatedPlayer.portfolio.holdings.forEach(holding => {
    const company = companies.find(c => c.id === holding.companyId)
    if (!company) return

    const score = strategy.evaluate(company, updatedPlayer.portfolio, companies)

    if (strategy.shouldSell(holding, company, score)) {
      sellDecisions.push(holding.companyId)
    }
  })

  // Execute sells
  sellDecisions.forEach(companyId => {
    const holding = updatedPlayer.portfolio.holdings.find(h => h.companyId === companyId)
    const company = companies.find(c => c.id === companyId)

    if (holding && company) {
      const { updatedPlayer: newPlayer } = executeTrade(
        updatedPlayer,
        company,
        'SELL',
        holding.shares,
        currentTurn
      )
      updatedPlayer = newPlayer
    }
  })

  // Phase 2: Buy decisions (evaluate all companies)
  interface ScoredCompany {
    company: Company
    score: number
  }

  const scoredCompanies: ScoredCompany[] = companies
    .filter(c => !c.isBankrupt)
    .map(company => ({
      company,
      score: strategy.evaluate(company, updatedPlayer.portfolio, companies)
    }))
    .sort((a, b) => b.score - a.score) // Sort by score descending

  // Try to buy top opportunities (max 3 new positions per turn)
  let buyAttempts = 0
  const maxBuysPerTurn = 3

  for (const { company, score } of scoredCompanies) {
    if (buyAttempts >= maxBuysPerTurn) break

    const canBuy = strategy.shouldBuy(
      score,
      updatedPlayer.portfolio.cash,
      company.currentPrice
    )

    if (canBuy) {
      // Invest 15-25% of available cash
      const investmentPercent = 0.15 + Math.random() * 0.10
      const investAmount = updatedPlayer.portfolio.cash * investmentPercent
      const shares = Math.floor(investAmount / company.currentPrice)

      if (shares > 0) {
        const { updatedPlayer: newPlayer, result } = executeTrade(
          updatedPlayer,
          company,
          'BUY',
          shares,
          currentTurn
        )

        if (result.success) {
          updatedPlayer = newPlayer
          buyAttempts++
        }
      }
    }
  }

  return updatedPlayer
}

/**
 * Get AI strategy information for display
 */
export function getStrategyInfo(strategyType: AIStrategyType) {
  const strategy = strategyMap[strategyType]
  return {
    name: strategy.name,
    description: strategy.description
  }
}
