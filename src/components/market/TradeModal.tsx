import { useState } from 'react'
import { Company } from '../../types/game.types'
import { useGameStore } from '../../store/gameStore'
import { Modal } from '../common/Modal'
import { Button } from '../common/Button'
import { formatCurrency } from '../../utils/formatting'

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

  return (
    <Modal isOpen={isOpen} onClose={onClose} title={`Trade ${company.name} (${company.ticker})`}>
      <div className="space-y-6">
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
