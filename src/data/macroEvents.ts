import { GameEvent, Sector } from '../types/game.types';

type MacroEventTemplate = Omit<GameEvent, 'id' | 'turn'>;

export const macroEvents: MacroEventTemplate[] = [
  {
    type: 'macro',
    headline: 'Interest Rates Hiked by Central Bank',
    description: 'The Central Bank has raised interest rates to combat inflation, making borrowing more expensive. This is expected to cool down the economy.',
    impact: -0.03, // General market downturn
    sectorImpacts: {
      [Sector.FINANCE]: 0.04, // Banks profit from higher rates
      [Sector.TECH]: -0.06, // Growth stocks are sensitive to rates
      [Sector.CONSUMER_GOODS]: -0.04,
      [Sector.ENERGY]: -0.02,
      [Sector.HEALTHCARE]: -0.02,
    },
  },
  {
    type: 'macro',
    headline: 'Government Announces Green Energy Subsidies',
    description: 'A new government initiative will provide substantial subsidies for renewable energy companies, aiming to boost the green energy sector.',
    impact: 0.01, // Small overall market boost
    sectorImpacts: {
      [Sector.ENERGY]: 0.08, // Boost for energy sector
      [Sector.TECH]: 0.02, // Tech companies in the green space benefit
    },
  },
  {
    type: 'macro',
    headline: 'Supply Chain Disruptions Worsen',
    description: 'Global supply chain issues are intensifying, leading to increased costs and delays for many companies.',
    impact: -0.05,
    sectorImpacts: {
      [Sector.CONSUMER_GOODS]: -0.08,
      [Sector.TECH]: -0.06,
      [Sector.ENERGY]: 0.04, // Oil prices often rise
    },
  },
];
