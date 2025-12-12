import { Company, NewsEvent, Sector } from '../../types/game.types'
import { newsTemplates } from '../../data/newsTemplates'

/**
 * Generate news events for the current turn
 * Creates 3-5 events affecting companies, sectors, or the whole market
 */
export function generateNewsEvents(
  turn: number,
  companies: Company[],
  sectors: Sector[]
): NewsEvent[] {
  const events: NewsEvent[] = []
  const numEvents = 3 + Math.floor(Math.random() * 3) // 3-5 events

  for (let i = 0; i < numEvents; i++) {
    const template = newsTemplates[Math.floor(Math.random() * newsTemplates.length)]
    const event = createNewsFromTemplate(template, companies, sectors, turn)
    events.push(event)
  }

  return events
}

function createNewsFromTemplate(
  template: typeof newsTemplates[0],
  companies: Company[],
  sectors: Sector[],
  turn: number
): NewsEvent {
  const templateText = template.templates[Math.floor(Math.random() * template.templates.length)]

  // Calculate impact within the template's range
  const [minImpact, maxImpact] = template.impactRange
  const impact = minImpact + Math.random() * (maxImpact - minImpact)

  let headline = templateText
  let affectedSector: Sector | undefined
  let affectedCompanyId: string | undefined

  if (template.targetType === 'SECTOR') {
    // Choose a sector (either from template's specific sectors or any sector)
    const availableSectors = template.affectedSectors || sectors
    affectedSector = availableSectors[Math.floor(Math.random() * availableSectors.length)]
    headline = headline.replace('{SECTOR}', formatSectorName(affectedSector))
  } else if (template.targetType === 'COMPANY') {
    // Choose a random non-bankrupt company
    const activeCompanies = companies.filter(c => !c.isBankrupt)
    if (activeCompanies.length > 0) {
      const company = activeCompanies[Math.floor(Math.random() * activeCompanies.length)]
      affectedCompanyId = company.id
      headline = headline.replace('{COMPANY}', company.name)
    }
  }
  // MARKET type doesn't need replacement

  return {
    id: `news-${turn}-${Date.now()}-${Math.random()}`,
    turn,
    headline,
    description: '', // Could add more detail later
    affectedSector,
    affectedCompanyId,
    impact,
    timestamp: new Date()
  }
}

function formatSectorName(sector: Sector): string {
  return sector.replace('_', ' ').toLowerCase()
    .split(' ')
    .map(word => word.charAt(0).toUpperCase() + word.slice(1))
    .join(' ')
}

/**
 * Get news events relevant to a specific company
 */
export function getRelevantNews(
  company: Company,
  allNews: NewsEvent[]
): NewsEvent[] {
  return allNews.filter(
    news =>
      news.affectedCompanyId === company.id ||
      news.affectedSector === company.sector ||
      (!news.affectedCompanyId && !news.affectedSector) // Market-wide news
  )
}
