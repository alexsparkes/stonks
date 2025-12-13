import { Link } from 'react-router-dom';
import { useGameStore } from '../../store/gameStore'
import { Card } from '../common/Card'
import { getDateForTurn } from '../../utils/date';
import { formatPercent } from '../../utils/formatting'

export function CompactNewsFeed() {
  const newsEvents = useGameStore(state => state.newsEvents)
  const companies = useGameStore(state => state.companies)
  const currentTurn = useGameStore(state => state.currentTurn)

  // Get latest news (sorted by turn, descending)
  const sortedNews = [...newsEvents].sort((a, b) => b.turn - a.turn)
  const displayNews = sortedNews.slice(0, 3)
  const hasMore = sortedNews.length > 3

  const getCompanyName = (companyId: string | undefined) => {
    if (!companyId) return null
    const company = companies.find(c => c.id === companyId)
    return company?.name
  }

  if (newsEvents.length === 0) {
    return (
      <Card title="Doomburg">
        <div className="text-center text-terminal-muted py-8">
          No news yet. Play a turn to see market events!
        </div>
      </Card>
    )
  }

  return (
    <Card title="Doomburg">
      <div className="space-y-2">
        {displayNews.map(news => {
          const isRecent = news.turn === currentTurn
          const impactPercent = news.impact * 100
          const impactColor = news.impact >= 0 ? 'text-neon-green' : 'text-red-400'
          const companyName = getCompanyName(news.affectedCompanyId)

          return (
            <div
              key={news.id}
              className={`bg-terminal-panel border rounded-lg p-3 ${
                isRecent ? 'border-terminal-accent' : 'border-terminal-border'
              }`}
            >
              <div className="flex items-start justify-between gap-2">
                <div className="flex-1 min-w-0">
                  {/* Turn badge */}
                  <div className="flex items-center gap-2 mb-1">
                    {isRecent && (
                      <span className="px-2 py-0.5 bg-terminal-accent text-terminal-bg text-xs rounded font-bold">
                        NEW
                      </span>
                    )}
                    <span className="text-xs text-terminal-muted font-mono">
                      {getDateForTurn(news.turn)}
                    </span>
                  </div>

                  {/* Headline */}
                  <h3 className="text-sm font-semibold text-terminal-text mb-1 leading-tight">
                    {news.headline}
                  </h3>

                  {/* Tags */}
                  <div className="flex items-center gap-2 text-xs">
                    <span className={`font-mono px-1.5 py-0.5 rounded text-xs ${
                      news.type === 'macro' ? 'bg-red-500 text-white' :
                      news.type === 'sector' ? 'bg-blue-500 text-white' :
                      news.type === 'chain' ? 'bg-purple-500 text-white' :
                      'bg-gray-500 text-white'
                    }`}>
                      {news.type}
                    </span>
                    {news.affectedSector && (
                      <span className="text-blue-300 font-mono">
                        {news.affectedSector.replace('_', ' ')}
                      </span>
                    )}
                    {companyName && (
                      <span className="text-purple-300 font-mono">
                        {companyName}
                      </span>
                    )}
                    {!news.affectedSector && !companyName && (
                      <span className="text-yellow-300 font-mono">
                        Market-wide
                      </span>
                    )}
                  </div>
                </div>

                {/* Impact */}
                <div className="text-right flex-shrink-0">
                  <div className={`font-mono text-lg font-bold ${impactColor}`}>
                    {formatPercent(impactPercent)}
                  </div>
                </div>
              </div>
            </div>
          )
        })}
      </div>

      {/* View More/Less Button */}
      {hasMore && (
        <Link
          to="/doomburg"
          className="block w-full mt-3 py-2 text-center text-terminal-accent hover:text-neon-cyan font-mono text-sm font-bold border border-terminal-border hover:border-terminal-accent rounded transition-colors"
        >
          VIEW ALL →
        </Link>
      )}
    </Card>
  )
}
