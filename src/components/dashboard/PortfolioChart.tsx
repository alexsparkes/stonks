import { useGameStore } from '../../store/gameStore'
import { Card } from '../common/Card'
import { LineChart, Line, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer } from 'recharts'
import { getPortfolioHistory, formatPortfolioHistoryForChart } from '../../utils/portfolioHistory'

export function PortfolioChart() {
  const humanPlayer = useGameStore(state => state.humanPlayer)
  const companies = useGameStore(state => state.companies)
  const currentTurn = useGameStore(state => state.currentTurn)

  // Get or backfill portfolio history
  const rawHistory = getPortfolioHistory(humanPlayer, companies, currentTurn)
  const chartData = formatPortfolioHistoryForChart(rawHistory)

  // Handle first turn case
  if (chartData.length === 0 || currentTurn === 1) {
    return (
      <Card title="Portfolio Value">
        <div className="flex items-center justify-center h-[300px] text-terminal-muted">
          Play a few turns to see your portfolio history
        </div>
      </Card>
    )
  }

  return (
    <Card title="Portfolio Value">
      <div className="bg-terminal-panel rounded-lg p-4 border border-terminal-border">
        <ResponsiveContainer width="100%" height={300}>
          <LineChart data={chartData}>
            <CartesianGrid strokeDasharray="3 3" stroke="#1a2332" />
            <XAxis
              dataKey="label"
              stroke="#6b7280"
              style={{ fontFamily: 'monospace', fontSize: '11px' }}
              tick={{ fill: '#6b7280' }}
            />
            <YAxis
              stroke="#6b7280"
              style={{ fontFamily: 'monospace', fontSize: '11px' }}
              tick={{ fill: '#6b7280' }}
              tickFormatter={(value) => `$${(value / 1000).toFixed(1)}K`}
            />
            <Tooltip
              contentStyle={{
                backgroundColor: '#0f1419',
                border: '1px solid #00d4ff',
                borderRadius: '4px',
                fontFamily: 'monospace',
                fontSize: '12px'
              }}
              labelStyle={{ color: '#00d4ff', fontWeight: 'bold' }}
              formatter={(value: number) => [`$${value.toLocaleString('en-US', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}`, 'Portfolio Value']}
            />
            <Line
              type="monotone"
              dataKey="value"
              stroke="#00d4ff"
              strokeWidth={2}
              dot={{ fill: '#00d4ff', r: 3 }}
              activeDot={{ r: 5, fill: '#00ffff' }}
            />
          </LineChart>
        </ResponsiveContainer>
      </div>
    </Card>
  )
}
