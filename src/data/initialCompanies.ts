import { Company, Sector } from '../types/game.types'

const companyNames: Record<Sector, string[]> = {
  [Sector.TECH]: ['TechFlow', 'ByteWorks', 'CloudNine Systems', 'DataVault', 'NeuralNet Inc'],
  [Sector.FINANCE]: ['Capital Trust', 'Sterling Financial', 'Vault Securities', 'CoinStream', 'Equity Partners'],
  [Sector.HEALTHCARE]: ['MediCure', 'BioGen Labs', 'HealthFirst', 'PharmaCore', 'VitalCare'],
  [Sector.ENERGY]: ['SolarDyne', 'PowerGrid Inc', 'GreenFuel', 'OilCorp', 'WindTech'],
  [Sector.CONSUMER_GOODS]: ['MegaMart', 'FreshFoods', 'StyleHub', 'HomeCraft', 'UrbanWear']
}

export function generateInitialCompanies(): Company[] {
  const companies: Company[] = []
  let idCounter = 0

  Object.entries(companyNames).forEach(([sector, names]) => {
    names.forEach((name, index) => {
      const ticker = name.substring(0, 3).toUpperCase() + index
      const basePrice = 20 + Math.random() * 180 // $20-$200
      const hasDividend = Math.random() < 0.5 // 50% chance

      companies.push({
        id: `company-${sector}-${idCounter++}`,
        name,
        ticker,
        sector: sector as Sector,

        // Fundamentals
        peRatio: 10 + Math.random() * 30, // 10-40 P/E
        revenue: 100 + Math.random() * 10000, // $100M-$10B
        dividendYield: hasDividend ? Math.random() * 0.05 : 0, // 0-5% if pays dividend
        marketCap: 100 + Math.random() * 50000, // $100M-$50B

        // Price
        currentPrice: Number(basePrice.toFixed(2)),
        priceHistory: [{
          turn: 1,
          open: Number(basePrice.toFixed(2)),
          high: Number(basePrice.toFixed(2)),
          low: Number(basePrice.toFixed(2)),
          close: Number(basePrice.toFixed(2)),
          date: new Date()
        }],

        // Behavior characteristics
        volatility: Math.random(), // 0-1
        growthRate: (Math.random() - 0.3) * 0.4, // -0.12 to 0.28 (slight bearish bias)
        isBankrupt: false
      })
    })
  })

  return companies
}
