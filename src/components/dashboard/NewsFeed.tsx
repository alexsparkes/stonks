import { useGameStore } from '../../store/gameStore'
import { getDateForTurn } from '../../utils/date';
import { Card } from '../common/Card'
import { formatPercent } from '../../utils/formatting'

export function NewsFeed({ showAll = false }: { showAll?: boolean }) {
  const newsEvents = useGameStore(state => state.newsEvents)
  const companies = useGameStore(state => state.companies)
  const currentTurn = useGameStore(state => state.currentTurn)

  const sortedNews = [...newsEvents].sort((a, b) => b.turn - a.turn)
  const displayNews = showAll ? sortedNews : sortedNews.slice(0, 10)

  const getCompanyName = (companyId: string | undefined) => {
    if (!companyId) return null
    const company = companies.find(c => c.id === companyId)
    return company?.name
  }

  return (
    <Card title="Doomburg">
      {displayNews.length === 0 ? (
        <div className="text-center text-gray-400 py-8">
          No news yet. Click "End Turn" to see market events!
        </div>
      ) : (
        <div className="space-y-3">
          {displayNews.map(news => {
            const isRecent = news.turn === currentTurn
            const impactPercent = news.impact * 100
            const impactColor =
              news.impact >= 0 ? 'text-green-400' : 'text-red-400'
            const companyName = getCompanyName(news.affectedCompanyId)

            return (
              <div
                key={news.id}
                className={`p-4 rounded-lg ${
                  isRecent ? 'bg-blue-900 border border-blue-500' : 'bg-gray-700'
                }`}
              >
                <div className="flex items-start justify-between gap-4">
                  <div className="flex-1">
                    <div className="flex items-center gap-2 mb-1">
                      {isRecent && (
                        <span className="px-2 py-0.5 bg-blue-600 text-blue-100 text-xs rounded font-semibold">
                          NEW
                        </span>
                      )}
                      <span className="text-xs text-gray-400">
                        {getDateForTurn(news.turn)}
                      </span>
                    </div>
                    <h3 className="font-semibold text-white mb-1">
                      {news.headline}
                    </h3>
                    <div className="flex items-center gap-3 text-sm">
                      <span className={`font-mono px-1.5 py-0.5 rounded text-xs ${
                        news.type === 'macro' ? 'bg-red-500 text-white' :
                        news.type === 'sector' ? 'bg-blue-500 text-white' :
                        news.type === 'chain' ? 'bg-purple-500 text-white' :
                        'bg-gray-500 text-white'
                      }`}>
                        {news.type}
                      </span>
                      {news.affectedSector && (
                        <span className="text-blue-300">
                          {news.affectedSector.replace('_', ' ')}
                        </span>
                      )}
                      {companyName && (
                        <span className="text-purple-300">
                          {companyName}
                        </span>
                      )}
                      {!news.affectedSector && !companyName && (
                        <span className="text-yellow-300">
                          Market-wide
                        </span>
                      )}
                    </div>
                  </div>
                  <div className="text-right">
                    <div className={`text-lg font-bold ${impactColor}`}>
                      {formatPercent(impactPercent)}
                    </div>
                    <div className="text-xs text-gray-400">impact</div>
                  </div>
                </div>
              </div>
            )
          })}
        </div>
      )}
    </Card>
  )
}
