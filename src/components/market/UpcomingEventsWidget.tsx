import { useGameStore } from "../../store/gameStore";
import { Card } from "../common/Card";
import { CompanyLogo } from "../common/CompanyLogo";
import { Company } from "../../types/game.types";
import { getDateForTurn } from "../../utils/date";

interface UpcomingEventsWidgetProps {
  onStockClick: (company: Company) => void;
}

export function UpcomingEventsWidget({
  onStockClick,
}: UpcomingEventsWidgetProps) {
  const calendarEvents = useGameStore((state) => state.calendarEvents);
  const companies = useGameStore((state) => state.companies);
  const currentTurn = useGameStore((state) => state.currentTurn);
  const watchlist = useGameStore((state) => state.humanPlayer.watchlist);

  // Get next 5 upcoming events
  const nextEvents = calendarEvents
    .filter((event) => event.turn >= currentTurn)
    .sort((a, b) => a.turn - b.turn)
    .slice(0, 5);

  if (nextEvents.length === 0) {
    return (
      <Card title="Upcoming Events">
        <div className="text-terminal-muted font-mono text-sm text-center py-8">
          No upcoming events scheduled
        </div>
      </Card>
    );
  }

  return (
    <Card title="Upcoming Events">
      <div className="space-y-2">
        {nextEvents.map((event, index) => {
          const company = companies.find((c) => c.id === event.companyId);
          if (!company) return null;

          const isWatchlisted = watchlist.includes(company.id);
          const turnsUntil = event.turn - currentTurn;
          const eventDate = getDateForTurn(event.turn);

          return (
            <button
              key={`${event.companyId}-${event.turn}-${index}`}
              onClick={() => onStockClick(company)}
              className={`w-full flex items-center gap-3 p-3 rounded border transition-all duration-200 ${
                isWatchlisted
                  ? "border-terminal-accent bg-terminal-accent/10 hover:bg-terminal-accent/20"
                  : "border-terminal-border bg-terminal-bg/30 hover:border-terminal-accent hover:bg-terminal-accent/5"
              }`}
            >
              <CompanyLogo ticker={company.ticker} size="sm" />
              <div className="flex-1 text-left">
                <div className="flex items-center gap-2">
                  <span className="font-mono font-bold text-terminal-text">
                    {company.ticker}
                  </span>
                  {isWatchlisted && (
                    <svg
                      className="w-4 h-4 text-terminal-accent"
                      fill="currentColor"
                      viewBox="0 0 20 20"
                    >
                      <path d="M9.049 2.927c.3-.921 1.603-.921 1.902 0l1.07 3.292a1 1 0 00.95.69h3.462c.969 0 1.371 1.24.588 1.81l-2.8 2.034a1 1 0 00-.364 1.118l1.07 3.292c.3.921-.755 1.688-1.54 1.118l-2.8-2.034a1 1 0 00-1.175 0l-2.8 2.034c-.784.57-1.838-.197-1.539-1.118l1.07-3.292a1 1 0 00-.364-1.118L2.98 8.72c-.783-.57-.38-1.81.588-1.81h3.461a1 1 0 00.951-.69l1.07-3.292z" />
                    </svg>
                  )}
                </div>
                <div className="font-mono text-xs text-terminal-muted mt-0.5">
                  {event.type}
                </div>
              </div>
              <div className="text-right">
                <div className="font-mono text-sm text-terminal-text">
                  {eventDate}
                </div>
                <div className="font-mono text-xs text-terminal-muted">
                  {turnsUntil === 0
                    ? "This month"
                    : `In ${turnsUntil} ${
                        turnsUntil === 1 ? "month" : "months"
                      }`}
                </div>
              </div>
            </button>
          );
        })}
      </div>
    </Card>
  );
}
