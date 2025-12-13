import { Portfolio, Company, Holding } from '../../types/game.types'
import { STARTING_CASH } from '../../data/constants'

export function calculatePortfolioValue(
  portfolio: Portfolio,
  companies: Company[]
): number {
  // Calculate stock holdings value
  const stockValue = portfolio.holdings.reduce((total, holding) => {
    const company = companies.find(c => c.id === holding.companyId)
    if (!company || company.isBankrupt) return total
    return total + (holding.shares * company.currentPrice)
  }, 0)

  // Calculate short position value (negative if losing money)
  const shortValue = portfolio.shortPositions.reduce((total, short) => {
    const company = companies.find(c => c.id === short.companyId)
    if (!company) return total
    // Short P/L = (borrow price - current price) * shares - borrowing costs
    const profitLoss = (short.borrowPrice - company.currentPrice) * short.shares - short.borrowingCost
    return total + profitLoss + short.collateral // Add collateral back since it's locked
  }, 0)

  // Calculate options value (intrinsic value of in-the-money options)
  const optionsValue = portfolio.optionsContracts.reduce((total, option) => {
    if (option.exercised) return total
    const company = companies.find(c => c.id === option.companyId)
    if (!company) return total

    let intrinsicValue = 0
    if (option.type === 'CALL') {
      intrinsicValue = Math.max(0, (company.currentPrice - option.strikePrice) * option.shares)
    } else {
      intrinsicValue = Math.max(0, (option.strikePrice - company.currentPrice) * option.shares)
    }
    
    return total + intrinsicValue
  }, 0)

  return portfolio.cash + stockValue + shortValue + optionsValue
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
