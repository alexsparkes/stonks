import { useGameStore } from "../../store/gameStore";
import { Card } from "../common/Card";
import {
  getTraderLevelConfig,
  getNextLevelConfig,
} from "../../data/traderLevels";
import { formatPercent } from "../../utils/formatting";
import { MONTHS_PER_YEAR } from "../../data/constants";

export function TraderLevelWidget() {
  const humanPlayer = useGameStore((state) => state.humanPlayer);
  const currentTurn = useGameStore((state) => state.currentTurn);

  const currentLevel = humanPlayer.traderLevel || 1;
  const levelConfig = getTraderLevelConfig(currentLevel);
  const nextLevelConfig = getNextLevelConfig(currentLevel);

  // Calculate current year progress
  const turnsIntoYear = ((currentTurn - 1) % MONTHS_PER_YEAR) + 1;
  const progressPercent = (turnsIntoYear / MONTHS_PER_YEAR) * 100;

  // Calculate YTD return if we have history
  const history = humanPlayer.portfolioValueHistory || [];
  const yearStartTurn =
    Math.floor((currentTurn - 1) / MONTHS_PER_YEAR) * MONTHS_PER_YEAR + 1;
  const yearStartValue = history.find((h) => h.turn === yearStartTurn)?.value;
  const currentValue = history[history.length - 1]?.value || 0;

  let ytdReturn = 0;
  if (yearStartValue && yearStartValue > 0) {
    ytdReturn = (currentValue - yearStartValue) / yearStartValue;
  }

  const targetMet = ytdReturn >= levelConfig.requiredReturn;
  const promotionPossible =
    nextLevelConfig &&
    levelConfig.promotionReturn &&
    ytdReturn >= levelConfig.promotionReturn;

  return (
    <Card title="Your Position">
      <div className="space-y-4">
        {/* Current Level */}
        <div className="border border-terminal-border bg-terminal-bg/30 p-4 rounded">
          <div className="text-terminal-muted text-xs font-mono mb-1">
            CURRENT POSITION
          </div>
          <div className="text-2xl font-mono font-bold text-terminal-accent">
            {levelConfig.title}
          </div>
          <div className="text-xs font-mono text-terminal-muted mt-1">
            Level {currentLevel} of 5
          </div>
        </div>

        {/* Performance Targets */}
        <div className="space-y-2">
          <div className="flex items-center justify-between">
            <div className="text-terminal-muted text-sm font-mono">
              Required Target:
            </div>
            <div className="text-terminal-text font-mono font-bold">
              {formatPercent(levelConfig.requiredReturn)}
            </div>
          </div>

          {levelConfig.promotionReturn && nextLevelConfig && (
            <div className="flex items-center justify-between">
              <div className="text-terminal-muted text-sm font-mono">
                Promotion Target:
              </div>
              <div className="text-terminal-accent font-mono font-bold">
                {formatPercent(levelConfig.promotionReturn)}
              </div>
            </div>
          )}

          <div className="border-t border-terminal-border pt-2 mt-2">
            <div className="flex items-center justify-between">
              <div className="text-terminal-muted text-sm font-mono">
                YTD Return:
              </div>
              <div
                className={`font-mono font-bold text-lg ${
                  promotionPossible
                    ? "text-terminal-accent"
                    : targetMet
                    ? "text-terminal-success"
                    : ytdReturn >= 0
                    ? "text-terminal-text"
                    : "text-terminal-danger"
                }`}
              >
                {formatPercent(ytdReturn)}
              </div>
            </div>
          </div>
        </div>

        {/* Year Progress Bar */}
        <div>
          <div className="flex items-center justify-between text-xs font-mono text-terminal-muted mb-1">
            <span>Year Progress</span>
            <span>
              {turnsIntoYear}/{MONTHS_PER_YEAR} months
            </span>
          </div>
          <div className="w-full h-2 bg-terminal-border rounded-full overflow-hidden">
            <div
              className="h-full bg-terminal-accent transition-all duration-300"
              style={{ width: `${progressPercent}%` }}
            />
          </div>
        </div>

        {/* Next Level Info */}
        {nextLevelConfig && (
          <div className="border-t border-terminal-border pt-3">
            <div className="text-terminal-muted text-xs font-mono mb-1">
              NEXT POSITION
            </div>
            <div className="text-sm font-mono font-bold text-terminal-text">
              {nextLevelConfig.title}
            </div>
            <div className="text-xs font-mono text-terminal-muted mt-1">
              Requires {formatPercent(levelConfig.promotionReturn || 0)} annual
              return
            </div>
          </div>
        )}

        {!nextLevelConfig && (
          <div className="border-t border-terminal-border pt-3 text-center">
            <div className="text-sm font-mono text-terminal-accent">
              ★ Maximum Level Achieved ★
            </div>
          </div>
        )}
      </div>
    </Card>
  );
}
