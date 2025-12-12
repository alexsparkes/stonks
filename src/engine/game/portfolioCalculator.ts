import { Portfolio, Company, Holding } from '../../types/game.types'
import { STARTING_CASH } from '../../data/constants'

export function calculatePortfolioValue(
  portfolio: Portfolio,
  companies: Company[]
): number {
  const stockValue = portfolio.holdings.reduce((total, holding) => {
    const company = companies.find(c => c.id === holding.companyId)
    if (!company || company.isBankrupt) return total
    return total + (holding.shares * company.currentPrice)
  }, 0)

  return portfolio.cash + stockValue
}

export function calculateStockValue(
  portfolio: Portfolio,
  companies: Company[]
): number {
  return portfolio.holdings.reduce((total, holding) => {
    const company = companies.find(c => c.id === holding.companyId)
    if (!company || company.isBankrupt) return total
    return total + (holding.shares * company.currentPrice)
  }, 0)
}

export function calculateReturn(
  portfolio: Portfolio,
  companies: Company[]
): number {
  const currentValue = calculatePortfolioValue(portfolio, companies)
  return ((currentValue - STARTING_CASH) / STARTING_CASH) * 100
}

export function calculateReturnAmount(
  portfolio: Portfolio,
  companies: Company[]
): number {
  const currentValue = calculatePortfolioValue(portfolio, companies)
  return currentValue - STARTING_CASH
}

export function calculateHoldingValue(
  holding: Holding,
  company: Company | undefined
): number {
  if (!company || company.isBankrupt) return 0
  return holding.shares * company.currentPrice
}

export function calculateHoldingGainLoss(
  holding: Holding,
  company: Company | undefined
): { amount: number; percentage: number } {
  if (!company || company.isBankrupt) {
    return {
      amount: -holding.totalCost,
      percentage: -100
    }
  }

  const currentValue = holding.shares * company.currentPrice
  const amount = currentValue - holding.totalCost
  const percentage = (amount / holding.totalCost) * 100

  return { amount, percentage }
}
