import { useGameStore } from '../../store/gameStore'
import { Card } from '../common/Card'
import { formatCurrency, formatPercent } from '../../utils/formatting'

export function AIPerformanceWidget() {
  const getLeaderboard = useGameStore(state => state.getLeaderboard)
  const humanPlayerId = useGameStore(state => state.humanPlayer.id)
  const leaderboard = getLeaderboard()

  return (
    <Card title="Leaderboard">
      <div className="space-y-2">
        {leaderboard.map((entry) => {
          const isHuman = entry.playerId === humanPlayerId
          const returnColor = entry.totalReturn >= 0 ? 'text-neon-green' : 'text-red-400'
          const returnSign = entry.totalReturn >= 0 ? '+' : ''

          // Rank medal colors
          let rankColor = 'text-terminal-muted'
          if (entry.rank === 1) rankColor = 'text-yellow-400'
          else if (entry.rank === 2) rankColor = 'text-gray-300'
          else if (entry.rank === 3) rankColor = 'text-orange-400'

          return (
            <div
              key={entry.playerId}
              className={`bg-terminal-panel rounded-lg p-3 border-2 transition-all ${
                isHuman
                  ? 'border-terminal-accent shadow-lg shadow-terminal-accent/20'
                  : 'border-terminal-border'
              }`}
            >
              <div className="flex items-center gap-3">
                {/* Rank */}
                <div className={`font-mono font-bold text-lg w-8 ${rankColor}`}>
                  #{entry.rank}
                </div>

                {/* Player Info */}
                <div className="flex-1 min-w-0">
                  <div className="flex items-center gap-2">
                    <span className={`font-semibold truncate ${
                      isHuman ? 'text-terminal-accent' : 'text-terminal-text'
                    }`}>
                      {entry.playerName}
                    </span>
                    {isHuman && (
                      <span className="px-1.5 py-0.5 bg-terminal-accent text-terminal-bg text-xs rounded font-bold">
                        YOU
                      </span>
                    )}
                  </div>

                  <div className="font-mono text-sm text-terminal-text">
                    {formatCurrency(entry.portfolioValue)}
                  </div>
                </div>

                {/* Return % */}
                <div className="text-right">
                  <div className={`font-mono font-bold ${returnColor}`}>
                    {returnSign}{formatPercent(entry.totalReturn)}
                  </div>
                </div>
              </div>
            </div>
          )
        })}
      </div>
    </Card>
  )
}
