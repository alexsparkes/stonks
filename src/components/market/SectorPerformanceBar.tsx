import { useGameStore } from "../../store/gameStore";
import { Sector } from "../../types/game.types";
import { getSectorTrendLabel } from "../../engine/market/sectorTrends";
import { formatPercent } from "../../utils/formatting";

interface SectorPerformanceBarProps {
  onSectorClick: (sector: Sector | null) => void;
  selectedSector: Sector | null;
}

export function SectorPerformanceBar({
  onSectorClick,
  selectedSector,
}: SectorPerformanceBarProps) {
  const companies = useGameStore((state) => state.companies);
  const sectorTrends = useGameStore((state) => state.sectorTrends);

  const sectors = Object.values(Sector);

  const getSectorPerformance = (sector: Sector) => {
    const sectorCompanies = companies.filter(
      (c) => c.sector === sector && !c.isBankrupt
    );
    if (sectorCompanies.length === 0) return 0;

    const totalChange = sectorCompanies.reduce((sum, c) => {
      const change = (c.currentPrice - c.previousPrice) / c.previousPrice;
      return sum + change;
    }, 0);

    return totalChange / sectorCompanies.length;
  };

  return (
    <div className="col-span-full mb-4">
      <div className="flex flex-wrap gap-2">
        {sectors.map((sector) => {
          const trend = sectorTrends[sector];
          const performance = getSectorPerformance(sector);
          const trendLabel = getSectorTrendLabel(trend);
          const isSelected = selectedSector === sector;

          return (
            <button
              key={sector}
              onClick={() => onSectorClick(isSelected ? null : sector)}
              className={`
                flex-1 min-w-[140px] px-4 py-3 rounded border font-mono text-sm
                transition-all duration-200 hover:border-terminal-accent hover:bg-terminal-accent/10
                ${
                  isSelected
                    ? "border-terminal-accent bg-terminal-accent/20 ring-2 ring-terminal-accent/50"
                    : "border-terminal-border bg-terminal-bg/30"
                }
              `}
            >
              <div className="flex flex-col items-start">
                <div className="text-terminal-text font-bold mb-1">
                  {sector}
                </div>
                <div
                  className={`text-xs ${trendLabel.color} flex items-center gap-1`}
                >
                  <span>{trend >= 0 ? "↗" : "↘"}</span>
                  <span>{trendLabel.label}</span>
                </div>
                <div
                  className={`text-sm font-bold mt-1 ${
                    performance >= 0
                      ? "text-terminal-success"
                      : "text-terminal-danger"
                  }`}
                >
                  {formatPercent(performance)}
                </div>
              </div>
            </button>
          );
        })}
      </div>
    </div>
  );
}
