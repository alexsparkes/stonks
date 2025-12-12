import { Player, Company } from '../../types/game.types'

export interface TradeResult {
  success: boolean
  message: string
}

export function executeTrade(
  player: Player,
  company: Company,
  type: 'BUY' | 'SELL',
  shares: number,
  currentTurn: number
): { updatedPlayer: Player; result: TradeResult } {
  // Validation
  if (shares <= 0) {
    return {
      updatedPlayer: player,
      result: {
        success: false,
        message: 'Number of shares must be positive'
      }
    }
  }

  if (company.isBankrupt) {
    return {
      updatedPlayer: player,
      result: {
        success: false,
        message: 'Cannot trade bankrupt company'
      }
    }
  }

  const price = company.currentPrice
  const total = shares * price

  if (type === 'BUY') {
    return executeBuy(player, company.id, shares, price, total, currentTurn)
  } else {
    return executeSell(player, company.id, shares, price, total, currentTurn)
  }
}

function executeBuy(
  player: Player,
  companyId: string,
  shares: number,
  price: number,
  total: number,
  currentTurn: number
): { updatedPlayer: Player; result: TradeResult } {
  const portfolio = player.portfolio

  // Check if player has enough cash
  if (portfolio.cash < total) {
    return {
      updatedPlayer: player,
      result: {
        success: false,
        message: `Insufficient funds. Need $${total.toFixed(2)}, have $${portfolio.cash.toFixed(2)}`
      }
    }
  }

  // Create updated portfolio
  const newHoldings = [...portfolio.holdings]
  const existingHolding = newHoldings.find(h => h.companyId === companyId)

  if (existingHolding) {
    // Update existing holding
    const newTotalCost = existingHolding.totalCost + total
    const newShares = existingHolding.shares + shares
    existingHolding.averageCost = newTotalCost / newShares
    existingHolding.shares = newShares
    existingHolding.totalCost = newTotalCost
  } else {
    // Add new holding
    newHoldings.push({
      companyId,
      shares,
      averageCost: price,
      totalCost: total
    })
  }

  const updatedPlayer: Player = {
    ...player,
    portfolio: {
      ...portfolio,
      cash: portfolio.cash - total,
      holdings: newHoldings,
      transactionHistory: [
        ...portfolio.transactionHistory,
        {
          turn: currentTurn,
          companyId,
          type: 'BUY',
          shares,
          pricePerShare: price,
          total,
          timestamp: new Date()
        }
      ]
    }
  }

  return {
    updatedPlayer,
    result: {
      success: true,
      message: `Bought ${shares} shares for $${total.toFixed(2)}`
    }
  }
}

function executeSell(
  player: Player,
  companyId: string,
  shares: number,
  price: number,
  total: number,
  currentTurn: number
): { updatedPlayer: Player; result: TradeResult } {
  const portfolio = player.portfolio
  const holding = portfolio.holdings.find(h => h.companyId === companyId)

  if (!holding) {
    return {
      updatedPlayer: player,
      result: {
        success: false,
        message: 'You do not own shares of this company'
      }
    }
  }

  if (holding.shares < shares) {
    return {
      updatedPlayer: player,
      result: {
        success: false,
        message: `Insufficient shares. You own ${holding.shares}, trying to sell ${shares}`
      }
    }
  }

  // Create updated holdings
  const newHoldings = portfolio.holdings.map(h => {
    if (h.companyId === companyId) {
      const remainingShares = h.shares - shares
      if (remainingShares === 0) {
        return null // Will filter out
      }
      return {
        ...h,
        shares: remainingShares,
        totalCost: remainingShares * h.averageCost
      }
    }
    return h
  }).filter(h => h !== null) as typeof portfolio.holdings

  const updatedPlayer: Player = {
    ...player,
    portfolio: {
      ...portfolio,
      cash: portfolio.cash + total,
      holdings: newHoldings,
      transactionHistory: [
        ...portfolio.transactionHistory,
        {
          turn: currentTurn,
          companyId,
          type: 'SELL',
          shares,
          pricePerShare: price,
          total,
          timestamp: new Date()
        }
      ]
    }
  }

  return {
    updatedPlayer,
    result: {
      success: true,
      message: `Sold ${shares} shares for $${total.toFixed(2)}`
    }
  }
}
