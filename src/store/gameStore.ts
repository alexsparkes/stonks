import { create } from 'zustand'
import { persist } from 'zustand/middleware'
import { GameState, Player, Sector, LeaderboardEntry, AIStrategyType, Email, OrderType, OptionType, ShortPosition } from '../types/game.types'
import { generateInitialCompanies } from '../data/initialCompanies'
import { generateHistoricalData } from '../engine/game/pregeneration'
import { STARTING_CASH } from '../data/constants'
import { processTurn } from '../engine/game/turnProcessor'
import { 
  executeTrade, 
  TradeResult, 
  placeLimitOrder, 
  openShortPosition, 
  closeShortPosition, 
  buyOptionsContract, 
  exerciseOption,
  cancelLimitOrder
} from '../engine/game/tradeExecutor'
import { generateCalendarEvents } from '../engine/game/calendar';
import {
  calculatePortfolioValue,
  calculateStockValue,
  calculateReturn,
  calculateReturnAmount
} from '../engine/game/portfolioCalculator'
import { formatCurrency } from '../utils/formatting'

interface GameStore extends GameState {
  // Actions
  initializeGame: () => void
  startGame: () => void
  setPlayerName: (name: string) => void
  advanceTurn: () => void
  makeTrade: (companyId: string, type: 'BUY' | 'SELL', shares: number) => TradeResult
  placeLimitOrder: (companyId: string, type: OrderType, shares: number, targetPrice: number, expirationTurns?: number) => TradeResult
  cancelLimitOrder: (orderId: string) => TradeResult
  openShort: (companyId: string, shares: number) => TradeResult
  closeShort: (shortPositionId: string) => TradeResult
  buyOption: (companyId: string, type: OptionType, strikePrice: number, shares: number, premium: number, expirationTurns?: number) => TradeResult
  exerciseOption: (optionId: string) => TradeResult
  resetGame: () => void
  markEmailAsRead: (emailId: string) => void
  markNewsAsRead: (newsId: string) => void
  toggleWatchlist: (companyId: string) => void

  // Selectors
  getLeaderboard: () => LeaderboardEntry[]
  getPortfolioValue: (playerId: string) => number
  getCompanyById: (companyId: string) => ReturnType<typeof gameStore.getState>['companies'][0] | undefined
}

function createInitialPlayer(): Player {
  return {
    id: 'human-player',
    name: 'You',
    isHuman: true,
    watchlist: [],
    portfolio: {
      playerId: 'human-player',
      cash: STARTING_CASH,
      holdings: [],
      transactionHistory: [],
      shortPositions: [],
      limitOrders: [],
      optionsContracts: []
    },
    portfolioValueHistory: [{ turn: 1, value: STARTING_CASH }],
    traderLevel: 1, // Start as Junior Trader
  }
}

function createAIPlayers(): Player[] {
  const aiConfigs = [
    { id: 'ai-warren', name: 'Warren', strategy: AIStrategyType.VALUE_INVESTOR },
    { id: 'ai-flash', name: 'Flash', strategy: AIStrategyType.MOMENTUM_TRADER },
    { id: 'ai-rebel', name: 'Rebel', strategy: AIStrategyType.CONTRARIAN }
  ]

  return aiConfigs.map(config => ({
    id: config.id,
    name: config.name,
    isHuman: false,
    aiStrategy: config.strategy,
    watchlist: [],
    portfolio: {
      playerId: config.id,
      cash: STARTING_CASH,
      holdings: [],
      transactionHistory: [],
      shortPositions: [],
      limitOrders: [],
      optionsContracts: []
    },
    portfolioValueHistory: [{ turn: 1, value: STARTING_CASH }],
  }))
}

function createInitialState(): GameState {
  // Generate companies and populate with 12 months of historical data
  const rawCompanies = generateInitialCompanies();
  const companies = generateHistoricalData(rawCompanies, 12, '2025-01-01');
  const calendarEvents = generateCalendarEvents(companies, 1);

  const welcomeEmail: Email = {
    id: 'welcome-email-1',
    turn: 1,
    sender: 'HR, Stonks Inc.',
    subject: 'Welcome to the Team, Junior Trader!',
    body: `Welcome to Stonks Inc.!

We're thrilled to have you on board as our newest Junior Trader. This is a fast-paced environment where results matter.

Your performance will be reviewed at the end of each year. As a Junior Trader, your goal is to achieve a portfolio return of at least 15%.

Exceed expectations (30%+ returns) and you'll be promoted to Senior Trader with increased responsibilities and targets.

Failure to meet the minimum target will result in a formal review, and repeated underperformance may lead to termination of your contract.

We've credited your trading account with ${formatCurrency(STARTING_CASH)}. Use it wisely.

Now, get out there and make some money!

Best,

The Management`,
    read: false,
  };

  return {
    gameStarted: false,
    gameOver: false,
    gameOverReason: undefined,
    playerName: "Trader",
    currentTurn: 1,
    isProcessingTurn: false,
    gameStartDate: '2025-01-01',
    humanPlayer: createInitialPlayer(),
    aiPlayers: createAIPlayers(),
    companies,
    sectorTrends: {
      [Sector.TECH]: 0,
      [Sector.FINANCE]: 0,
      [Sector.HEALTHCARE]: 0,
      [Sector.ENERGY]: 0,
      [Sector.CONSUMER_GOODS]: 0
    },
    newsEvents: [],
    yearlyAwards: [],
    calendarEvents,
    activeEventChains: [],
    emails: [welcomeEmail],
  }
}

export const useGameStore = create<GameStore>()(
  persist(
    (set, get) => ({
      // Initial state
      ...createInitialState(),

      // Actions
      initializeGame: () => {
        set(createInitialState())
      },

      startGame: () => {
        set({ gameStarted: true })
      },

      setPlayerName: (name: string) => {
        set({ playerName: name })
      },

      advanceTurn: () => {
        const state = get()
        if (state.isProcessingTurn) return

        set({ isProcessingTurn: true })

        // Process turn (updates prices, increments turn)
        const newState = processTurn(state)

        if (newState.currentTurn % 12 === 1) {
          const newYear = Math.floor(newState.currentTurn / 12) + 1;
          const newCalendarEvents = generateCalendarEvents(newState.companies, newYear);
          newState.calendarEvents = [...newState.calendarEvents, ...newCalendarEvents];
        }

        // Track portfolio values for all players
        const humanPortfolioValue = calculatePortfolioValue(newState.humanPlayer.portfolio, newState.companies)
        const updatedHumanPlayer = {
          ...newState.humanPlayer, // This includes the updated traderLevel from processTurn
          portfolioValueHistory: [
            ...(newState.humanPlayer.portfolioValueHistory || []),
            { turn: newState.currentTurn, value: humanPortfolioValue }
          ]
        }

        const updatedAIPlayers = newState.aiPlayers.map(aiPlayer => {
          const portfolioValue = calculatePortfolioValue(aiPlayer.portfolio, newState.companies)
          return {
            ...aiPlayer,
            portfolioValueHistory: [
              ...(aiPlayer.portfolioValueHistory || []),
              { turn: newState.currentTurn, value: portfolioValue }
            ]
          }
        })

        set({
          ...newState,
          humanPlayer: updatedHumanPlayer,
          aiPlayers: updatedAIPlayers,
          isProcessingTurn: false
        })
      },

      makeTrade: (companyId: string, type: 'BUY' | 'SELL', shares: number): TradeResult => {
        const state = get()
        const company = state.companies.find(c => c.id === companyId)

        if (!company) {
          return {
            success: false,
            message: 'Company not found'
          }
        }

        const { updatedPlayer, result } = executeTrade(
          state.humanPlayer,
          company,
          type,
          shares,
          state.currentTurn
        )

        if (result.success) {
          // If a stock is bought, automatically add it to the watchlist
          if (type === 'BUY') {
            const currentWatchlist = updatedPlayer.watchlist || [];
            if (!currentWatchlist.includes(companyId)) {
              updatedPlayer.watchlist = [...currentWatchlist, companyId];
            }
          }
          set({
            humanPlayer: updatedPlayer
          })
        }

        return result
      },

      placeLimitOrder: (companyId: string, type: OrderType, shares: number, targetPrice: number, expirationTurns?: number): TradeResult => {
        const state = get()
        const { updatedPlayer, result } = placeLimitOrder(
          state.humanPlayer,
          companyId,
          type,
          shares,
          targetPrice,
          state.currentTurn,
          expirationTurns
        )

        if (result.success) {
          set({ humanPlayer: updatedPlayer })
        }

        return result
      },

      cancelLimitOrder: (orderId: string): TradeResult => {
        const state = get()
        const { updatedPlayer, result } = cancelLimitOrder(state.humanPlayer, orderId)

        if (result.success) {
          set({ humanPlayer: updatedPlayer })
        }

        return result
      },

      openShort: (companyId: string, shares: number): TradeResult => {
        const state = get()
        const company = state.companies.find(c => c.id === companyId)

        if (!company) {
          return { success: false, message: 'Company not found' }
        }

        const { updatedPlayer, result } = openShortPosition(
          state.humanPlayer,
          company,
          shares,
          state.currentTurn
        )

        if (result.success) {
          set({ humanPlayer: updatedPlayer })
        }

        return result
      },

      closeShort: (shortPositionId: string): TradeResult => {
        const state = get()
        const shortPosition = state.humanPlayer.portfolio.shortPositions.find(
          sp => sp.id === shortPositionId
        )

        if (!shortPosition) {
          return { success: false, message: 'Short position not found' }
        }

        const company = state.companies.find(c => c.id === shortPosition.companyId)

        if (!company) {
          return { success: false, message: 'Company not found' }
        }

        const { updatedPlayer, result } = closeShortPosition(
          state.humanPlayer,
          shortPosition,
          company.currentPrice,
          state.currentTurn
        )

        if (result.success) {
          set({ humanPlayer: updatedPlayer })
        }

        return result
      },

      buyOption: (companyId: string, type: OptionType, strikePrice: number, shares: number, premium: number, expirationTurns?: number): TradeResult => {
        const state = get()
        const company = state.companies.find(c => c.id === companyId)

        if (!company) {
          return { success: false, message: 'Company not found' }
        }

        const { updatedPlayer, result } = buyOptionsContract(
          state.humanPlayer,
          company,
          type,
          strikePrice,
          shares,
          premium,
          state.currentTurn,
          expirationTurns
        )

        if (result.success) {
          set({ humanPlayer: updatedPlayer })
        }

        return result
      },

      exerciseOption: (optionId: string): TradeResult => {
        const state = get()
        const option = state.humanPlayer.portfolio.optionsContracts.find(
          opt => opt.id === optionId
        )

        if (!option) {
          return { success: false, message: 'Option not found' }
        }

        if (option.exercised) {
          return { success: false, message: 'Option already exercised' }
        }

        if (state.currentTurn > option.expirationTurn) {
          return { success: false, message: 'Option expired' }
        }

        const company = state.companies.find(c => c.id === option.companyId)

        if (!company) {
          return { success: false, message: 'Company not found' }
        }

        const { updatedPlayer, result } = exerciseOption(
          state.humanPlayer,
          option,
          company.currentPrice,
          state.currentTurn
        )

        if (result.success) {
          set({ humanPlayer: updatedPlayer })
        }

        return result
      },

      resetGame: () => {
        set(createInitialState())
      },

      markEmailAsRead: (emailId: string) => {
        set(state => ({
          emails: state.emails.map(email =>
            email.id === emailId ? { ...email, read: true } : email
          ),
        }));
      },

      markNewsAsRead: (newsId: string) => {
        set(state => ({
          newsEvents: state.newsEvents.map(news =>
            news.id === newsId ? { ...news, read: true } : news
          ),
        }));
      },

      toggleWatchlist: (companyId: string) => {
        set(state => {
          const watchlist = state.humanPlayer.watchlist;
          const isInWatchlist = watchlist.includes(companyId);
          const newWatchlist = isInWatchlist
            ? watchlist.filter(id => id !== companyId)
            : [...watchlist, companyId];
          
          return {
            humanPlayer: {
              ...state.humanPlayer,
              watchlist: newWatchlist,
            }
          }
        });
      },

      // Selectors
      getLeaderboard: (): LeaderboardEntry[] => {
        const state = get()
        const allPlayers = [state.humanPlayer, ...state.aiPlayers]

        const entries = allPlayers.map(player => {
          const portfolioValue = calculatePortfolioValue(player.portfolio, state.companies)
          const stockValue = calculateStockValue(player.portfolio, state.companies)
          const cashValue = player.portfolio.cash
          const totalReturn = calculateReturn(player.portfolio, state.companies)
          const totalReturnAmount = calculateReturnAmount(player.portfolio, state.companies)

          return {
            playerId: player.id,
            playerName: player.name,
            portfolioValue,
            cashValue,
            stockValue,
            totalReturn,
            totalReturnAmount,
            rank: 0 // Will be set after sorting
          }
        })

        // Sort by portfolio value (descending)
        entries.sort((a, b) => b.portfolioValue - a.portfolioValue)

        // Assign ranks
        entries.forEach((entry, index) => {
          entry.rank = index + 1
        })

        return entries
      },

      getPortfolioValue: (playerId: string): number => {
        const state = get()
        const player = playerId === state.humanPlayer.id
          ? state.humanPlayer
          : state.aiPlayers.find(p => p.id === playerId)

        if (!player) return 0
        return calculatePortfolioValue(player.portfolio, state.companies)
      },

      getCompanyById: (companyId: string) => {
        const state = get()
        return state.companies.find(c => c.id === companyId)
      }
    }),
    {
      name: 'stonks-game-storage',
      version: 1,
    }
  )
)

export const gameStore = useGameStore
