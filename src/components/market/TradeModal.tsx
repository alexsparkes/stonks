import { useState } from 'react'
import { Company } from '../../types/game.types'
import { useGameStore } from '../../store/gameStore'
import { Modal } from '../common/Modal'
import { Button } from '../common/Button'
import { formatCurrency } from '../../utils/formatting'
import { LineChart, Line, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer } from 'recharts'

interface TradeModalProps {
  isOpen: boolean
  onClose: () => void
  company: Company | null
}

export function TradeModal({ isOpen, onClose, company }: TradeModalProps) {
  const [tradeType, setTradeType] = useState<'BUY' | 'SELL'>('BUY')
  const [shares, setShares] = useState<string>('')
  const [message, setMessage] = useState<{ text: string; type: 'success' | 'error' } | null>(null)

  const humanPlayer = useGameStore(state => state.humanPlayer)
  const makeTrade = useGameStore(state => state.makeTrade)

  if (!company) return null

  const currentHolding = humanPlayer.portfolio.holdings.find(h => h.companyId === company.id)
  const sharesOwned = currentHolding?.shares || 0
  const sharesNum = parseInt(shares) || 0
  const total = sharesNum * company.currentPrice

  const handleTrade = () => {
    if (sharesNum <= 0) {
      setMessage({ text: 'Please enter a valid number of shares', type: 'error' })
      return
    }

    const result = makeTrade(company.id, tradeType, sharesNum)

    if (result.success) {
      setMessage({ text: result.message, type: 'success' })
      setShares('')
      setTimeout(() => {
        onClose()
        setMessage(null)
      }, 1500)
    } else {
      setMessage({ text: result.message, type: 'error' })
    }
  }

  const maxAffordable = Math.floor(humanPlayer.portfolio.cash / company.currentPrice)

  // Format price history for chart
  const chartData = company.priceHistory.map(point => {
    const year = Math.floor((point.turn - 1) / 12) + 1
    const month = ((point.turn - 1) % 12) + 1
    return {
      turn: point.turn,
      price: point.price,
      label: `Y${year} M${month}`
    }
  })

  // Calculate price change
  const firstPrice = company.priceHistory[0]?.price || company.currentPrice
  const priceChange = company.currentPrice - firstPrice
  const priceChangePercent = firstPrice > 0 ? (priceChange / firstPrice) * 100 : 0
  const priceChangeColor = priceChange >= 0 ? 'text-neon-green' : 'text-red-400'

  return (
    <Modal isOpen={isOpen} onClose={onClose} title={`Trade ${company.name} (${company.ticker})`}>
      <div className="space-y-6">
        {/* Stock Price Chart */}
        {chartData.length > 1 && (
          <div className="bg-terminal-panel border border-terminal-border rounded-lg p-4">
            <div className="flex items-center justify-between mb-3">
              <h3 className="text-sm font-semibold text-terminal-text">Price History</h3>
              <div className="text-right">
                <div className="font-mono text-lg font-bold text-terminal-accent">
                  {formatCurrency(company.currentPrice)}
                </div>
                <div className={`font-mono text-xs ${priceChangeColor}`}>
                  {priceChange >= 0 ? '+' : ''}{formatCurrency(priceChange)} ({priceChange >= 0 ? '+' : ''}{priceChangePercent.toFixed(2)}%)
                </div>
              </div>
            </div>
            <ResponsiveContainer width="100%" height={200}>
              <LineChart data={chartData}>
                <CartesianGrid strokeDasharray="3 3" stroke="#1a2332" />
                <XAxis
                  dataKey="label"
                  stroke="#6b7280"
                  style={{ fontFamily: 'monospace', fontSize: '10px' }}
                  tick={{ fill: '#6b7280' }}
                />
                <YAxis
                  stroke="#6b7280"
                  style={{ fontFamily: 'monospace', fontSize: '10px' }}
                  tick={{ fill: '#6b7280' }}
                  tickFormatter={(value) => `$${value.toFixed(0)}`}
                  domain={['dataMin - 5', 'dataMax + 5']}
                />
                <Tooltip
                  contentStyle={{
                    backgroundColor: '#0f1419',
                    border: '1px solid #00d4ff',
                    borderRadius: '4px',
                    fontFamily: 'monospace',
                    fontSize: '11px'
                  }}
                  labelStyle={{ color: '#00d4ff', fontWeight: 'bold' }}
                  formatter={(value: number) => [formatCurrency(value), 'Price']}
                />
                <Line
                  type="monotone"
                  dataKey="price"
                  stroke="#00d4ff"
                  strokeWidth={2}
                  dot={false}
                  activeDot={{ r: 4, fill: '#00ffff' }}
                />
              </LineChart>
            </ResponsiveContainer>
          </div>
        )}

        {/* Company Info */}
        <div className="bg-gray-700 p-4 rounded-lg">
          <div className="grid grid-cols-2 gap-4 text-sm">
            <div>
              <div className="text-gray-400">Current Price</div>
              <div className="text-xl font-bold text-white">{formatCurrency(company.currentPrice)}</div>
            </div>
            <div>
              <div className="text-gray-400">Shares Owned</div>
              <div className="text-xl font-bold text-white">{sharesOwned}</div>
            </div>
            <div>
              <div className="text-gray-400">Available Cash</div>
              <div className="text-lg font-semibold text-green-400">{formatCurrency(humanPlayer.portfolio.cash)}</div>
            </div>
            <div>
              <div className="text-gray-400">Max Affordable</div>
              <div className="text-lg font-semibold text-white">{maxAffordable} shares</div>
            </div>
          </div>
        </div>

        {/* Trade Type Selector */}
        <div className="flex gap-2">
          <Button
            variant={tradeType === 'BUY' ? 'success' : 'secondary'}
            onClick={() => setTradeType('BUY')}
            className="flex-1"
          >
            Buy
          </Button>
          <Button
            variant={tradeType === 'SELL' ? 'danger' : 'secondary'}
            onClick={() => setTradeType('SELL')}
            className="flex-1"
          >
            Sell
          </Button>
        </div>

        {/* Shares Input */}
        <div>
          <label className="block text-sm font-medium text-gray-300 mb-2">
            Number of Shares
          </label>
          <input
            type="number"
            value={shares}
            onChange={(e) => setShares(e.target.value)}
            min="1"
            className="w-full px-4 py-2 bg-gray-700 border border-gray-600 rounded-lg text-white focus:outline-none focus:ring-2 focus:ring-blue-500"
            placeholder="Enter number of shares"
          />
          <div className="mt-2 flex gap-2">
            <button
              onClick={() => setShares(String(Math.floor(maxAffordable / 4)))}
              className="text-sm text-blue-400 hover:text-blue-300"
            >
              25%
            </button>
            <button
              onClick={() => setShares(String(Math.floor(maxAffordable / 2)))}
              className="text-sm text-blue-400 hover:text-blue-300"
            >
              50%
            </button>
            <button
              onClick={() => setShares(String(Math.floor(maxAffordable * 0.75)))}
              className="text-sm text-blue-400 hover:text-blue-300"
            >
              75%
            </button>
            <button
              onClick={() => setShares(String(tradeType === 'BUY' ? maxAffordable : sharesOwned))}
              className="text-sm text-blue-400 hover:text-blue-300"
            >
              Max
            </button>
          </div>
        </div>

        {/* Total Cost/Revenue */}
        {sharesNum > 0 && (
          <div className="bg-gray-700 p-4 rounded-lg">
            <div className="text-gray-400 text-sm">Total {tradeType === 'BUY' ? 'Cost' : 'Revenue'}</div>
            <div className={`text-2xl font-bold ${tradeType === 'BUY' ? 'text-red-400' : 'text-green-400'}`}>
              {formatCurrency(total)}
            </div>
          </div>
        )}

        {/* Message */}
        {message && (
          <div className={`p-4 rounded-lg ${message.type === 'success' ? 'bg-green-900 text-green-200' : 'bg-red-900 text-red-200'}`}>
            {message.text}
          </div>
        )}

        {/* Actions */}
        <div className="flex gap-4">
          <Button
            variant={tradeType === 'BUY' ? 'success' : 'danger'}
            onClick={handleTrade}
            disabled={sharesNum <= 0}
            className="flex-1"
          >
            {tradeType === 'BUY' ? 'Buy' : 'Sell'} {sharesNum > 0 ? `${sharesNum} shares` : ''}
          </Button>
          <Button variant="secondary" onClick={onClose}>
            Cancel
          </Button>
        </div>
      </div>
    </Modal>
  )
}
