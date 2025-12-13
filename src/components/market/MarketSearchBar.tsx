import { useState, useRef, useEffect } from "react";
import { useGameStore } from "../../store/gameStore";
import { Company } from "../../types/game.types";
import { CompanyLogo } from "../common/CompanyLogo";
import { formatCurrency, formatPercent } from "../../utils/formatting";

interface MarketSearchBarProps {
  onStockClick: (company: Company) => void;
  onSearchChange: (query: string) => void;
}

export function MarketSearchBar({
  onStockClick,
  onSearchChange,
}: MarketSearchBarProps) {
  const companies = useGameStore((state) => state.companies);
  const [searchQuery, setSearchQuery] = useState("");
  const [showDropdown, setShowDropdown] = useState(false);
  const [highlightedIndex, setHighlightedIndex] = useState(0);
  const searchRef = useRef<HTMLDivElement>(null);
  const inputRef = useRef<HTMLInputElement>(null);

  // Filter companies based on search query
  const filteredCompanies = searchQuery.trim()
    ? companies
        .filter(
          (company) =>
            company.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
            company.ticker.toLowerCase().includes(searchQuery.toLowerCase()) ||
            company.sector.toLowerCase().includes(searchQuery.toLowerCase())
        )
        .slice(0, 8) // Limit to 8 results
    : [];

  // Close dropdown when clicking outside
  useEffect(() => {
    const handleClickOutside = (event: MouseEvent) => {
      if (
        searchRef.current &&
        !searchRef.current.contains(event.target as Node)
      ) {
        setShowDropdown(false);
      }
    };

    document.addEventListener("mousedown", handleClickOutside);
    return () => document.removeEventListener("mousedown", handleClickOutside);
  }, []);

  // Update search state
  useEffect(() => {
    onSearchChange(searchQuery);
  }, [searchQuery, onSearchChange]);

  const handleInputChange = (value: string) => {
    setSearchQuery(value);
    setShowDropdown(value.trim().length > 0);
    setHighlightedIndex(0);
  };

  const handleStockSelect = (company: Company) => {
    onStockClick(company);
    setSearchQuery("");
    setShowDropdown(false);
    inputRef.current?.blur();
  };

  const handleKeyDown = (e: React.KeyboardEvent) => {
    if (!showDropdown || filteredCompanies.length === 0) return;

    if (e.key === "ArrowDown") {
      e.preventDefault();
      setHighlightedIndex((prev) => (prev + 1) % filteredCompanies.length);
    } else if (e.key === "ArrowUp") {
      e.preventDefault();
      setHighlightedIndex(
        (prev) =>
          (prev - 1 + filteredCompanies.length) % filteredCompanies.length
      );
    } else if (e.key === "Enter" && filteredCompanies[highlightedIndex]) {
      e.preventDefault();
      handleStockSelect(filteredCompanies[highlightedIndex]);
    } else if (e.key === "Escape") {
      setShowDropdown(false);
      inputRef.current?.blur();
    }
  };

  return (
    <div ref={searchRef} className="relative col-span-full mb-4">
      <div className="relative">
        <input
          ref={inputRef}
          type="text"
          value={searchQuery}
          onChange={(e) => handleInputChange(e.target.value)}
          onFocus={() => searchQuery.trim() && setShowDropdown(true)}
          onKeyDown={handleKeyDown}
          placeholder="Search stocks by name, ticker, or sector..."
          className="w-full px-4 py-3 pl-12 font-mono text-terminal-text bg-terminal-bg border border-terminal-border rounded focus:outline-none focus:border-terminal-accent focus:ring-2 focus:ring-terminal-accent/50 transition-all"
        />
        <svg
          className="absolute left-4 top-1/2 -translate-y-1/2 w-5 h-5 text-terminal-muted"
          fill="none"
          stroke="currentColor"
          viewBox="0 0 24 24"
        >
          <path
            strokeLinecap="round"
            strokeLinejoin="round"
            strokeWidth={2}
            d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z"
          />
        </svg>
        {searchQuery && (
          <button
            onClick={() => handleInputChange("")}
            className="absolute right-4 top-1/2 -translate-y-1/2 text-terminal-muted hover:text-terminal-text transition-colors"
          >
            <svg
              className="w-5 h-5"
              fill="none"
              stroke="currentColor"
              viewBox="0 0 24 24"
            >
              <path
                strokeLinecap="round"
                strokeLinejoin="round"
                strokeWidth={2}
                d="M6 18L18 6M6 6l12 12"
              />
            </svg>
          </button>
        )}
      </div>

      {/* Dropdown results */}
      {showDropdown && filteredCompanies.length > 0 && (
        <div className="absolute z-50 w-full mt-2 bg-terminal-bg border border-terminal-border rounded shadow-lg max-h-96 overflow-y-auto">
          {filteredCompanies.map((company, index) => {
            const priceChange =
              (company.currentPrice - company.previousPrice) /
              company.previousPrice;
            const isHighlighted = index === highlightedIndex;

            return (
              <button
                key={company.id}
                onClick={() => handleStockSelect(company)}
                onMouseEnter={() => setHighlightedIndex(index)}
                className={`w-full flex items-center gap-3 p-3 border-b border-terminal-border last:border-b-0 transition-colors ${
                  isHighlighted
                    ? "bg-terminal-accent/20 border-terminal-accent"
                    : "hover:bg-terminal-accent/10"
                }`}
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
                  <div className="font-mono text-xs text-terminal-muted">
                    {company.name}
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
      )}

      {/* No results message */}
      {showDropdown && searchQuery.trim() && filteredCompanies.length === 0 && (
        <div className="absolute z-50 w-full mt-2 bg-terminal-bg border border-terminal-border rounded shadow-lg p-4">
          <div className="text-terminal-muted font-mono text-sm text-center">
            No stocks found matching "{searchQuery}"
          </div>
        </div>
      )}
    </div>
  );
}
