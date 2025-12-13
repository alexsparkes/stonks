import { useState, useMemo } from "react";
import { Company } from "../../types/game.types";
import { useGameStore } from "../../store/gameStore";
import { Modal } from "../common/Modal";
import { Button } from "../common/Button";
import { formatCurrency } from "../../utils/formatting";
import {
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer,
  ComposedChart,
  Bar,
  Cell,
} from "recharts";

interface TradeModalProps {
  isOpen: boolean;
  onClose: () => void;
  company: Company | null;
}

type TimeRange = "1M" | "3M" | "6M" | "1Y" | "ALL";

export function TradeModal({ isOpen, onClose, company }: TradeModalProps) {
  const [tradeType, setTradeType] = useState<"BUY" | "SELL">("BUY");
  const [shares, setShares] = useState<string>("");
  const [message, setMessage] = useState<{
    text: string;
    type: "success" | "error";
  } | null>(null);
  const [timeRange, setTimeRange] = useState<TimeRange>("1Y");

  const humanPlayer = useGameStore((state) => state.humanPlayer);
  const makeTrade = useGameStore((state) => state.makeTrade);
  const toggleWatchlist = useGameStore((state) => state.toggleWatchlist);
  const currentTurn = useGameStore((state) => state.currentTurn);

  // Filter price history based on selected time range - MUST be before early return
  const filteredHistory = useMemo(() => {
    if (!company) return [];

    const turnsToShow = {
      "1M": 1,
      "3M": 3,
      "6M": 6,
      "1Y": 12,
      ALL: company.priceHistory.length,
    }[timeRange];

    const startIndex = Math.max(0, company.priceHistory.length - turnsToShow);
    return company.priceHistory.slice(startIndex);
  }, [company, timeRange]);

  if (!company) return null;

  const isFollowing = humanPlayer.watchlist.includes(company.id);
  const currentHolding = humanPlayer.portfolio.holdings.find(
    (h) => h.companyId === company.id
  );
  const sharesOwned = currentHolding?.shares || 0;
  const sharesNum = parseInt(shares) || 0;
  const total = sharesNum * company.currentPrice;

  const handleTrade = () => {
    if (sharesNum <= 0) {
      setMessage({
        text: "Please enter a valid number of shares",
        type: "error",
      });
      return;
    }

    const result = makeTrade(company.id, tradeType, sharesNum);

    if (result.success) {
      setMessage({ text: result.message, type: "success" });
      setShares("");
      setTimeout(() => {
        onClose();
        setMessage(null);
      }, 1500);
    } else {
      setMessage({ text: result.message, type: "error" });
    }
  };

  const maxAffordable = humanPlayer.portfolio.cash / company.currentPrice;

  // Format price history for chart
  const chartData = filteredHistory.map((point) => {
    const year = Math.floor((point.turn - 1) / 12) + 1;
    const month = ((point.turn - 1) % 12) + 1;
    const isGrowing = point.close > point.open;
    return {
      turn: point.turn,
      label: `Y${year} M${month}`,
      wick: [point.low, point.high],
      body: isGrowing ? [point.open, point.close] : [point.close, point.open],
      isGrowing,
      open: point.open,
      high: point.high,
      low: point.low,
      close: point.close,
    };
  });

  // Calculate price change based on filtered data
  const firstPrice = filteredHistory[0]?.close || company.currentPrice;
  const priceChange = company.currentPrice - firstPrice;
  const priceChangePercent =
    firstPrice > 0 ? (priceChange / firstPrice) * 100 : 0;
  const priceChangeColor =
    priceChange >= 0 ? "text-neon-green" : "text-red-400";

  return (
    <Modal
      isOpen={isOpen}
      onClose={onClose}
      title={`Trade ${company.name} ($${company.ticker})`}
    >
      <div className="flex gap-6 min-h-[650px]">
        {/* Left Column - Chart */}
        <div className="flex-1 flex flex-col">
          <div className="bg-terminal-panel border border-terminal-border rounded-lg p-4 flex-1 flex flex-col">
            {/* Chart Header */}
            <div className="flex items-center justify-between mb-4">
              <div>
                <div className="font-mono text-2xl font-bold text-terminal-accent">
                  {formatCurrency(company.currentPrice)}
                </div>
                <div className={`font-mono text-sm ${priceChangeColor}`}>
                  {priceChange >= 0 ? "+" : ""}
                  {formatCurrency(priceChange)} ({priceChange >= 0 ? "+" : ""}
                  {priceChangePercent.toFixed(2)}%)
                </div>
              </div>
              <Button
                className="text-xs px-3 py-1"
                variant={isFollowing ? "secondary" : "primary"}
                onClick={() => toggleWatchlist(company.id)}
              >
                {isFollowing ? "★ Following" : "☆ Follow"}
              </Button>
            </div>

            {/* Time Range Selector */}
            <div className="flex gap-1 mb-4">
              {(["1M", "3M", "6M", "1Y", "ALL"] as TimeRange[]).map((range) => (
                <button
                  key={range}
                  onClick={() => setTimeRange(range)}
                  className={`px-3 py-1 text-xs font-mono rounded transition-colors ${
                    timeRange === range
                      ? "bg-terminal-accent text-terminal-bg font-bold"
                      : "bg-gray-700 text-gray-400 hover:bg-gray-600 hover:text-white"
                  }`}
                >
                  {range}
                </button>
              ))}
            </div>

            {/* Chart */}
            {chartData.length > 1 ? (
              <ResponsiveContainer width="100%" height="100%">
                <ComposedChart data={chartData} barCategoryGap={-7}>
                  <CartesianGrid strokeDasharray="3 3" stroke="#1a2332" />
                  <XAxis
                    dataKey="label"
                    stroke="#6b7280"
                    style={{ fontFamily: "monospace", fontSize: "10px" }}
                    tick={{ fill: "#6b7280" }}
                  />
                  <YAxis
                    stroke="#6b7280"
                    style={{ fontFamily: "monospace", fontSize: "10px" }}
                    tick={{ fill: "#6b7280" }}
                    tickFormatter={(value) => `$${value.toFixed(0)}`}
                    domain={["dataMin - 5", "dataMax + 5"]}
                  />
                  <Tooltip
                    contentStyle={{
                      backgroundColor: "#0f1419",
                      border: "1px solid #00d4ff",
                      borderRadius: "4px",
                      fontFamily: "monospace",
                      fontSize: "11px",
                    }}
                    labelStyle={{ color: "#00d4ff", fontWeight: "bold" }}
                    formatter={(value: any, name: any, props: any) => {
                      const { open, high, low, close } = props.payload;
                      return [
                        `Open: ${formatCurrency(open)}`,
                        `High: ${formatCurrency(high)}`,
                        `Low: ${formatCurrency(low)}`,
                        `Close: ${formatCurrency(close)}`,
                      ].join("\n");
                    }}
                  />
                  <Bar dataKey="wick" barSize={1}>
                    {chartData.map((entry, index) => (
                      <Cell
                        key={`cell-${index}`}
                        fill={entry.isGrowing ? "#26a69a" : "#ef5350"}
                      />
                    ))}
                  </Bar>
                  <Bar dataKey="body" barSize={7}>
                    {chartData.map((entry, index) => (
                      <Cell
                        key={`cell-${index}`}
                        fill={entry.isGrowing ? "#26a69a" : "#ef5350"}
                      />
                    ))}
                  </Bar>
                </ComposedChart>
              </ResponsiveContainer>
            ) : (
              <div className="flex-1 flex items-center justify-center text-gray-500">
                Insufficient price history
              </div>
            )}
          </div>
        </div>

        {/* Right Column - Trading Controls */}
        <div className="w-80 flex flex-col gap-4 max-h-[600px] overflow-y-auto">
          {/* Company Info */}
          <div className="bg-gray-700 p-4 rounded-lg">
            <div className="grid grid-cols-2 gap-3 text-sm">
              <div>
                <div className="text-gray-400 text-xs">Shares Owned</div>
                <div className="text-lg font-bold text-white">
                  {sharesOwned.toFixed(4).replace(/\.?0+$/, "")}
                </div>
              </div>
              <div>
                <div className="text-gray-400 text-xs">Available Cash</div>
                <div className="text-lg font-semibold text-green-400">
                  {formatCurrency(humanPlayer.portfolio.cash)}
                </div>
              </div>
            </div>
          </div>

          {/* Company Details */}
          <div className="bg-terminal-panel border border-terminal-border rounded-lg p-4">
            <h3 className="text-sm font-bold text-terminal-accent mb-3">
              Company Details
            </h3>
            <div className="space-y-2 text-xs">
              <div className="flex justify-between">
                <span className="text-gray-400">Market Cap</span>
                <span className="text-white font-mono">
                  {formatCurrency(
                    company.currentPrice * company.sharesOutstanding
                  )}
                </span>
              </div>
              <div className="flex justify-between">
                <span className="text-gray-400">P/E Ratio</span>
                <span className="text-white font-mono">
                  {company.eps > 0
                    ? (company.currentPrice / company.eps).toFixed(2)
                    : "N/A"}
                </span>
              </div>
              <div className="flex justify-between">
                <span className="text-gray-400">EPS</span>
                <span className="text-white font-mono">
                  {formatCurrency(company.eps)}
                </span>
              </div>
              <div className="flex justify-between">
                <span className="text-gray-400">Book Value</span>
                <span className="text-white font-mono">
                  {formatCurrency(company.bookValue)}
                </span>
              </div>
              <div className="flex justify-between">
                <span className="text-gray-400">Debt/Equity</span>
                <span className="text-white font-mono">
                  {company.debtToEquity.toFixed(2)}
                </span>
              </div>
              <div className="flex justify-between">
                <span className="text-gray-400">Profit Margin</span>
                <span className="text-white font-mono">
                  {(company.profitMargin * 100).toFixed(1)}%
                </span>
              </div>
              <div className="flex justify-between">
                <span className="text-gray-400">52-Week Range</span>
                <span className="text-white font-mono">
                  {formatCurrency(company.yearlyLow)} -{" "}
                  {formatCurrency(company.yearlyHigh)}
                </span>
              </div>
              <div className="flex justify-between">
                <span className="text-gray-400">Dividend Yield</span>
                <span className="text-white font-mono">
                  {company.dividendYield > 0
                    ? `${(company.dividendYield * 100).toFixed(2)}%`
                    : "N/A"}
                </span>
              </div>
            </div>
          </div>

          {/* Financials */}
          <div className="bg-terminal-panel border border-terminal-border rounded-lg p-4">
            <h3 className="text-sm font-bold text-terminal-accent mb-3">
              Financials
            </h3>
            <div className="space-y-2 text-xs">
              <div className="flex justify-between">
                <span className="text-gray-400">Quarterly Revenue</span>
                <span className="text-white font-mono">
                  {formatCurrency(company.quarterlyRevenue)}
                </span>
              </div>
              <div className="flex justify-between">
                <span className="text-gray-400">Quarterly Earnings</span>
                <span className="text-white font-mono">
                  {formatCurrency(company.quarterlyEarnings)}
                </span>
              </div>
              <div className="flex justify-between">
                <span className="text-gray-400">Annual Revenue</span>
                <span className="text-white font-mono">
                  {formatCurrency(company.quarterlyRevenue * 4)}
                </span>
              </div>
            </div>
          </div>

          {/* Next Earnings */}
          <div className="bg-terminal-panel border border-terminal-border rounded-lg p-4">
            <h3 className="text-sm font-bold text-terminal-accent mb-3">
              Next Earnings Report
            </h3>
            <div className="text-xs">
              <div className="flex justify-between">
                <span className="text-gray-400">Expected on Turn</span>
                <span className="text-white font-mono font-bold">
                  {company.nextEarningsDate}
                </span>
              </div>
              <div className="flex justify-between mt-2">
                <span className="text-gray-400">Turns Away</span>
                <span
                  className={`font-mono font-bold ${
                    company.nextEarningsDate - currentTurn <= 1
                      ? "text-neon-green"
                      : "text-white"
                  }`}
                >
                  {Math.max(0, company.nextEarningsDate - currentTurn)}
                </span>
              </div>
            </div>
          </div>

          {/* Trade Type Selector */}
          <div className="flex gap-2">
            <Button
              variant={tradeType === "BUY" ? "success" : "secondary"}
              onClick={() => setTradeType("BUY")}
              className="flex-1"
            >
              Buy
            </Button>
            <Button
              variant={tradeType === "SELL" ? "danger" : "secondary"}
              onClick={() => setTradeType("SELL")}
              className="flex-1"
            >
              Sell
            </Button>
          </div>

          {/* Shares Input */}
          <div>
            <label className="block text-sm font-medium text-gray-300 mb-2">
              Number of Shares (or fractions)
            </label>
            <input
              type="number"
              value={shares}
              onChange={(e) => setShares(e.target.value)}
              step="0.0001"
              min="0.0001"
              className="w-full px-4 py-2 bg-gray-700 border border-gray-600 rounded-lg text-white focus:outline-none focus:ring-2 focus:ring-blue-500"
              placeholder="Enter number of shares (e.g., 0.5)"
            />
            <div className="mt-2 flex gap-2">
              <button
                onClick={() =>
                  setShares(
                    (
                      (tradeType === "BUY" ? maxAffordable : sharesOwned) / 4
                    ).toFixed(4)
                  )
                }
                className="text-sm text-blue-400 hover:text-blue-300"
              >
                25%
              </button>
              <button
                onClick={() =>
                  setShares(
                    (
                      (tradeType === "BUY" ? maxAffordable : sharesOwned) / 2
                    ).toFixed(4)
                  )
                }
                className="text-sm text-blue-400 hover:text-blue-300"
              >
                50%
              </button>
              <button
                onClick={() =>
                  setShares(
                    (
                      (tradeType === "BUY" ? maxAffordable : sharesOwned) * 0.75
                    ).toFixed(4)
                  )
                }
                className="text-sm text-blue-400 hover:text-blue-300"
              >
                75%
              </button>
              <button
                onClick={() =>
                  setShares(
                    (tradeType === "BUY" ? maxAffordable : sharesOwned).toFixed(
                      4
                    )
                  )
                }
                className="text-sm text-blue-400 hover:text-blue-300"
              >
                Max
              </button>
            </div>
          </div>

          {/* Total Cost/Revenue */}
          {sharesNum > 0 && (
            <div className="bg-gray-700 p-4 rounded-lg">
              <div className="text-gray-400 text-sm mb-1">
                Total {tradeType === "BUY" ? "Cost" : "Revenue"}
              </div>
              <div
                className={`text-2xl font-bold font-mono ${
                  tradeType === "BUY" ? "text-red-400" : "text-green-400"
                }`}
              >
                {formatCurrency(total)}
              </div>
            </div>
          )}

          {/* Message */}
          {message && (
            <div
              className={`p-3 rounded-lg text-sm ${
                message.type === "success"
                  ? "bg-green-900 text-green-200"
                  : "bg-red-900 text-red-200"
              }`}
            >
              {message.text}
            </div>
          )}

          {/* Spacer */}
          <div className="flex-1"></div>

          {/* Actions */}
          <div className="flex gap-3">
            <Button
              variant={tradeType === "BUY" ? "success" : "danger"}
              onClick={handleTrade}
              disabled={sharesNum <= 0}
              className="flex-1 text-lg py-3"
            >
              {tradeType === "BUY" ? "Buy" : "Sell"}
            </Button>
            <Button variant="secondary" onClick={onClose} className="px-6">
              Cancel
            </Button>
          </div>
        </div>
      </div>
    </Modal>
  );
}
