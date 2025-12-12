import { GameState, Sector } from '../../types/game.types'
import { updateCompanyPrice } from '../market/priceSimulator'
import { MONTHS_PER_YEAR } from '../../data/constants'
import { executeAITurn } from '../ai/decisionEngine'
import { generateNewsEvents, getRelevantNews } from '../market/newsGenerator'
import { updateSectorTrends } from '../market/sectorTrends'

/**
 * Process a game turn
 * Phase 3: Now includes news generation and sector trends!
 */
export function processTurn(gameState: GameState): GameState {
  const newTurn = gameState.currentTurn + 1

  // Step 1: Execute AI player turns (they trade before prices update)
  const updatedAIPlayers = gameState.aiPlayers.map(aiPlayer =>
    executeAITurn(aiPlayer, gameState.companies, newTurn)
  )

  // Step 2: Generate news events
  const newsEvents = generateNewsEvents(
    newTurn,
    gameState.companies,
    Object.values(Sector)
  )
  const allNews = [...gameState.newsEvents, ...newsEvents]

  // Step 3: Update sector trends
  const updatedSectorTrends = updateSectorTrends(gameState.sectorTrends)

  // Step 4: Update all stock prices (with news and sector trends!)
  const updatedCompanies = gameState.companies.map(company => {
    const relevantNews = getRelevantNews(company, newsEvents)
    const sectorTrend = updatedSectorTrends[company.sector]

    return updateCompanyPrice(company, newTurn, sectorTrend, relevantNews)
  })

  // Step 5: Check for year end (every 12 turns)
  const isYearEnd = newTurn % MONTHS_PER_YEAR === 1 && newTurn > 1
  const newYear = isYearEnd ? gameState.gameYear + 1 : gameState.gameYear

  return {
    ...gameState,
    currentTurn: newTurn,
    gameYear: newYear,
    companies: updatedCompanies,
    aiPlayers: updatedAIPlayers,
    sectorTrends: updatedSectorTrends,
    newsEvents: allNews
  }
}
