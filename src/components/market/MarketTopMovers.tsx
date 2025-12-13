import { useState } from "react";
import { useGameStore } from "../../store/gameStore";
import { Card } from "../common/Card";
import { CompanyLogo } from "../common/CompanyLogo";
import { Company } from "../../types/game.types";
import { formatPercent } from "../../utils/formatting";

interface MarketTopMoversProps {
  onStockClick: (company: Company) => void;
}

export function MarketTopMovers({ onStockClick }: MarketTopMoversProps) {
  const companies = useGameStore((state) => state.companies);
  const [showGainers, setShowGainers] = useState(true);

  const activeCompanies = companies.filter((c) => !c.isBankrupt);

  // Calculate price changes
  const companiesWithChange = activeCompanies.map((company) => ({
    company,
    change:
      (company.currentPrice - company.previousPrice) / company.previousPrice,
    changeAmount: company.currentPrice - company.previousPrice,
  }));

  // Get top 5 gainers or losers
  const topMovers = showGainers
    ? companiesWithChange
        .filter((c) => c.change > 0)
        .sort((a, b) => b.change - a.change)
        .slice(0, 5)
    : companiesWithChange
        .filter((c) => c.change < 0)
        .sort((a, b) => a.change - b.change)
        .slice(0, 5);

  return (
    <Card
      title="Market Top Movers"
      headerContent={
        <div className="flex gap-2">
          <button
            onClick={() => setShowGainers(true)}
            className={`px-3 py-1 rounded font-mono text-sm transition-all ${
              showGainers
                ? "bg-terminal-success text-terminal-bg"
                : "bg-terminal-bg text-terminal-muted border border-terminal-border hover:border-terminal-success"
            }`}
          >
            Gainers
          </button>
          <button
            onClick={() => setShowGainers(false)}
            className={`px-3 py-1 rounded font-mono text-sm transition-all ${
              !showGainers
                ? "bg-terminal-danger text-terminal-bg"
                : "bg-terminal-bg text-terminal-muted border border-terminal-border hover:border-terminal-danger"
            }`}
          >
            Losers
          </button>
        </div>
      }
    >
      {topMovers.length === 0 ? (
        <div className="text-terminal-muted font-mono text-sm text-center py-8">
          No {showGainers ? "gainers" : "losers"} to display
        </div>
      ) : (
        <div className="space-y-2">
          {topMovers.map(({ company, change }, index) => (
            <button
              key={company.id}
              onClick={() => onStockClick(company)}
              className="w-full flex items-center gap-3 p-3 rounded border border-terminal-border bg-terminal-bg/30 hover:border-terminal-accent hover:bg-terminal-accent/5 transition-all duration-200"
            >
              <div className="flex items-center gap-2 min-w-[3rem]">
                <span className="font-mono text-terminal-muted text-sm">
                  #{index + 1}
                </span>
                <CompanyLogo ticker={company.ticker} size="sm" />
              </div>
              <div className="flex-1 text-left">
                <div className="font-mono font-bold text-terminal-text">
                  {company.ticker}
                </div>
                <div className="font-mono text-xs text-terminal-muted">
                  {company.sector}
                </div>
              </div>
              <div className="text-right">
                <div
                  className={`font-mono font-bold text-lg ${
                    showGainers
                      ? "text-terminal-success"
                      : "text-terminal-danger"
                  }`}
                >
                  {formatPercent(change)}
                </div>
              </div>
            </button>
          ))}
        </div>
      )}
    </Card>
  );
}
