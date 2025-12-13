import { PortfolioChart } from './PortfolioChart'
import { PortfolioStats } from './PortfolioStats'
import { TopPerformers } from './TopPerformers'
import { CompactNewsFeed } from './CompactNewsFeed'
import { AIPerformanceWidget } from './AIPerformanceWidget'
import { Watchlist } from './Watchlist'

export function Dashboard() {
  return (
    <div className="min-h-screen bg-terminal-bg p-4">
      <div className="max-w-[1800px] mx-auto">
        {/* Bloomberg Terminal Two-Column Layout */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-4">

          {/* LEFT COLUMN - Portfolio Analytics */}
          <div className="lg:col-span-8 space-y-4">
            <PortfolioChart />
            <PortfolioStats />
            <TopPerformers />
          </div>

          {/* RIGHT COLUMN - News & Leaderboard */}
          <div className="lg:col-span-4 space-y-4">
            <Watchlist />
            <CompactNewsFeed />
            <AIPerformanceWidget />
          </div>

        </div>
      </div>
    </div>
  )
}
