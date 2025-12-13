import { useGameStore } from "../../store/gameStore";
import { Card } from "../common/Card";
import { formatPercent, formatNumber } from "../../utils/formatting";
import { getSectorTrendLabel } from "../../engine/market/sectorTrends";

export function MarketOverview() {
  const companies = useGameStore((state) => state.companies);
  const sectorTrends = useGameStore((state) => state.sectorTrends);

  // Calculate market metrics
  const activeCompanies = companies.filter((c) => !c.isBankrupt);
  const totalMarketCap = activeCompanies.reduce(
    (sum, c) => sum + c.currentPrice * 1000000,
    0
  ); // Assuming 1M shares per company

  // Calculate average price change
  const totalPriceChange = activeCompanies.reduce((sum, c) => {
    const change = (c.currentPrice - c.previousPrice) / c.previousPrice;
    return sum + change;
  }, 0);
  const avgPriceChange = totalPriceChange / activeCompanies.length;

  // Calculate overall market sentiment from sector trends
  const avgSectorTrend =
    Object.values(sectorTrends).reduce((sum, trend) => sum + trend, 0) /
    Object.keys(sectorTrends).length;
  const marketSentiment = getSectorTrendLabel(avgSectorTrend);

  // Market index (simplified - average of all stock prices)
  const marketIndex =
    activeCompanies.reduce((sum, c) => sum + c.currentPrice, 0) /
    activeCompanies.length;

  return (
    <Card title="Market Overview" className="col-span-full">
      <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
        <div className="border border-terminal-border bg-terminal-bg/30 p-4 rounded">
          <div className="text-terminal-muted text-sm font-mono mb-1">
            Market Index
          </div>
          <div className="text-2xl font-mono font-bold text-terminal-text">
            {formatNumber(marketIndex)}
          </div>
          <div
            className={`text-sm font-mono ${
              avgPriceChange >= 0
                ? "text-terminal-success"
                : "text-terminal-danger"
            }`}
          >
            {formatPercent(avgPriceChange)}
          </div>
        </div>

        <div className="border border-terminal-border bg-terminal-bg/30 p-4 rounded">
          <div className="text-terminal-muted text-sm font-mono mb-1">
            Avg Change
          </div>
          <div
            className={`text-2xl font-mono font-bold ${
              avgPriceChange >= 0
                ? "text-terminal-success"
                : "text-terminal-danger"
            }`}
          >
            {formatPercent(avgPriceChange)}
          </div>
          <div className="text-sm font-mono text-terminal-muted">
            {
              activeCompanies.filter((c) => c.currentPrice > c.previousPrice)
                .length
            }{" "}
            up,{" "}
            {
              activeCompanies.filter((c) => c.currentPrice < c.previousPrice)
                .length
            }{" "}
            down
          </div>
        </div>

        <div className="border border-terminal-border bg-terminal-bg/30 p-4 rounded">
          <div className="text-terminal-muted text-sm font-mono mb-1">
            Active Stocks
          </div>
          <div className="text-2xl font-mono font-bold text-terminal-text">
            {activeCompanies.length}/{companies.length}
          </div>
          <div className="text-sm font-mono text-terminal-muted">
            Market Cap: {formatNumber(totalMarketCap)}
          </div>
        </div>

        <div className="border border-terminal-border bg-terminal-bg/30 p-4 rounded">
          <div className="text-terminal-muted text-sm font-mono mb-1">
            Market Sentiment
          </div>
          <div
            className={`text-xl font-mono font-bold ${marketSentiment.color}`}
          >
            {avgSectorTrend >= 0 ? "↗" : "↘"} {marketSentiment.label}
          </div>
          <div className="text-sm font-mono text-terminal-muted">
            Sector Avg: {formatPercent(avgSectorTrend)}
          </div>
        </div>
      </div>
    </Card>
  );
}
