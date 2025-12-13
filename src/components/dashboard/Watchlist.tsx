import { useGameStore } from "../../store/gameStore";
import { Card } from "../common/Card";
import { CompanyLogo } from "../common/CompanyLogo";
import { formatCurrency, formatPercent } from "../../utils/formatting";
import { Company } from "../../types/game.types";

interface WatchlistProps {
  onSelectCompany?: (company: Company) => void;
}

export function Watchlist({ onSelectCompany }: WatchlistProps) {
  const watchlist = useGameStore((state) => state.humanPlayer.watchlist);
  const companies = useGameStore((state) => state.companies);
  const toggleWatchlist = useGameStore((state) => state.toggleWatchlist);

  const watchedCompanies = companies.filter((c) => watchlist.includes(c.id));

  return (
    <Card title="Watchlist">
      {watchedCompanies.length === 0 ? (
        <div className="text-center text-terminal-muted py-8">
          Your watchlist is empty. Buy a stock or add one from the market view.
        </div>
      ) : (
        <div className="space-y-2">
          {watchedCompanies.map((company) => {
            const priceChange = company.currentPrice - company.previousPrice;
            const priceChangePercent =
              company.previousPrice > 0
                ? (priceChange / company.previousPrice) * 100
                : 0;
            const isPositive = priceChange >= 0;
            const color = isPositive ? "text-neon-green" : "text-red-400";
            const sign = isPositive ? "+" : "";

            return (
              <div
                key={company.id}
                onClick={() => onSelectCompany?.(company)}
                className="bg-terminal-panel border border-terminal-border rounded-lg p-3 flex items-center gap-4 cursor-pointer hover:bg-gray-700 transition-colors"
              >
                <CompanyLogo ticker={company.ticker} />
                <div className="flex-1">
                  <div className="font-mono font-bold text-terminal-accent">
                    ${company.ticker}
                  </div>
                  <div className="text-xs text-terminal-muted">
                    {company.name}
                  </div>
                </div>

                <div className="text-right">
                  <div className="font-mono font-bold text-lg">
                    {formatCurrency(company.currentPrice)}
                  </div>
                  <div className={`font-mono text-xs ${color}`}>
                    {sign}
                    {formatCurrency(priceChange)} ({sign}
                    {formatPercent(priceChangePercent)})
                  </div>
                </div>
                <button
                  onClick={(e) => {
                    e.stopPropagation();
                    toggleWatchlist(company.id);
                  }}
                  className="text-red-400 hover:text-red-600"
                >
                  &#10005;
                </button>
              </div>
            );
          })}
        </div>
      )}
    </Card>
  );
}
