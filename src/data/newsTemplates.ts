import { Sector } from '../types/game.types'

export interface NewsTemplate {
  templates: string[]
  targetType: 'SECTOR' | 'COMPANY' | 'MARKET'
  impactRange: [number, number] // Min and max impact
  affectedSectors?: Sector[] // Only for sector-specific templates
}

export const newsTemplates: NewsTemplate[] = [
  // Sector-wide positive news
  {
    templates: [
      '{SECTOR} sector rallies on strong earnings reports',
      'Analysts upgrade {SECTOR} stocks amid growing optimism',
      '{SECTOR} companies see surge in demand',
      'Breakthrough innovation drives {SECTOR} sector higher',
      '{SECTOR} stocks benefit from favorable regulations'
    ],
    targetType: 'SECTOR',
    impactRange: [0.05, 0.12]
  },

  // Sector-wide negative news
  {
    templates: [
      '{SECTOR} sector falls on regulatory concerns',
      'Market jitters hit {SECTOR} stocks',
      '{SECTOR} faces headwinds from economic data',
      'Analysts downgrade {SECTOR} amid uncertainty',
      '{SECTOR} sector retreats on profit-taking'
    ],
    targetType: 'SECTOR',
    impactRange: [-0.12, -0.05]
  },

  // Company-specific positive news
  {
    templates: [
      '{COMPANY} announces breakthrough product launch',
      '{COMPANY} reports record quarterly earnings',
      '{COMPANY} secures major contract deal',
      '{COMPANY} beats analyst expectations',
      '{COMPANY} unveils innovative new technology',
      '{COMPANY} expands into new markets',
      '{COMPANY} receives industry award recognition',
      'Rumors of a new product from {COMPANY} spark investor interest',
      'Rumors of a new product from {COMPANY} on Doomburg spark investor interest'
    ],
    targetType: 'COMPANY',
    impactRange: [0.08, 0.20]
  },

  // Company-specific negative news
  {
    templates: [
      '{COMPANY} misses quarterly earnings targets',
      '{COMPANY} CEO steps down amid controversy',
      '{COMPANY} faces lawsuit from regulators',
      '{COMPANY} recalls defective products',
      '{COMPANY} warns of slower growth ahead',
      '{COMPANY} loses key partnership deal',
      '{COMPANY} reports disappointing sales figures'
    ],
    targetType: 'COMPANY',
    impactRange: [-0.20, -0.08]
  },

  // Market-wide positive news
  {
    templates: [
      'Economic boom lifts all stocks higher',
      'Federal Reserve signals supportive policy',
      'Strong jobs report boosts market confidence',
      'Trade deal optimism drives broad rally',
      'Market reaches new highs on positive sentiment'
    ],
    targetType: 'MARKET',
    impactRange: [0.03, 0.08]
  },

  // Market-wide negative news
  {
    templates: [
      'Recession fears trigger market sell-off',
      'Interest rate hike concerns weigh on stocks',
      'Inflation worries spark broad decline',
      'Global economic uncertainty pressures markets',
      'Market correction underway as investors flee risk'
    ],
    targetType: 'MARKET',
    impactRange: [-0.08, -0.03]
  },

  // Tech-specific
  {
    templates: [
      'Tech stocks soar on AI innovation boom',
      'Cybersecurity concerns lift tech sector',
      'Cloud computing demand drives tech rally'
    ],
    targetType: 'SECTOR',
    affectedSectors: [Sector.TECH],
    impactRange: [0.06, 0.15]
  },

  // Finance-specific
  {
    templates: [
      'Banking stocks rise as lending increases',
      'Interest rate environment favors financial firms',
      'Insurance sector benefits from premium growth'
    ],
    targetType: 'SECTOR',
    affectedSectors: [Sector.FINANCE],
    impactRange: [0.05, 0.12]
  },

  // Healthcare-specific
  {
    templates: [
      'Healthcare stocks rally on FDA approvals',
      'Breakthrough drug trial results lift biotech',
      'Healthcare demand surge benefits sector'
    ],
    targetType: 'SECTOR',
    affectedSectors: [Sector.HEALTHCARE],
    impactRange: [0.06, 0.14]
  },

  // Energy-specific
  {
    templates: [
      'Oil prices surge boosting energy stocks',
      'Renewable energy sector gains momentum',
      'Energy demand spike lifts sector'
    ],
    targetType: 'SECTOR',
    affectedSectors: [Sector.ENERGY],
    impactRange: [0.05, 0.13]
  },

  // Consumer goods-specific
  {
    templates: [
      'Consumer spending boom lifts retail stocks',
      'Holiday shopping surge benefits consumer sector',
      'Brand strength drives consumer goods higher'
    ],
    targetType: 'SECTOR',
    affectedSectors: [Sector.CONSUMER_GOODS],
    impactRange: [0.04, 0.11]
  }
]
