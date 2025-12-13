// Core game type definitions

export enum Sector {
  TECH = 'TECH',
  FINANCE = 'FINANCE',
  HEALTHCARE = 'HEALTHCARE',
  ENERGY = 'ENERGY',
  CONSUMER_GOODS = 'CONSUMER_GOODS'
}

export interface PricePoint {
  turn: number;
  open: number;
  high: number;
  low: number;
  close: number;
  date: Date;
}

export interface Company {
  id: string
  name: string
  ticker: string
  sector: Sector

  // Fundamentals
  peRatio: number
  revenue: number        // In millions
  dividendYield: number  // 0-0.10 (0-10%)
  marketCap: number      // In millions

  // Price data
  currentPrice: number
  priceHistory: PricePoint[]

  // State
  volatility: number     // 0-1, affects price swings
  growthRate: number     // -0.5 to 0.5, yearly growth tendency
  isBankrupt: boolean
}

export interface Holding {
  companyId: string
  shares: number
  averageCost: number    // Average price paid per share
  totalCost: number      // Total invested
}

export interface Transaction {
  turn: number
  companyId: string
  type: 'BUY' | 'SELL'
  shares: number
  pricePerShare: number
  total: number
  timestamp: Date
}

export interface Portfolio {
  playerId: string
  cash: number
  holdings: Holding[]
  transactionHistory: Transaction[]
}

export enum AIStrategyType {
  VALUE_INVESTOR = 'VALUE_INVESTOR',
  MOMENTUM_TRADER = 'MOMENTUM_TRADER',
  CONTRARIAN = 'CONTRARIAN',
  DIVIDEND_FOCUSED = 'DIVIDEND_FOCUSED',
  SECTOR_SPECIALIST = 'SECTOR_SPECIALIST'
}

export interface Player {
  id: string
  name: string
  isHuman: boolean
  portfolio: Portfolio
  watchlist: string[]
  aiStrategy?: AIStrategyType
  portfolioValueHistory?: { turn: number; value: number }[]
}

export type GameEventType = 'company' | 'sector' | 'macro' | 'chain';

export interface GameEvent {
  id: string;
  turn: number;
  type: GameEventType;
  headline: string;
  description: string;
  impact: number;
  read: boolean;
  // For company/sector events
  affectedCompanyId?: string;
  affectedSector?: Sector;
  // For macro events
  sectorImpacts?: Partial<Record<Sector, number>>;
  // For event chains
  chainId?: string;
  chainStep?: number;
}

export interface NewsArticle {
  id: string;
  turn: number;
  headline: string;
  timestamp: Date;
}

export interface EventChain {
  id: string;
  name: string;
  currentStep: number;
  affectedCompanyId?: string;
  nextTrigger: (gameState: GameState) => boolean;
  steps: Omit<GameEvent, 'id' | 'turn' | 'type' | 'chainId' | 'chainStep'>[];
}

export interface YearlyAward {
  year: number
  awards: {
    richestPlayer: { playerId: string; value: number }
    bestReturns: { playerId: string; percentage: number }
    mostTrades: { playerId: string; count: number }
    biggestGain: { playerId: string; amount: number; companyId: string }
    sectorChampions: Record<Sector, { playerId: string; value: number }>
  }
}

export interface LeaderboardEntry {
  playerId: string
  playerName: string
  portfolioValue: number
  cashValue: number
  stockValue: number
  totalReturn: number      // Percentage
  totalReturnAmount: number // Dollar amount
  rank: number
}

export interface CalendarEvent {
  turn: number;
  type: 'Earnings Report' | 'IPO';
  companyId: string;
}

export interface Email {
  id: string;
  turn: number;
  sender: string;
  subject: string;
  body: string;
  read: boolean;
}

export interface GameState {
  // Core state
  gameStarted: boolean
  gameOver: boolean
  gameOverReason?: {
    year: number
    annualReturn: number
    portfolioValue: number
    startValue: number
  }
  playerName: string
  currentTurn: number
  isProcessingTurn: boolean
  gameStartDate: string;

  // Players
  humanPlayer: Player
  aiPlayers: Player[]

  // Market
  companies: Company[]
  sectorTrends: Record<Sector, number> // -1 to 1 trend
  newsEvents: GameEvent[]
  calendarEvents: CalendarEvent[];
  activeEventChains: EventChain[];
  emails: Email[];

  // Awards
  yearlyAwards: YearlyAward[]
}

// AI Strategy interface
export interface AIStrategy {
  name: string
  description: string
  evaluate(company: Company, portfolio: Portfolio, market: Company[]): number
  shouldBuy(score: number, cash: number, price: number): boolean
  shouldSell(holding: Holding, company: Company, score: number): boolean
}
