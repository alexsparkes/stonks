import { useState } from "react";
import { PortfolioChart } from "./PortfolioChart";
import { PortfolioStats } from "./PortfolioStats";
import { TopPerformers } from "./TopPerformers";
import { CompactNewsFeed } from "./CompactNewsFeed";
import { AIPerformanceWidget } from "./AIPerformanceWidget";
import { Watchlist } from "./Watchlist";
import { TraderLevelWidget } from "./TraderLevelWidget";
import { TradeModal } from "../market/TradeModal";
import { Company } from "../../types/game.types";

export function Dashboard() {
  const [selectedCompany, setSelectedCompany] = useState<Company | null>(null);

  return (
    <div className="min-h-screen bg-terminal-bg p-4">
      <div className="max-w-[1800px] mx-auto">
        {/* Bloomberg Terminal Two-Column Layout */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-4">
          {/* LEFT COLUMN - Portfolio Analytics */}
          <div className="lg:col-span-8 space-y-4">
            <PortfolioChart />
            <PortfolioStats />
            <TopPerformers onSelectCompany={setSelectedCompany} />
          </div>

          {/* RIGHT COLUMN - News & Leaderboard */}
          <div className="lg:col-span-4 space-y-4">
            <TraderLevelWidget />
            <Watchlist onSelectCompany={setSelectedCompany} />
            <CompactNewsFeed />
            <AIPerformanceWidget />
          </div>
        </div>
      </div>

      {/* Trade Modal */}
      <TradeModal
        isOpen={selectedCompany !== null}
        onClose={() => setSelectedCompany(null)}
        company={selectedCompany}
      />
    </div>
  );
}
