import { Player, Company } from '../types/game.types'
import { STARTING_CASH } from '../data/constants'

/**
 * Get or backfill portfolio value history for a player
 * For existing games without history, reconstructs values from transaction history
 */
export function getPortfolioHistory(
  player: Player,
  companies: Company[],
  currentTurn: number
): { turn: number; value: number }[] {
  // If player already has history, return it
  if (player.portfolioValueHistory && player.portfolioValueHistory.length > 0) {
    return player.portfolioValueHistory
  }

  // Otherwise, backfill from transaction history
  return backfillPortfolioHistory(player, companies, currentTurn)
}

/**
 * Backfill portfolio history by replaying transactions
 * This is used for existing games that don't have history tracked
 */
function backfillPortfolioHistory(
  player: Player,
  companies: Company[],
  currentTurn: number
): { turn: number; value: number }[] {
  const history: { turn: number; value: number }[] = []

  // Start with initial cash
  let cash = STARTING_CASH
  const holdings: Map<string, { shares: number; totalCost: number }> = new Map()

  // Sort transactions by turn
  const sortedTransactions = [...player.portfolio.transactionHistory].sort((a, b) => a.turn - b.turn)

  // Get the latest turn from transactions
  const maxTurn = Math.max(currentTurn, sortedTransactions.length > 0 ? sortedTransactions[sortedTransactions.length - 1].turn : 1)

  // Replay each turn
  for (let turn = 1; turn <= maxTurn; turn++) {
    // Execute all transactions for this turn
    const turnTransactions = sortedTransactions.filter(t => t.turn === turn)

    for (const transaction of turnTransactions) {
      if (transaction.type === 'BUY') {
        cash -= transaction.total
        const holding = holdings.get(transaction.companyId) || { shares: 0, totalCost: 0 }
        holding.shares += transaction.shares
        holding.totalCost += transaction.total
        holdings.set(transaction.companyId, holding)
      } else if (transaction.type === 'SELL') {
        cash += transaction.total
        const holding = holdings.get(transaction.companyId)
        if (holding) {
          const costBasis = (holding.totalCost / holding.shares) * transaction.shares
          holding.shares -= transaction.shares
          holding.totalCost -= costBasis

          if (holding.shares <= 0) {
            holdings.delete(transaction.companyId)
          } else {
            holdings.set(transaction.companyId, holding)
          }
        }
      }
    }

    // Calculate portfolio value at this turn
    let stockValue = 0
    holdings.forEach((holding, companyId) => {
      const company = companies.find(c => c.id === companyId)
      if (company) {
        // Find the price at this turn from price history
        const pricePoint = company.priceHistory.find(p => p.turn === turn)
        const price = pricePoint ? pricePoint.price : company.currentPrice
        stockValue += holding.shares * price
      }
    })

    const portfolioValue = cash + stockValue
    history.push({ turn, value: portfolioValue })
  }

  return history
}

/**
 * Format portfolio history for charting
 * Converts turn numbers to readable labels (Y1 M1, Y1 M2, etc.)
 */
export function formatPortfolioHistoryForChart(
  history: { turn: number; value: number }[]
): { turn: number; value: number; label: string }[] {
  return history.map(point => {
    const year = Math.floor((point.turn - 1) / 12) + 1
    const month = ((point.turn - 1) % 12) + 1
    return {
      ...point,
      label: `Y${year} M${month}`
    }
  })
}
