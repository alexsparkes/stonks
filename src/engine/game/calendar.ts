import { Company, CalendarEvent } from '../../types/game.types';

export function generateCalendarEvents(companies: Company[], currentYear: number): CalendarEvent[] {
  const events: CalendarEvent[] = [];
  const yearStartTurn = (currentYear - 1) * 12 + 1;

  // Earnings Reports
  companies.forEach(company => {
    if (!company.isBankrupt) {
      const turn = yearStartTurn + Math.floor(Math.random() * 12);
      events.push({
        turn,
        type: 'Earnings Report',
        companyId: company.id,
      });
    }
  });

  // IPOs (let's say 2 per year for now)
  for (let i = 0; i < 2; i++) {
    const turn = yearStartTurn + Math.floor(Math.random() * 12);
    // In a real scenario, we would have a list of upcoming IPOs.
    // For now, we'll just create a placeholder event.
    events.push({
      turn,
      type: 'IPO',
      companyId: `new-company-${currentYear}-${i}`,
    });
  }

  return events.sort((a, b) => a.turn - b.turn);
}
