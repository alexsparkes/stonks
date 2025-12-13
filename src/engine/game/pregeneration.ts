import { Company, Sector } from '../../types/game.types';
import { calculateNewPrice } from '../market/priceSimulator';
import { updateSectorTrends } from '../market/sectorTrends';

/**
 * Generates historical price data for companies before the game starts.
 * This creates realistic price movements over the specified number of months,
 * giving players historical context for investment decisions.
 * 
 * @param initialCompanies - The companies to generate history for
 * @param months - Number of months of history to generate (default: 12)
 * @param gameStartDate - The date the game starts (default: 2025-01-01)
 * @returns Companies with populated price history
 */
export function generateHistoricalData(
  initialCompanies: Company[], 
  months: number = 12,
  gameStartDate: string = '2025-01-01'
): Company[] {
  let companies = [...initialCompanies];
  
  // Initialize sector trends at neutral (0)
  let sectorTrends: Record<Sector, number> = {
    [Sector.TECH]: 0,
    [Sector.FINANCE]: 0,
    [Sector.HEALTHCARE]: 0,
    [Sector.ENERGY]: 0,
    [Sector.CONSUMER_GOODS]: 0
  };

  // Calculate the start date for historical data
  const startDate = new Date(gameStartDate);
  startDate.setMonth(startDate.getMonth() - months);

  // Generate price history for each month
  for (let monthOffset = 0; monthOffset < months; monthOffset++) {
    // Update sector trends each month
    sectorTrends = updateSectorTrends(sectorTrends);

    // Calculate the date for this historical month
    const historicalDate = new Date(startDate);
    historicalDate.setMonth(historicalDate.getMonth() + monthOffset);

    // Update each company's price
    companies = companies.map(company => {
      const sectorTrend = sectorTrends[company.sector];
      const open = company.currentPrice;
      
      // Calculate new price (no news events during pre-generation)
      const newPrice = calculateNewPrice(company, 0, sectorTrend, []);
      const isBankrupt = newPrice === 0;

      // Calculate intraday high/low based on volatility
      const volatilityEffect = company.volatility * 0.05;
      const high = Math.max(open, newPrice) * (1 + volatilityEffect);
      const low = Math.min(open, newPrice) * (1 - volatilityEffect);

      // Add this month's price data to history
      return {
        ...company,
        currentPrice: newPrice,
        isBankrupt,
        priceHistory: [
          ...company.priceHistory,
          {
            turn: monthOffset + 1,
            open: Number(open.toFixed(2)),
            high: Number(high.toFixed(2)),
            low: Number(low.toFixed(2)),
            close: Number(newPrice.toFixed(2)),
            date: new Date(historicalDate)
          }
        ]
      };
    });
  }

  return companies;
}