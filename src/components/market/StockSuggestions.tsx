import { useGameStore } from "../../store/gameStore";
import { Card } from "../common/Card";
import { CompanyLogo } from "../common/CompanyLogo";
import { Company } from "../../types/game.types";
import { formatCurrency, formatPercent } from "../../utils/formatting";

interface StockSuggestionsProps {
  onStockClick: (company: Company) => void;
}

export function StockSuggestions({ onStockClick }: StockSuggestionsProps) {
  const companies = useGameStore((state) => state.companies);
  const portfolio = useGameStore((state) => state.humanPlayer.portfolio);
  const calendarEvents = useGameStore((state) => state.calendarEvents);
  const currentTurn = useGameStore((state) => state.currentTurn);

  const getSuggestions = (): Company[] => {
    const activeCompanies = companies.filter((c) => !c.isBankrupt);

    // Exclude stocks already in portfolio
    const holdingIds = new Set(portfolio.holdings.map((h) => h.companyId));
    const availableCompanies = activeCompanies.filter(
      (c) => !holdingIds.has(c.id)
    );

    if (availableCompanies.length === 0) return [];

    const suggestions: Company[] = [];

    // 1. Get 2 value plays (low P/E ratio, under 15)
    const valuePlays = [...availableCompanies]
      .filter((c) => c.peRatio > 0 && c.peRatio < 15)
      .sort((a, b) => a.peRatio - b.peRatio)
      .slice(0, 2);
    suggestions.push(...valuePlays);

    // 2. Get 2 momentum plays (recent strong gainers)
    const momentumPlays = [...availableCompanies]
      .filter((c) => !suggestions.includes(c))
      .sort((a, b) => {
        const changeA = (a.currentPrice - a.previousPrice) / a.previousPrice;
        const changeB = (b.currentPrice - b.previousPrice) / b.previousPrice;
        return changeB - changeA;
      })
      .slice(0, 2);
    suggestions.push(...momentumPlays);

    // 3. Get 1 dividend stock (highest yield)
    const dividendStock = [...availableCompanies]
      .filter((c) => !suggestions.includes(c) && c.dividendYield > 0)
      .sort((a, b) => b.dividendYield - a.dividendYield)
      .slice(0, 1);
    suggestions.push(...dividendStock);

    // 4. Get 1 upcoming earnings stock
    const upcomingEarningsIds = new Set(
      calendarEvents
        .filter(
          (e) => e.type === "Earnings Report" && e.turn <= currentTurn + 2
        )
        .map((e) => e.companyId)
    );
    const earningsStock = [...availableCompanies]
      .filter((c) => !suggestions.includes(c) && upcomingEarningsIds.has(c.id))
      .slice(0, 1);
    suggestions.push(...earningsStock);

    return suggestions.slice(0, 6); // Max 6 suggestions
  };

  const suggestions = getSuggestions();

  if (suggestions.length === 0) {
    return (
      <Card title="You Might Be Interested In">
        <div className="text-terminal-muted font-mono text-sm text-center py-8">
          No suggestions available. You own everything!
        </div>
      </Card>
    );
  }

  const getSuggestionReason = (company: Company): string => {
    const holdingIds = new Set(portfolio.holdings.map((h) => h.companyId));
    const availableCompanies = companies.filter(
      (c) => !c.isBankrupt && !holdingIds.has(c.id)
    );

    // Check if it's a value play
    if (company.peRatio > 0 && company.peRatio < 15) {
      const valuePlays = [...availableCompanies]
        .filter((c) => c.peRatio > 0 && c.peRatio < 15)
        .sort((a, b) => a.peRatio - b.peRatio);
      if (valuePlays.indexOf(company) < 2) {
        return `Value Play • P/E: ${company.peRatio.toFixed(1)}`;
      }
    }

    // Check if it's a momentum play
    const change =
      (company.currentPrice - company.previousPrice) / company.previousPrice;
    if (change > 0.05) {
      return `Strong Momentum • ${formatPercent(change)}`;
    }

    // Check if it has upcoming earnings
    const upcomingEarningsIds = new Set(
      calendarEvents
        .filter(
          (e) => e.type === "Earnings Report" && e.turn <= currentTurn + 2
        )
        .map((e) => e.companyId)
    );
    if (upcomingEarningsIds.has(company.id)) {
      return "Upcoming Earnings Report";
    }

    // Check if it's a dividend stock
    if (company.dividendYield > 0.03) {
      return `High Dividend • ${formatPercent(company.dividendYield)}`;
    }

    return "Recommended";
  };

  return (
    <Card title="You Might Be Interested In">
      <div className="space-y-2">
        {suggestions.map((company) => {
          const priceChange =
            (company.currentPrice - company.previousPrice) /
            company.previousPrice;
          const reason = getSuggestionReason(company);

          return (
            <button
              key={company.id}
              onClick={() => onStockClick(company)}
              className="w-full flex items-center gap-3 p-3 rounded border border-terminal-border bg-terminal-bg/30 hover:border-terminal-accent hover:bg-terminal-accent/5 transition-all duration-200"
            >
              <CompanyLogo ticker={company.ticker} size="sm" />
              <div className="flex-1 text-left">
                <div className="flex items-center gap-2">
                  <span className="font-mono font-bold text-terminal-text">
                    {company.ticker}
                  </span>
                  <span className="font-mono text-xs text-terminal-muted">
                    {company.sector}
                  </span>
                </div>
                <div className="font-mono text-xs text-terminal-muted mt-0.5">
                  {reason}
                </div>
              </div>
              <div className="text-right">
                <div className="font-mono font-bold text-terminal-text">
                  {formatCurrency(company.currentPrice)}
                </div>
                <div
                  className={`font-mono text-sm ${
                    priceChange >= 0
                      ? "text-terminal-success"
                      : "text-terminal-danger"
                  }`}
                >
                  {formatPercent(priceChange)}
                </div>
              </div>
            </button>
          );
        })}
      </div>
    </Card>
  );
}
