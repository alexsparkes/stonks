import { TraderLevelConfig } from '../types/game.types'

export const TRADER_LEVELS: TraderLevelConfig[] = [
  {
    level: 1,
    title: 'Junior Trader',
    requiredReturn: 0.15,      // 15% to survive
    promotionReturn: 0.30      // 30% to get promoted
  },
  {
    level: 2,
    title: 'Senior Trader',
    requiredReturn: 0.20,      // 20% to survive
    promotionReturn: 0.40      // 40% to get promoted
  },
  {
    level: 3,
    title: 'Lead Trader',
    requiredReturn: 0.25,      // 25% to survive
    promotionReturn: 0.50      // 50% to get promoted
  },
  {
    level: 4,
    title: 'VP of Trading',
    requiredReturn: 0.30,      // 30% to survive
    promotionReturn: 0.60      // 60% to get promoted
  },
  {
    level: 5,
    title: 'Managing Director',
    requiredReturn: 0.35,      // 35% to survive
    // No promotion beyond this level
  }
]

export function getTraderLevelConfig(level: number): TraderLevelConfig {
  return TRADER_LEVELS.find(l => l.level === level) || TRADER_LEVELS[0]
}

export function getNextLevelConfig(currentLevel: number): TraderLevelConfig | null {
  return TRADER_LEVELS.find(l => l.level === currentLevel + 1) || null
}
