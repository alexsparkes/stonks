import { GameState, Player, DividendPayment, Transaction, Company, LimitOrder, ShortPosition, OptionsContract } from '../../types/game.types'
import { updateCompanyPrice } from '../market/priceSimulator'
import { MONTHS_PER_YEAR } from '../../data/constants'
import { executeAITurn } from '../ai/decisionEngine'
import { updateSectorTrends } from '../market/sectorTrends';
import { EventManager } from '../events/eventManager'
import { generateEmailsForTurn } from './emailGenerator'
import { executeTrade, closeShortPosition } from './tradeExecutor'

/**
 * Process automatic orders (limit orders, stop-losses) and short positions
 */
function processAutomaticOrders(
  players: Player[],
  companies: Company[],
  currentTurn: number
): Player[] {
  return players.map(player => {
    let updatedPlayer = { ...player };
    const executedOrders: string[] = [];
    const expiredOrders: string[] = [];

    // Process each limit order
    for (const order of player.portfolio.limitOrders) {
      const company = companies.find(c => c.id === order.companyId);
      if (!company || company.isBankrupt) {
        expiredOrders.push(order.id);
        continue;
      }

      // Check expiration
      if (order.expirationTurn && currentTurn > order.expirationTurn) {
        expiredOrders.push(order.id);
        continue;
      }

      let shouldExecute = false;

      // Check if order conditions are met
      if (order.type === 'LIMIT_BUY' && company.currentPrice <= order.targetPrice) {
        shouldExecute = true;
      } else if (order.type === 'LIMIT_SELL' && company.currentPrice >= order.targetPrice) {
        shouldExecute = true;
      } else if (order.type === 'STOP_LOSS' && company.currentPrice <= order.targetPrice) {
        shouldExecute = true;
      }

      if (shouldExecute) {
        const tradeType = order.type === 'LIMIT_BUY' ? 'BUY' : 'SELL';
        const result = executeTrade(updatedPlayer, company, tradeType, order.shares, currentTurn);
        
        if (result.result.success) {
          updatedPlayer = result.updatedPlayer;
          executedOrders.push(order.id);
        }
      }
    }

    // Remove executed and expired orders
    updatedPlayer = {
      ...updatedPlayer,
      portfolio: {
        ...updatedPlayer.portfolio,
        limitOrders: updatedPlayer.portfolio.limitOrders.filter(
          o => !executedOrders.includes(o.id) && !expiredOrders.includes(o.id)
        )
      }
    };

    // Process short positions - apply borrowing fees (0.5% per month)
    const updatedShortPositions = updatedPlayer.portfolio.shortPositions.map(sp => {
      const company = companies.find(c => c.id === sp.companyId);
      if (!company) return sp;

      const monthlyFee = sp.borrowPrice * sp.shares * 0.005; // 0.5% monthly fee
      return {
        ...sp,
        borrowingCost: sp.borrowingCost + monthlyFee
      };
    });

    // Deduct borrowing fees from cash
    const totalBorrowingFees = updatedShortPositions.reduce(
      (sum, sp) => sum + (sp.borrowingCost - player.portfolio.shortPositions.find(p => p.id === sp.id)!.borrowingCost),
      0
    );

    if (totalBorrowingFees > 0) {
      updatedPlayer = {
        ...updatedPlayer,
        portfolio: {
          ...updatedPlayer.portfolio,
          cash: updatedPlayer.portfolio.cash - totalBorrowingFees,
          shortPositions: updatedShortPositions,
          transactionHistory: [
            ...updatedPlayer.portfolio.transactionHistory,
            {
              turn: currentTurn,
              companyId: '',
              type: 'BORROWING_FEE',
              shares: 0,
              pricePerShare: 0,
              total: -totalBorrowingFees,
              timestamp: new Date()
            }
          ]
        }
      };
    } else {
      updatedPlayer = {
        ...updatedPlayer,
        portfolio: {
          ...updatedPlayer.portfolio,
          shortPositions: updatedShortPositions
        }
      };
    }

    // Check for short position liquidation (if collateral insufficient due to price rise)
    for (const sp of updatedPlayer.portfolio.shortPositions) {
      const company = companies.find(c => c.id === sp.companyId);
      if (!company) continue;

      const currentValue = company.currentPrice * sp.shares;
      const requiredCollateral = currentValue * 1.5;

      // Force close if collateral is insufficient
      if (sp.collateral < requiredCollateral) {
        const result = closeShortPosition(updatedPlayer, sp, company.currentPrice, currentTurn);
        if (result.result.success) {
          updatedPlayer = result.updatedPlayer;
        }
      }
    }

    // Process expired options
    const expiredOptions = updatedPlayer.portfolio.optionsContracts.filter(
      opt => !opt.exercised && currentTurn > opt.expirationTurn
    );

    if (expiredOptions.length > 0) {
      const activeOptions = updatedPlayer.portfolio.optionsContracts.filter(
        opt => opt.exercised || currentTurn <= opt.expirationTurn
      );

      const expirationTransactions = expiredOptions.map(opt => ({
        turn: currentTurn,
        companyId: opt.companyId,
        type: 'OPTION_EXPIRE' as const,
        shares: opt.shares,
        pricePerShare: opt.premium,
        total: -(opt.premium * opt.shares),
        timestamp: new Date(),
        relatedId: opt.id
      }));

      updatedPlayer = {
        ...updatedPlayer,
        portfolio: {
          ...updatedPlayer.portfolio,
          optionsContracts: activeOptions,
          transactionHistory: [
            ...updatedPlayer.portfolio.transactionHistory,
            ...expirationTransactions
          ]
        }
      };
    }

    return updatedPlayer;
  });
}

/**
 * Process quarterly dividend payments
 * Dividends are paid on turns 3, 6, 9, 12, 15, etc.
 */
function processDividends(
  gameState: GameState,
  currentTurn: number
): { 
  updatedPlayers: Player[], 
  humanDividends: DividendPayment[] 
} {
  // Check if this is a dividend payment turn (every 3 months)
  if (currentTurn % 3 !== 0) {
    return { 
      updatedPlayers: [gameState.humanPlayer, ...gameState.aiPlayers],
      humanDividends: []
    };
  }

  const humanDividends: DividendPayment[] = [];
  const allPlayers = [gameState.humanPlayer, ...gameState.aiPlayers];

  // Process dividends for each player
  const updatedPlayers = allPlayers.map(player => {
    let totalDividendCash = 0;
    const newTransactions: Transaction[] = [];

    // Calculate dividends for each holding
    player.portfolio.holdings.forEach(holding => {
      const company = gameState.companies.find(c => c.id === holding.companyId);
      
      // Skip if company not found, is bankrupt, or has no dividend yield
      if (!company || company.isBankrupt || company.dividendYield === 0) {
        return;
      }

      // Calculate quarterly dividend per share
      const annualDividendPerShare = company.currentPrice * company.dividendYield;
      const quarterlyDividendPerShare = annualDividendPerShare / 4;
      const totalDividend = quarterlyDividendPerShare * holding.shares;

      totalDividendCash += totalDividend;

      // Create dividend transaction
      newTransactions.push({
        turn: currentTurn,
        companyId: company.id,
        type: 'DIVIDEND',
        shares: holding.shares,
        pricePerShare: quarterlyDividendPerShare,
        total: totalDividend,
        timestamp: new Date()
      });

      // Track for email generation (human player only)
      const dividendPayment: DividendPayment = {
        companyId: company.id,
        companyName: company.name,
        companyTicker: company.ticker,
        shares: holding.shares,
        dividendPerShare: quarterlyDividendPerShare,
        totalDividend: totalDividend
      };

      if (player.isHuman) {
        humanDividends.push(dividendPayment);
      }
    });

    // Return updated player with increased cash and dividend transactions
    if (totalDividendCash > 0) {
      return {
        ...player,
        portfolio: {
          ...player.portfolio,
          cash: player.portfolio.cash + totalDividendCash,
          transactionHistory: [
            ...player.portfolio.transactionHistory,
            ...newTransactions
          ]
        }
      };
    }

    return player;
  });

  return {
    updatedPlayers,
    humanDividends
  };
}

/**
 * Process a game turn
 * Phase 4: Now includes the complex event system!
 */
export function processTurn(gameState: GameState): GameState {
  const newTurn = gameState.currentTurn + 1

  // Step 1: Execute AI player turns (they trade before prices update)
  const updatedAIPlayers = gameState.aiPlayers.map(aiPlayer =>
    executeAITurn(aiPlayer, gameState.companies, newTurn)
  )

  // Step 2: Process events
  const eventManager = new EventManager(gameState);
  const { newEvents, updatedChains } = eventManager.processTurn(gameState);
  const allNews = [...gameState.newsEvents, ...newEvents];

  // Step 3: Update sector trends
  const updatedSectorTrends = updateSectorTrends(gameState.sectorTrends);

  // Step 4: Update all stock prices (with news and sector trends!)
  const updatedCompanies = gameState.companies.map(company => {
    const relevantNews = allNews.filter(
      event =>
        event.affectedCompanyId === company.id ||
        event.affectedSector === company.sector ||
        event.type === 'macro'
    )
    const sectorTrend = updatedSectorTrends[company.sector];
    return updateCompanyPrice(company, newTurn, sectorTrend, relevantNews)
  })

  // Step 4.3: Process automatic orders (limit orders, stop-losses, shorts, options)
  const playersAfterOrders = processAutomaticOrders(
    [gameState.humanPlayer, ...updatedAIPlayers],
    updatedCompanies,
    newTurn
  );

  // Step 4.5: Process quarterly dividends
  const dividendResult = processDividends(
    {
      ...gameState,
      companies: updatedCompanies,
      currentTurn: newTurn,
      humanPlayer: playersAfterOrders.find(p => p.isHuman)!,
      aiPlayers: playersAfterOrders.filter(p => !p.isHuman)
    },
    newTurn
  );

  // Extract updated human player and AI players
  const updatedHumanPlayer = dividendResult.updatedPlayers.find(p => p.isHuman)!;
  const finalAIPlayers = dividendResult.updatedPlayers.filter(p => !p.isHuman);

  // Step 5: Check for year end for email generation
  const isYearEnd = (gameState.currentTurn + 1) % MONTHS_PER_YEAR === 1 && (gameState.currentTurn + 1) > 1

  // Step 6: Generate emails based on new events and dividends
  const emailResult = generateEmailsForTurn(
    { ...gameState, humanPlayer: updatedHumanPlayer, companies: updatedCompanies },
    newEvents,
    isYearEnd,
    dividendResult.humanDividends
  );

  // Handle promotion if it occurred
  let finalHumanPlayer = updatedHumanPlayer;
  if (emailResult.promoted && emailResult.newLevel) {
    finalHumanPlayer = {
      ...updatedHumanPlayer,
      traderLevel: emailResult.newLevel
    };
  }

  return {
    ...gameState,
    currentTurn: newTurn,
    companies: updatedCompanies,
    humanPlayer: finalHumanPlayer,
    aiPlayers: finalAIPlayers,
    sectorTrends: updatedSectorTrends,
    newsEvents: allNews,
    activeEventChains: updatedChains,
    emails: [...gameState.emails, ...emailResult.emails],
    gameOver: emailResult.shouldTerminate || false,
    gameOverReason: emailResult.terminationData,
  }
}

