import { useGameStore } from '../../store/gameStore'
import {
  calculatePortfolioValue,
  calculateStockValue,
  calculateReturn,
  calculateReturnAmount
} from '../../engine/game/portfolioCalculator'
import { formatCurrency, formatPercent } from '../../utils/formatting'

export function PortfolioStats() {
  const humanPlayer = useGameStore(state => state.humanPlayer)
  const companies = useGameStore(state => state.companies)

  const portfolioValue = calculatePortfolioValue(humanPlayer.portfolio, companies)
  const stockValue = calculateStockValue(humanPlayer.portfolio, companies)
  const cashValue = humanPlayer.portfolio.cash
  const totalReturn = calculateReturn(humanPlayer.portfolio, companies)
  const totalReturnAmount = calculateReturnAmount(humanPlayer.portfolio, companies)

  const returnColor = totalReturn >= 0 ? 'text-neon-green' : 'text-red-400'
  const returnSign = totalReturn >= 0 ? '+' : ''

  return (
    <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
      {/* Total Portfolio Value - spans 2 columns */}
      <div className="col-span-2 bg-terminal-panel border border-terminal-border rounded-lg p-6">
        <div className="text-terminal-muted text-sm mb-2 uppercase tracking-wider">
          Total Portfolio Value
        </div>
        <div className="font-mono text-4xl font-bold text-terminal-accent">
          {formatCurrency(portfolioValue)}
        </div>
      </div>

      {/* Total Return - spans 2 columns */}
      <div className="col-span-2 bg-terminal-panel border border-terminal-border rounded-lg p-6">
        <div className="text-terminal-muted text-sm mb-2 uppercase tracking-wider">
          Total Return
        </div>
        <div className={`font-mono text-4xl font-bold ${returnColor}`}>
          {returnSign}{formatPercent(totalReturn)}
        </div>
        <div className={`font-mono text-xl ${returnColor} mt-1`}>
          {returnSign}{formatCurrency(totalReturnAmount)}
        </div>
      </div>

      {/* Cash */}
      <div className="bg-terminal-panel border border-terminal-border rounded-lg p-4">
        <div className="text-terminal-muted text-xs mb-2 uppercase tracking-wider">
          Cash
        </div>
        <div className="font-mono text-2xl font-bold text-terminal-text">
          {formatCurrency(cashValue)}
        </div>
      </div>

      {/* Stock Value */}
      <div className="bg-terminal-panel border border-terminal-border rounded-lg p-4">
        <div className="text-terminal-muted text-xs mb-2 uppercase tracking-wider">
          Stock Value
        </div>
        <div className="font-mono text-2xl font-bold text-terminal-text">
          {formatCurrency(stockValue)}
        </div>
      </div>
    </div>
  )
}
