import { useGameStore } from '../../store/gameStore'
import { Card } from '../common/Card'
import { formatCurrency, formatPercent } from '../../utils/formatting'
import { calculatePortfolioValue, calculateReturn } from '../../engine/game/portfolioCalculator'
import { getStrategyInfo } from '../../engine/ai/decisionEngine'

export function AIProfilesView() {
  const aiPlayers = useGameStore(state => state.aiPlayers)
  const companies = useGameStore(state => state.companies)

  return (
    <div className="space-y-6">
      <Card title="AI Opponents">
        <p className="text-gray-400 mb-6">
          You're competing against these AI traders. Each has a unique strategy and personality.
        </p>

        <div className="grid gap-6 md:grid-cols-3">
          {aiPlayers.map(aiPlayer => {
            const portfolioValue = calculatePortfolioValue(aiPlayer.portfolio, companies)
            const returnPercent = calculateReturn(aiPlayer.portfolio, companies)
            const strategyInfo = aiPlayer.aiStrategy ? getStrategyInfo(aiPlayer.aiStrategy) : null

            return (
              <div key={aiPlayer.id} className="bg-gray-700 rounded-lg p-6">
                {/* AI Name and Avatar */}
                <div className="text-center mb-4">
                  <div className="w-20 h-20 bg-gradient-to-br from-blue-500 to-purple-600 rounded-full mx-auto mb-3 flex items-center justify-center text-3xl font-bold">
                    {aiPlayer.name[0]}
                  </div>
                  <h3 className="text-2xl font-bold text-white">{aiPlayer.name}</h3>
                  {strategyInfo && (
                    <p className="text-sm text-blue-400 mt-1">{strategyInfo.name}</p>
                  )}
                </div>

                {/* Strategy Description */}
                {strategyInfo && (
                  <div className="mb-4 p-3 bg-gray-800 rounded-lg">
                    <p className="text-sm text-gray-300 italic">"{strategyInfo.description}"</p>
                  </div>
                )}

                {/* Performance Stats */}
                <div className="space-y-3">
                  <div className="flex justify-between items-center">
                    <span className="text-gray-400 text-sm">Portfolio Value</span>
                    <span className="font-bold text-white">{formatCurrency(portfolioValue)}</span>
                  </div>
                  <div className="flex justify-between items-center">
                    <span className="text-gray-400 text-sm">Cash</span>
                    <span className="font-semibold text-green-400">{formatCurrency(aiPlayer.portfolio.cash)}</span>
                  </div>
                  <div className="flex justify-between items-center">
                    <span className="text-gray-400 text-sm">Total Return</span>
                    <span className={`font-bold ${returnPercent >= 0 ? 'text-green-400' : 'text-red-400'}`}>
                      {formatPercent(returnPercent)}
                    </span>
                  </div>
                  <div className="flex justify-between items-center">
                    <span className="text-gray-400 text-sm">Holdings</span>
                    <span className="font-semibold text-white">{aiPlayer.portfolio.holdings.length} stocks</span>
                  </div>
                </div>

                {/* Top Holdings */}
                {aiPlayer.portfolio.holdings.length > 0 && (
                  <div className="mt-4 pt-4 border-t border-gray-600">
                    <p className="text-xs text-gray-400 mb-2">Top Holdings:</p>
                    <div className="space-y-1">
                      {aiPlayer.portfolio.holdings
                        .sort((a, b) => {
                          const companyA = companies.find(c => c.id === a.companyId)
                          const companyB = companies.find(c => c.id === b.companyId)
                          const valueA = companyA ? a.shares * companyA.currentPrice : 0
                          const valueB = companyB ? b.shares * companyB.currentPrice : 0
                          return valueB - valueA
                        })
                        .slice(0, 3)
                        .map(holding => {
                          const company = companies.find(c => c.id === holding.companyId)
                          if (!company) return null

                          const value = holding.shares * company.currentPrice
                          const gainLoss = ((value - holding.totalCost) / holding.totalCost) * 100

                          return (
                            <div key={holding.companyId} className="flex justify-between text-xs">
                              <span className="text-gray-300">{company.ticker}</span>
                              <span className={gainLoss >= 0 ? 'text-green-400' : 'text-red-400'}>
                                {formatPercent(gainLoss)}
                              </span>
                            </div>
                          )
                        })}
                    </div>
                  </div>
                )}
              </div>
            )
          })}
        </div>
      </Card>
    </div>
  )
}
