import { Player, Company, LimitOrder, ShortPosition, OptionsContract, OrderType, OptionType, Transaction } from '../../types/game.types'

const generateId = () => `${Date.now()}-${Math.random().toString(36).substr(2, 9)}`;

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
  if (shares <= 0 || !isFinite(shares)) {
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
    existingHolding.shares = Number(newShares.toFixed(4)) // Round to 4 decimals
    existingHolding.totalCost = newTotalCost
  } else {
    // Add new holding
    newHoldings.push({
      companyId,
      shares: Number(shares.toFixed(4)), // Round to 4 decimals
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
      message: `Bought ${shares.toFixed(4)} shares for $${total.toFixed(2)}`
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
      if (remainingShares < 0.0001) { // Consider holdings < 0.0001 as zero
        return null // Will filter out
      }
      return {
        ...h,
        shares: Number(remainingShares.toFixed(4)), // Round to 4 decimals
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
          shares: Number(shares.toFixed(4)),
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
      message: `Sold ${shares.toFixed(4)} shares for $${total.toFixed(2)}`
    }
  }
}

/**
 * Place a limit order or stop-loss order
 */
export function placeLimitOrder(
  player: Player,
  companyId: string,
  type: OrderType,
  shares: number,
  targetPrice: number,
  currentTurn: number,
  expirationTurns?: number
): { updatedPlayer: Player; result: TradeResult } {
  if (shares <= 0 || targetPrice <= 0) {
    return {
      updatedPlayer: player,
      result: { success: false, message: 'Invalid order parameters' }
    };
  }

  const order: LimitOrder = {
    id: generateId(),
    playerId: player.id,
    companyId,
    type,
    shares,
    targetPrice,
    createdTurn: currentTurn,
    expirationTurn: expirationTurns ? currentTurn + expirationTurns : undefined
  };

  const updatedPlayer: Player = {
    ...player,
    portfolio: {
      ...player.portfolio,
      limitOrders: [...player.portfolio.limitOrders, order]
    }
  };

  return {
    updatedPlayer,
    result: {
      success: true,
      message: `${type} order placed: ${shares} shares at $${targetPrice.toFixed(2)}`
    }
  };
}

/**
 * Open a short position
 */
export function openShortPosition(
  player: Player,
  company: Company,
  shares: number,
  currentTurn: number
): { updatedPlayer: Player; result: TradeResult } {
  if (company.isBankrupt) {
    return {
      updatedPlayer: player,
      result: { success: false, message: 'Cannot short bankrupt company' }
    };
  }

  const borrowPrice = company.currentPrice;
  const collateralRequired = borrowPrice * shares * 1.5; // 150% collateral
  const proceeds = borrowPrice * shares;

  if (player.portfolio.cash < collateralRequired) {
    return {
      updatedPlayer: player,
      result: {
        success: false,
        message: `Insufficient collateral. Need $${collateralRequired.toFixed(2)}, have $${player.portfolio.cash.toFixed(2)}`
      }
    };
  }

  const shortPosition: ShortPosition = {
    id: generateId(),
    companyId: company.id,
    shares,
    borrowPrice,
    borrowTurn: currentTurn,
    borrowingCost: 0,
    collateral: collateralRequired
  };

  const updatedPlayer: Player = {
    ...player,
    portfolio: {
      ...player.portfolio,
      cash: player.portfolio.cash - collateralRequired + proceeds,
      shortPositions: [...player.portfolio.shortPositions, shortPosition],
      transactionHistory: [
        ...player.portfolio.transactionHistory,
        {
          turn: currentTurn,
          companyId: company.id,
          type: 'SHORT_OPEN',
          shares,
          pricePerShare: borrowPrice,
          total: proceeds,
          timestamp: new Date(),
          relatedId: shortPosition.id
        }
      ]
    }
  };

  return {
    updatedPlayer,
    result: {
      success: true,
      message: `Opened short position: ${shares} shares at $${borrowPrice.toFixed(2)}`
    }
  };
}

/**
 * Close a short position
 */
export function closeShortPosition(
  player: Player,
  shortPosition: ShortPosition,
  currentPrice: number,
  currentTurn: number
): { updatedPlayer: Player; result: TradeResult } {
  const buybackCost = currentPrice * shortPosition.shares;
  const collateralReturn = shortPosition.collateral;
  const profitLoss = (shortPosition.borrowPrice - currentPrice) * shortPosition.shares - shortPosition.borrowingCost;

  const updatedShortPositions = player.portfolio.shortPositions.filter(
    sp => sp.id !== shortPosition.id
  );

  const updatedPlayer: Player = {
    ...player,
    portfolio: {
      ...player.portfolio,
      cash: player.portfolio.cash + collateralReturn - buybackCost,
      shortPositions: updatedShortPositions,
      transactionHistory: [
        ...player.portfolio.transactionHistory,
        {
          turn: currentTurn,
          companyId: shortPosition.companyId,
          type: 'SHORT_CLOSE',
          shares: shortPosition.shares,
          pricePerShare: currentPrice,
          total: profitLoss,
          timestamp: new Date(),
          relatedId: shortPosition.id
        }
      ]
    }
  };

  return {
    updatedPlayer,
    result: {
      success: true,
      message: `Closed short position: ${profitLoss >= 0 ? 'Profit' : 'Loss'} of $${Math.abs(profitLoss).toFixed(2)}`
    }
  };
}

/**
 * Buy an options contract
 */
export function buyOptionsContract(
  player: Player,
  company: Company,
  type: OptionType,
  strikePrice: number,
  shares: number,
  premium: number,
  currentTurn: number,
  expirationTurns: number = 3 // Default 3 months
): { updatedPlayer: Player; result: TradeResult } {
  const totalCost = premium * shares;

  if (player.portfolio.cash < totalCost) {
    return {
      updatedPlayer: player,
      result: {
        success: false,
        message: `Insufficient funds. Need $${totalCost.toFixed(2)}, have $${player.portfolio.cash.toFixed(2)}`
      }
    };
  }

  const option: OptionsContract = {
    id: generateId(),
    playerId: player.id,
    companyId: company.id,
    type,
    strikePrice,
    premium,
    shares,
    purchaseTurn: currentTurn,
    expirationTurn: currentTurn + expirationTurns,
    exercised: false
  };

  const updatedPlayer: Player = {
    ...player,
    portfolio: {
      ...player.portfolio,
      cash: player.portfolio.cash - totalCost,
      optionsContracts: [...player.portfolio.optionsContracts, option],
      transactionHistory: [
        ...player.portfolio.transactionHistory,
        {
          turn: currentTurn,
          companyId: company.id,
          type: 'OPTION_BUY',
          shares,
          pricePerShare: premium,
          total: totalCost,
          timestamp: new Date(),
          relatedId: option.id
        }
      ]
    }
  };

  return {
    updatedPlayer,
    result: {
      success: true,
      message: `Bought ${type} option: ${shares} shares at strike $${strikePrice.toFixed(2)}`
    }
  };
}

/**
 * Exercise an options contract
 */
export function exerciseOption(
  player: Player,
  option: OptionsContract,
  currentPrice: number,
  currentTurn: number
): { updatedPlayer: Player; result: TradeResult } {
  // Check if option is in the money
  const isCall = option.type === 'CALL';
  const inTheMoney = isCall 
    ? currentPrice > option.strikePrice 
    : currentPrice < option.strikePrice;

  if (!inTheMoney) {
    return {
      updatedPlayer: player,
      result: {
        success: false,
        message: 'Option is not in the money'
      }
    };
  }

  const exerciseCost = isCall ? option.strikePrice * option.shares : 0;
  const exerciseProceeds = isCall ? 0 : option.strikePrice * option.shares;
  const profitLoss = isCall
    ? (currentPrice - option.strikePrice) * option.shares - (option.premium * option.shares)
    : (option.strikePrice - currentPrice) * option.shares - (option.premium * option.shares);

  if (isCall && player.portfolio.cash < exerciseCost) {
    return {
      updatedPlayer: player,
      result: {
        success: false,
        message: `Insufficient funds to exercise. Need $${exerciseCost.toFixed(2)}`
      }
    };
  }

  // Update holdings for call option
  let newHoldings = [...player.portfolio.holdings];
  if (isCall) {
    const existingHolding = newHoldings.find(h => h.companyId === option.companyId);
    if (existingHolding) {
      const newTotalCost = existingHolding.totalCost + exerciseCost;
      const newShares = existingHolding.shares + option.shares;
      existingHolding.averageCost = newTotalCost / newShares;
      existingHolding.shares = newShares;
      existingHolding.totalCost = newTotalCost;
    } else {
      newHoldings.push({
        companyId: option.companyId,
        shares: option.shares,
        averageCost: option.strikePrice,
        totalCost: exerciseCost
      });
    }
  }

  const updatedOptions = player.portfolio.optionsContracts.map(opt =>
    opt.id === option.id ? { ...opt, exercised: true } : opt
  );

  const cashChange = isCall ? -exerciseCost : exerciseProceeds;

  const updatedPlayer: Player = {
    ...player,
    portfolio: {
      ...player.portfolio,
      cash: player.portfolio.cash + cashChange,
      holdings: newHoldings,
      optionsContracts: updatedOptions,
      transactionHistory: [
        ...player.portfolio.transactionHistory,
        {
          turn: currentTurn,
          companyId: option.companyId,
          type: 'OPTION_EXERCISE',
          shares: option.shares,
          pricePerShare: option.strikePrice,
          total: profitLoss,
          timestamp: new Date(),
          relatedId: option.id
        }
      ]
    }
  };

  return {
    updatedPlayer,
    result: {
      success: true,
      message: `Exercised ${option.type} option: ${profitLoss >= 0 ? 'Profit' : 'Loss'} of $${Math.abs(profitLoss).toFixed(2)}`
    }
  };
}

/**
 * Cancel a limit order
 */
export function cancelLimitOrder(
  player: Player,
  orderId: string
): { updatedPlayer: Player; result: TradeResult } {
  const orderExists = player.portfolio.limitOrders.some(o => o.id === orderId);
  
  if (!orderExists) {
    return {
      updatedPlayer: player,
      result: { success: false, message: 'Order not found' }
    };
  }

  const updatedPlayer: Player = {
    ...player,
    portfolio: {
      ...player.portfolio,
      limitOrders: player.portfolio.limitOrders.filter(o => o.id !== orderId)
    }
  };

  return {
    updatedPlayer,
    result: { success: true, message: 'Order cancelled' }
  };
}
