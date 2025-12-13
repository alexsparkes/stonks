import { Button } from "./Button";
import { formatCurrency, formatPercent } from "../../utils/formatting";

interface GameOverScreenProps {
  annualReturn: number;
  portfolioValue: number;
  startValue: number;
  year: number;
  onRestart: () => void;
}

export function GameOverScreen({
  annualReturn,
  portfolioValue,
  startValue,
  year,
  onRestart,
}: GameOverScreenProps) {
  return (
    <div className="min-h-screen bg-terminal-bg text-white font-mono flex items-center justify-center p-8">
      <div className="max-w-3xl w-full">
        {/* Title */}
        <div className="text-center mb-8">
          <h1 className="text-5xl font-bold text-red-400 mb-4">TERMINATED</h1>
          <p className="text-xl text-terminal-muted">
            Your employment at Stonks Inc. has been terminated
          </p>
        </div>

        {/* Main Content Card */}
        <div className="bg-gray-800 border-2 border-red-500 rounded-lg p-8 mb-8">
          <div className="border-b border-gray-700 pb-6 mb-6">
            <h2 className="text-2xl font-bold text-red-400 mb-4">
              Performance Review - Year {year}
            </h2>

            <p className="text-terminal-text mb-6">Dear Junior Trader,</p>

            <p className="text-terminal-text mb-4">
              After careful review of your annual performance, we regret to
              inform you that your services are no longer required at Stonks
              Inc.
            </p>

            <p className="text-terminal-text mb-6">
              As outlined in your employment contract, all junior traders must
              achieve a minimum annual return of{" "}
              <span className="text-terminal-accent font-bold">25%</span> to
              maintain their position.
            </p>
          </div>

          {/* Performance Stats */}
          <div className="space-y-4 mb-6">
            <div className="flex justify-between items-center p-4 bg-terminal-bg rounded">
              <span className="text-gray-400">Required Annual Return:</span>
              <span className="text-terminal-accent font-bold text-xl">
                +25.00%
              </span>
            </div>

            <div className="flex justify-between items-center p-4 bg-terminal-bg rounded">
              <span className="text-gray-400">Your Annual Return:</span>
              <span
                className={`font-bold text-xl ${
                  annualReturn >= 0.25 ? "text-green-400" : "text-red-400"
                }`}
              >
                {formatPercent(annualReturn * 100)}
              </span>
            </div>

            <div className="flex justify-between items-center p-4 bg-terminal-bg rounded">
              <span className="text-gray-400">Starting Value:</span>
              <span className="text-white font-bold">
                {formatCurrency(startValue)}
              </span>
            </div>

            <div className="flex justify-between items-center p-4 bg-terminal-bg rounded">
              <span className="text-gray-400">Final Value:</span>
              <span className="text-white font-bold">
                {formatCurrency(portfolioValue)}
              </span>
            </div>

            <div className="flex justify-between items-center p-4 bg-red-900/30 border border-red-500 rounded">
              <span className="text-red-300">Shortfall:</span>
              <span className="text-red-400 font-bold text-xl">
                {formatPercent((0.25 - annualReturn) * 100)}
              </span>
            </div>
          </div>

          <div className="border-t border-gray-700 pt-6">
            <p className="text-terminal-muted text-sm mb-2">
              Your personal belongings have been packed. Security will escort
              you from the building.
            </p>
            <p className="text-terminal-muted text-sm">
              Good luck in your future endeavors.
            </p>
            <p className="text-terminal-muted text-sm mt-4">- The Management</p>
          </div>
        </div>

        {/* Restart Button */}
        <div className="text-center">
          <Button
            variant="primary"
            onClick={onRestart}
            className="text-xl px-12 py-4"
          >
            Try Again
          </Button>
        </div>

        {/* Footer */}
        <div className="text-center mt-8 text-sm text-gray-600">
          <p>Remember: In the world of high finance, results are everything.</p>
        </div>
      </div>
    </div>
  );
}
