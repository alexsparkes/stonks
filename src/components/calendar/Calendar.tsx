import React from 'react';
import { useGameStore } from '../../store/gameStore';
import { getDateForTurn } from '../../utils/date';

interface CalendarProps {
  year: number;
}

export const Calendar: React.FC<CalendarProps> = ({ year }) => {
  const { calendarEvents, companies } = useGameStore();

  const getCompanyName = (companyId: string) => {
    const company = companies.find(c => c.id === companyId);
    return company?.name || companyId;
  };

  const yearStartTurn = (year - 1) * 12 + 1;
  const months = Array.from({ length: 12 }, (_, i) => i + 1);

  return (
    <div className="bg-terminal-bg p-4 rounded-lg border border-terminal-border">
      <h2 className="text-2xl font-bold text-terminal-accent mb-4 text-center">Calendar - Year {year}</h2>
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
        {months.map(month => {
          const turn = yearStartTurn + month - 1;
          const eventsForMonth = calendarEvents.filter(e => e.turn === turn);
          return (
            <div key={month} className="bg-terminal-panel p-3 rounded-md border border-terminal-border">
              <h3 className="font-bold text-terminal-text mb-2">{getDateForTurn(turn)}</h3>
              {eventsForMonth.length > 0 ? (
                <ul className="space-y-2">
                  {eventsForMonth.map((event, index) => (
                    <li key={index} className="text-sm">
                      <span className={`font-semibold ${event.type === 'IPO' ? 'text-neon-green' : 'text-neon-cyan'}`}>
                        {event.type}:
                      </span>
                      <span className="ml-2 text-terminal-muted">{getCompanyName(event.companyId)}</span>
                    </li>
                  ))}
                </ul>
              ) : (
                <p className="text-sm text-terminal-muted italic">No scheduled events.</p>
              )}
            </div>
          );
        })}
      </div>
    </div>
  );
};
