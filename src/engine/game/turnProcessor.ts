import { GameState } from '../../types/game.types'
import { updateCompanyPrice } from '../market/priceSimulator'
import { MONTHS_PER_YEAR } from '../../data/constants'
import { executeAITurn } from '../ai/decisionEngine'
import { updateSectorTrends } from '../market/sectorTrends';
import { EventManager } from '../events/eventManager'
import { generateEmailsForTurn } from './emailGenerator'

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

  // Step 5: Check for year end for email generation
  const isYearEnd = (gameState.currentTurn + 1) % MONTHS_PER_YEAR === 1 && (gameState.currentTurn + 1) > 1

  // Step 6: Generate emails based on new events
  const emailResult = generateEmailsForTurn(gameState, newEvents, isYearEnd);

  return {
    ...gameState,
    currentTurn: newTurn,
    companies: updatedCompanies,
    aiPlayers: updatedAIPlayers,
    sectorTrends: updatedSectorTrends,
    newsEvents: allNews,
    activeEventChains: updatedChains,
    emails: [...gameState.emails, ...emailResult.emails],
    gameOver: emailResult.shouldTerminate || false,
    gameOverReason: emailResult.terminationData,
  }
}

