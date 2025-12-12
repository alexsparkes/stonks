import { useState } from 'react';
import { useGameStore } from '../../store/gameStore'
import { Card } from '../common/Card'
import { LineChart, Line, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, ReferenceDot } from 'recharts'
import { getPortfolioHistory, formatPortfolioHistoryForChart } from '../../utils/portfolioHistory'

type TimeRange = '1M' | '1Y' | 'ALL';

export function PortfolioChart() {
  const [timeRange, setTimeRange] = useState<TimeRange>('1Y');
  const humanPlayer = useGameStore(state => state.humanPlayer)
  const companies = useGameStore(state => state.companies)
  const currentTurn = useGameStore(state => state.currentTurn)

  // Get or backfill portfolio history
  const rawHistory = getPortfolioHistory(humanPlayer, companies, currentTurn)
  
  const filteredHistory = rawHistory.filter(item => {
    switch (timeRange) {
      case '1M':
        return item.turn >= currentTurn - 1;
      case '1Y':
        return item.turn >= currentTurn - 12;
      case 'ALL':
      default:
        return true;
    }
  });

  const chartData = formatPortfolioHistoryForChart(filteredHistory);

  // Get buy/sell transactions
  const transactions = humanPlayer.portfolio.transactionHistory
  const buyTransactions = transactions.filter(t => t.type === 'BUY')
  const sellTransactions = transactions.filter(t => t.type === 'SELL')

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

  const renderTimeRangeButtons = () => (
    <div className="flex items-center gap-1">
      {(['1M', '1Y', 'ALL'] as TimeRange[]).map(range => (
        <button
          key={range}
          onClick={() => setTimeRange(range)}
          className={`px-2 py-1 text-xs font-mono rounded-md transition-colors ${
            timeRange === range
              ? 'bg-terminal-accent text-terminal-bg font-bold'
              : 'text-terminal-muted hover:bg-terminal-border hover:text-terminal-text'
          }`}
        >
          {range}
        </button>
      ))}
    </div>
  );

  return (
    <Card title="Portfolio Value" headerContent={renderTimeRangeButtons()}>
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

            {/* Buy transaction markers */}
            {buyTransactions.map((transaction, index) => {
              const dataPoint = chartData.find(d => d.turn === transaction.turn)
              if (!dataPoint) return null
              return (
                <ReferenceDot
                  key={`buy-${transaction.turn}-${index}`}
                  x={dataPoint.label}
                  y={dataPoint.value}
                  r={6}
                  fill="#00ff88"
                  stroke="#0a0e1a"
                  strokeWidth={2}
                />
              )
            })}

            {/* Sell transaction markers */}
            {sellTransactions.map((transaction, index) => {
              const dataPoint = chartData.find(d => d.turn === transaction.turn)
              if (!dataPoint) return null
              return (
                <ReferenceDot
                  key={`sell-${transaction.turn}-${index}`}
                  x={dataPoint.label}
                  y={dataPoint.value}
                  r={6}
                  fill="#ff8800"
                  stroke="#0a0e1a"
                  strokeWidth={2}
                />
              )
            })}
          </LineChart>
        </ResponsiveContainer>
        <div className="flex items-center justify-center gap-6 mt-3 text-xs">
          <div className="flex items-center gap-2">
            <div className="w-3 h-3 rounded-full bg-neon-green border-2 border-terminal-bg"></div>
            <span className="text-terminal-muted">Buy</span>
          </div>
          <div className="flex items-center gap-2">
            <div className="w-3 h-3 rounded-full bg-neon-orange border-2 border-terminal-bg"></div>
            <span className="text-terminal-muted">Sell</span>
          </div>
        </div>
      </div>
    </Card>
  )
}
