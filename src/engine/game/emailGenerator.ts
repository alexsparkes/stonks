import { GameState, GameEvent, Email, Company } from '../../types/game.types';

// A simple ID generator for now
const uuidv4 = () => String(Date.now() + Math.random());

const createCompanyEventEmail = (event: GameEvent, company: Company | undefined, turn: number): Email => ({
    id: uuidv4(),
    turn,
    sender: 'Stonks Personal Alerter',
    subject: `ALERT for ${company?.ticker || '...'}`,
    body: `A new event is affecting a company on your watchlist.\n\nHeadline: ${event.headline}\n\n${event.description}`,
    read: false,
});

const createMacroEventEmail = (event: GameEvent, turn: number): Email => ({
    id: uuidv4(),
    turn,
    sender: 'Doomburg Financial',
    subject: `Major Market Event: ${event.headline}`,
    body: `A significant market-wide event has occurred.\n\n${event.description}`,
    read: false,
});

function generatePerformanceReviewEmail(gameState: GameState): Email | null {
  const { humanPlayer, currentTurn } = gameState;
  const history = humanPlayer.portfolioValueHistory;

  // We need at least 12 months of history to do a review
  if (!history || history.length < 12) {
    return null;
  }

  // The review happens at the end of turn 12, 24, etc.
  // `currentTurn` is the turn that just ended.
  const startOfYearTurn = currentTurn - 11; // For turn 12 -> 1. For turn 24 -> 13.
  const startOfYearHistory = history.find(h => h.turn === startOfYearTurn);
  const endOfYearHistory = history.find(h => h.turn === currentTurn);

  if (!startOfYearHistory || !endOfYearHistory) {
    // Not enough data in history for a full year review
    return null;
  }

  const startValue = startOfYearHistory.value;
  const endValue = endOfYearHistory.value;

  if (startValue === 0) return null;

  const annualReturn = (endValue - startValue) / startValue;
  const target = 0.25; // 25%

  let subject = '';
  let body = '';

  if (annualReturn >= target) {
    subject = 'Annual Performance Review: Excellent Work!';
    body = `Congratulations,\n\nYour annual portfolio return was ${(annualReturn * 100).toFixed(2)}%, exceeding the junior trader target of 25%.\n\nWe're impressed with your performance. Keep up the great work.\n\nBest,\nThe Management`;
  } else {
    subject = 'Annual Performance Review: Action Required';
    body = `Attention,\n\nYour annual portfolio return was ${(annualReturn * 100).toFixed(2)}%, which is below the required 25% target for your position.\n\nWhile we understand market volatility, consistent underperformance is not acceptable. We expect to see significant improvement in the coming year.\n\nYour position will be under review.\n\nRegards,\nThe Management`;
  }

  return {
    id: uuidv4(),
    turn: currentTurn + 1,
    sender: 'The Management',
    subject,
    body,
    read: false,
  };
}


export function generateEmailsForTurn(gameState: GameState, newEvents: GameEvent[], isYearEnd: boolean): Email[] {
  const newEmails: Email[] = [];
  const { humanPlayer, currentTurn, companies } = gameState;

  // The turn for which these emails are being generated is the *next* turn
  const emailTurn = currentTurn + 1;

  for (const event of newEvents) {
    // 1. Create emails for events affecting stocks on the player's watchlist
    if (event.type === 'company' && event.affectedCompanyId && humanPlayer.watchlist.includes(event.affectedCompanyId)) {
      const company = companies.find(c => c.id === event.affectedCompanyId);
      newEmails.push(createCompanyEventEmail(event, company, emailTurn));
    }

    // 2. Create emails for high-impact macro events so the player doesn't miss them
    if (event.type === 'macro' && Math.abs(event.impact) > 40) { // Impact threshold
      newEmails.push(createMacroEventEmail(event, emailTurn));
    }
  }

  // 3. Generate performance review email at year end
  if (isYearEnd) {
    const reviewEmail = generatePerformanceReviewEmail(gameState);
    if (reviewEmail) {
      newEmails.push(reviewEmail);
    }
  }

  return newEmails;
}
