import { useState } from "react";
import { useGameStore } from "../../store/gameStore";
import { Company, Sector } from "../../types/game.types";
import { Card } from "../common/Card";
import { CompanyLogo } from "../common/CompanyLogo";
import { TradeModal } from "./TradeModal";
import { MarketOverview } from "./MarketOverview";
import { SectorPerformanceBar } from "./SectorPerformanceBar";
import { StockSuggestions } from "./StockSuggestions";
import { MarketSearchBar } from "./MarketSearchBar";
import { UpcomingEventsWidget } from "./UpcomingEventsWidget";
import { MarketTopMovers } from "./MarketTopMovers";
import { Watchlist } from "../dashboard/Watchlist";
import { CompactNewsFeed } from "../dashboard/CompactNewsFeed";
import { formatCurrency, formatPercent } from "../../utils/formatting";

export function MarketView() {
  const companies = useGameStore((state) => state.companies);
  const [selectedCompany, setSelectedCompany] = useState<Company | null>(null);
  const [filterSector, setFilterSector] = useState<Sector | null>(null);
  const [searchQuery, setSearchQuery] = useState("");

  // Filter companies by sector and search query
  const filteredCompanies = companies.filter((company) => {
    const matchesSector = !filterSector || company.sector === filterSector;
    const matchesSearch =
      !searchQuery.trim() ||
      company.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
      company.ticker.toLowerCase().includes(searchQuery.toLowerCase()) ||
      company.sector.toLowerCase().includes(searchQuery.toLowerCase());

    return matchesSector && matchesSearch;
  });

  const renderCompany = (company: Company) => {
    const priceChange =
      (company.currentPrice - company.previousPrice) / company.previousPrice;
    const isPositive = priceChange >= 0;

    return (
      <button
        key={company.id}
        onClick={() => !company.isBankrupt && setSelectedCompany(company)}
        className={`w-full p-4 rounded border transition-all duration-200 ${
          company.isBankrupt
            ? "border-terminal-border bg-terminal-bg/20 opacity-50 cursor-not-allowed"
            : "border-terminal-border bg-terminal-bg/30 hover:border-terminal-accent hover:bg-terminal-accent/5 cursor-pointer"
        }`}
      >
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-4 flex-1">
            <CompanyLogo ticker={company.ticker} size="md" />
            <div className="text-left">
              <div className="flex items-center gap-2">
                <span className="font-mono font-bold text-terminal-text">
                  {company.ticker}
                </span>
                {company.isBankrupt && (
                  <span className="px-2 py-0.5 bg-terminal-danger/20 text-terminal-danger text-xs font-mono rounded border border-terminal-danger">
                    BANKRUPT
                  </span>
                )}
              </div>
              <div className="font-mono text-sm text-terminal-muted">
                {company.name} • {company.sector}
              </div>
            </div>
          </div>

          <div className="text-right">
            <div className="font-mono text-xl font-bold text-terminal-text">
              {formatCurrency(company.currentPrice)}
            </div>
            <div
              className={`font-mono text-sm ${
                isPositive ? "text-terminal-success" : "text-terminal-danger"
              }`}
            >
              {formatPercent(priceChange)}
            </div>
          </div>
        </div>
      </button>
    );
  };

  return (
    <div className="space-y-6">
      {/* Search Bar */}
      <MarketSearchBar
        onStockClick={setSelectedCompany}
        onSearchChange={setSearchQuery}
      />

      {/* Market Overview - Full Width */}
      <MarketOverview />

      {/* Sector Performance Bar - Full Width */}
      <SectorPerformanceBar
        onSectorClick={setFilterSector}
        selectedSector={filterSector}
      />

      {/* Two Column Grid - Stock Suggestions & Watchlist */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <StockSuggestions onStockClick={setSelectedCompany} />
        <Watchlist onSelectCompany={setSelectedCompany} />
      </div>

      {/* Two Column Grid - Top Movers & Upcoming Events */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <MarketTopMovers onStockClick={setSelectedCompany} />
        <UpcomingEventsWidget onStockClick={setSelectedCompany} />
      </div>

      {/* News Feed - Full Width */}
      <div className="col-span-full">
        <CompactNewsFeed />
      </div>

      {/* All Stocks List */}
      <Card
        title={
          searchQuery
            ? `Search Results (${filteredCompanies.length})`
            : filterSector
            ? `${filterSector} Stocks (${filteredCompanies.length})`
            : `All Stocks (${filteredCompanies.length})`
        }
      >
        {filteredCompanies.length === 0 ? (
          <div className="text-terminal-muted font-mono text-sm text-center py-8">
            {searchQuery
              ? `No stocks found matching "${searchQuery}"`
              : "No stocks to display"}
          </div>
        ) : (
          <div className="space-y-2">
            {filteredCompanies.map(renderCompany)}
          </div>
        )}
      </Card>

      {/* Trade Modal */}
      <TradeModal
        isOpen={selectedCompany !== null}
        onClose={() => setSelectedCompany(null)}
        company={selectedCompany}
      />
    </div>
  );
}
