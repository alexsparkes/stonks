import { useState } from 'react'
import { useGameStore } from '../../store/gameStore'
import { Company, Sector } from '../../types/game.types'
import { Card } from '../common/Card'
import { TradeModal } from './TradeModal'
import { formatCurrency, formatPercent } from '../../utils/formatting'

export function MarketView() {
  const companies = useGameStore(state => state.companies)
  const [selectedCompany, setSelectedCompany] = useState<Company | null>(null)
  const [filterSector, setFilterSector] = useState<Sector | 'ALL'>('ALL')

  const filteredCompanies = filterSector === 'ALL'
    ? companies
    : companies.filter(c => c.sector === filterSector)

  const calculatePriceChange = (company: Company) => {
    if (company.priceHistory.length < 2) return 0
    const previous = company.priceHistory[company.priceHistory.length - 2].price
    const current = company.currentPrice
    return ((current - previous) / previous) * 100
  }

  return (
    <div className="space-y-6">
      <Card title="Stock Market">
        {/* Sector Filter */}
        <div className="mb-6 flex gap-2 flex-wrap">
          <button
            onClick={() => setFilterSector('ALL')}
            className={`px-4 py-2 rounded-lg ${filterSector === 'ALL' ? 'bg-blue-600 text-white' : 'bg-gray-700 text-gray-300'}`}
          >
            All Sectors
          </button>
          {Object.values(Sector).map(sector => (
            <button
              key={sector}
              onClick={() => setFilterSector(sector)}
              className={`px-4 py-2 rounded-lg ${filterSector === sector ? 'bg-blue-600 text-white' : 'bg-gray-700 text-gray-300'}`}
            >
              {sector.replace('_', ' ')}
            </button>
          ))}
        </div>

        {/* Stock List */}
        <div className="space-y-2">
          {filteredCompanies.map(company => {
            const priceChange = calculatePriceChange(company)
            const isPositive = priceChange >= 0

            return (
              <div
                key={company.id}
                onClick={() => !company.isBankrupt && setSelectedCompany(company)}
                className={`p-4 rounded-lg ${
                  company.isBankrupt
                    ? 'bg-gray-900 opacity-50 cursor-not-allowed'
                    : 'bg-gray-700 hover:bg-gray-600 cursor-pointer'
                } transition-colors`}
              >
                <div className="flex items-center justify-between">
                  <div className="flex-1">
                    <div className="flex items-center gap-3">
                      <div>
                        <div className="font-bold text-white">{company.name}</div>
                        <div className="text-sm text-gray-400">
                          {company.ticker} • {company.sector.replace('_', ' ')}
                        </div>
                      </div>
                      {company.isBankrupt && (
                        <span className="px-2 py-1 bg-red-900 text-red-200 text-xs rounded">
                          BANKRUPT
                        </span>
                      )}
                    </div>
                  </div>

                  <div className="text-right">
                    <div className="text-xl font-bold text-white">
                      {formatCurrency(company.currentPrice)}
                    </div>
                    {company.priceHistory.length > 1 && (
                      <div className={`text-sm ${isPositive ? 'text-green-400' : 'text-red-400'}`}>
                        {formatPercent(priceChange)}
                      </div>
                    )}
                  </div>
                </div>
              </div>
            )
          })}
        </div>
      </Card>

      {/* Trade Modal */}
      <TradeModal
        isOpen={selectedCompany !== null}
        onClose={() => setSelectedCompany(null)}
        company={selectedCompany}
      />
    </div>
  )
}
