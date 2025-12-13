import { useGameStore } from "../../store/gameStore";
import { Card } from "../common/Card";
import { formatCurrency, formatPercent } from "../../utils/formatting";
import {
  calculatePortfolioValue,
  calculateReturn,
} from "../../engine/game/portfolioCalculator";
import { getStrategyInfo } from "../../engine/ai/decisionEngine";

export function AIProfilesView() {
  const humanPlayer = useGameStore((state) => state.humanPlayer);
  const aiPlayers = useGameStore((state) => state.aiPlayers);
  const companies = useGameStore((state) => state.companies);
  const currentTurn = useGameStore((state) => state.currentTurn);

  // Combine all players and calculate their stats
  const allPlayers = [humanPlayer, ...aiPlayers].map((player) => {
    const portfolioValue = calculatePortfolioValue(player.portfolio, companies);
    const returnPercent = calculateReturn(player.portfolio, companies);
    const strategyInfo = player.aiStrategy
      ? getStrategyInfo(player.aiStrategy)
      : null;

    return {
      ...player,
      portfolioValue,
      returnPercent,
      strategyInfo,
    };
  });

  // Sort by portfolio value (descending)
  allPlayers.sort((a, b) => b.portfolioValue - a.portfolioValue);

  const currentYear = Math.floor((currentTurn - 1) / 12) + 1;
  const monthsIntoYear = ((currentTurn - 1) % 12) + 1;

  return (
    <div className="space-y-6">
      <Card title="Firm Performance Leaderboard">
        <p className="text-gray-400 mb-2">
          Year {currentYear}, Month {monthsIntoYear} • Current standings of all
          traders at Stonks Inc.
        </p>
        <p className="text-sm text-gray-500 mb-6">
          Remember: You need to achieve at least 25% annual return to keep your
          job.
        </p>

        <div className="space-y-4">
          {allPlayers.map((player, index) => {
            const rank = index + 1;
            const isHuman = player.isHuman;
            const returnColor =
              player.returnPercent >= 25
                ? "text-green-400"
                : player.returnPercent >= 0
                ? "text-yellow-400"
                : "text-red-400";

            return (
              <div
                key={player.id}
                className={`rounded-lg p-6 border-2 ${
                  isHuman
                    ? "bg-blue-900/20 border-blue-500"
                    : "bg-gray-700/50 border-gray-600"
                }`}
              >
                <div className="flex items-center gap-6">
                  {/* Rank */}
                  <div className="text-center min-w-[60px]">
                    <div
                      className={`text-3xl font-bold ${
                        rank === 1
                          ? "text-yellow-400"
                          : rank === 2
                          ? "text-gray-300"
                          : rank === 3
                          ? "text-orange-400"
                          : "text-gray-500"
                      }`}
                    >
                      #{rank}
                    </div>
                  </div>

                  {/* Avatar & Name */}
                  <div className="flex items-center gap-4 flex-1">
                    <div
                      className={`w-16 h-16 rounded-full flex items-center justify-center text-2xl font-bold ${
                        isHuman
                          ? "bg-gradient-to-br from-blue-500 to-cyan-500"
                          : "bg-gradient-to-br from-gray-500 to-gray-700"
                      }`}
                    >
                      {player.name[0]}
                    </div>
                    <div>
                      <div className="flex items-center gap-2">
                        <h3 className="text-xl font-bold text-white">
                          {player.name}
                          {isHuman && (
                            <span className="text-blue-400 text-sm">(You)</span>
                          )}
                        </h3>
                      </div>
                      {player.strategyInfo && (
                        <p className="text-sm text-gray-400 mt-1">
                          {player.strategyInfo.name}
                        </p>
                      )}
                    </div>
                  </div>

                  {/* Performance Stats */}
                  <div className="grid grid-cols-3 gap-8 text-right">
                    <div>
                      <div className="text-xs text-gray-400 mb-1">
                        Portfolio Value
                      </div>
                      <div className="text-lg font-bold text-white">
                        {formatCurrency(player.portfolioValue)}
                      </div>
                    </div>
                    <div>
                      <div className="text-xs text-gray-400 mb-1">
                        Total Return
                      </div>
                      <div className={`text-lg font-bold ${returnColor}`}>
                        {formatPercent(player.returnPercent)}
                      </div>
                    </div>
                    <div>
                      <div className="text-xs text-gray-400 mb-1">Cash</div>
                      <div className="text-lg font-semibold text-green-400">
                        {formatCurrency(player.portfolio.cash)}
                      </div>
                    </div>
                  </div>
                </div>

                {/* Holdings Preview */}
                {player.portfolio.holdings.length > 0 && (
                  <div className="mt-4 pt-4 border-t border-gray-600">
                    <div className="flex items-center justify-between">
                      <span className="text-xs text-gray-400">
                        {player.portfolio.holdings.length} position
                        {player.portfolio.holdings.length !== 1 ? "s" : ""}
                      </span>
                      <div className="flex gap-3 text-xs">
                        {player.portfolio.holdings
                          .sort((a, b) => {
                            const companyA = companies.find(
                              (c) => c.id === a.companyId
                            );
                            const companyB = companies.find(
                              (c) => c.id === b.companyId
                            );
                            const valueA = companyA
                              ? a.shares * companyA.currentPrice
                              : 0;
                            const valueB = companyB
                              ? b.shares * companyB.currentPrice
                              : 0;
                            return valueB - valueA;
                          })
                          .slice(0, 5)
                          .map((holding) => {
                            const company = companies.find(
                              (c) => c.id === holding.companyId
                            );
                            if (!company) return null;

                            const value = holding.shares * company.currentPrice;
                            const gainLoss =
                              ((value - holding.totalCost) /
                                holding.totalCost) *
                              100;

                            return (
                              <span
                                key={holding.companyId}
                                className={`font-mono ${
                                  gainLoss >= 0
                                    ? "text-green-400"
                                    : "text-red-400"
                                }`}
                              >
                                ${company.ticker}
                              </span>
                            );
                          })}
                      </div>
                    </div>
                  </div>
                )}
              </div>
            );
          })}
        </div>
      </Card>
    </div>
  );
}
