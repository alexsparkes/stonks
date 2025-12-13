import { useState } from "react";
import { useGameStore } from "../../store/gameStore";
import { Card } from "../common/Card";
import { formatPercent, formatCurrency } from "../../utils/formatting";
import { Company } from "../../types/game.types";

interface HoldingPerformance {
  companyId: string;
  ticker: string;
  name: string;
  shares: number;
  averageCost: number;
  currentPrice: number;
  gainLossPercent: number;
  gainLossAmount: number;
}

interface TopPerformersProps {
  onSelectCompany?: (company: Company) => void;
}

export function TopPerformers({ onSelectCompany }: TopPerformersProps) {
  const [showGainers, setShowGainers] = useState(true);
  const humanPlayer = useGameStore((state) => state.humanPlayer);
  const companies = useGameStore((state) => state.companies);

  // Calculate performance for all holdings
  const performances: HoldingPerformance[] = humanPlayer.portfolio.holdings
    .map((holding) => {
      const company = companies.find((c) => c.id === holding.companyId);
      if (!company) {
        return null;
      }

      const currentValue = holding.shares * company.currentPrice;
      const costBasis = holding.totalCost;
      const gainLossAmount = currentValue - costBasis;
      const gainLossPercent =
        costBasis > 0 ? (gainLossAmount / costBasis) * 100 : 0;

      return {
        companyId: holding.companyId,
        ticker: company.ticker,
        name: company.name,
        shares: holding.shares,
        averageCost: holding.averageCost,
        currentPrice: company.currentPrice,
        gainLossPercent,
        gainLossAmount,
      };
    })
    .filter((p) => p !== null) as HoldingPerformance[];

  // Sort and filter
  const sorted = [...performances].sort(
    (a, b) =>
      showGainers
        ? b.gainLossPercent - a.gainLossPercent // Biggest gainers first
        : a.gainLossPercent - b.gainLossPercent // Biggest losers first
  );

  const filtered = showGainers
    ? sorted.filter((p) => p.gainLossPercent > 0).slice(0, 5)
    : sorted.filter((p) => p.gainLossPercent < 0).slice(0, 5);

  const renderHeaderContent = () => (
    <div className="flex gap-2">
      <button
        onClick={() => setShowGainers(true)}
        className={`px-3 py-1 text-xs rounded transition-colors ${
          showGainers
            ? "bg-neon-green text-terminal-bg font-bold"
            : "bg-terminal-panel text-terminal-muted border border-terminal-border hover:text-terminal-text"
        }`}
      >
        Gainers
      </button>
      <button
        onClick={() => setShowGainers(false)}
        className={`px-3 py-1 text-xs rounded transition-colors ${
          !showGainers
            ? "bg-red-400 text-terminal-bg font-bold"
            : "bg-terminal-panel text-terminal-muted border border-terminal-border hover:text-terminal-text"
        }`}
      >
        Losers
      </button>
    </div>
  );

  return (
    <Card title="Top Performers" headerContent={renderHeaderContent()}>
      {filtered.length === 0 ? (
        <div className="text-center text-terminal-muted py-8">
          {showGainers ? "No gainers yet" : "No losers yet"}
        </div>
      ) : (
        <div className="space-y-2">
          {filtered.map((perf, index) => {
            const isPositive = perf.gainLossPercent >= 0;
            const color = isPositive ? "text-neon-green" : "text-red-400";
            const sign = isPositive ? "+" : "";
            const company = companies.find((c) => c.id === perf.companyId);

            return (
              <div
                key={perf.companyId}
                onClick={() => company && onSelectCompany?.(company)}
                className="bg-terminal-panel border border-terminal-border rounded-lg p-3 flex items-center gap-4 cursor-pointer hover:bg-gray-700 transition-colors"
              >
                {/* Rank */}
                <div className="text-terminal-muted font-mono text-sm w-6">
                  #{index + 1}
                </div>

                {/* Ticker & Shares */}
                <div className="flex-1">
                  <div className="font-mono font-bold text-terminal-accent">
                    {perf.ticker}
                  </div>
                  <div className="text-xs text-terminal-muted font-mono">
                    {perf.shares.toFixed(4).replace(/\.?0+$/, "")} shares
                  </div>
                </div>

                {/* Performance */}
                <div className="text-right">
                  <div className={`font-mono text-2xl font-bold ${color}`}>
                    {sign}
                    {formatPercent(perf.gainLossPercent)}
                  </div>
                  <div className={`font-mono text-xs ${color}`}>
                    {sign}
                    {formatCurrency(perf.gainLossAmount)}
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      )}
    </Card>
  );
}
