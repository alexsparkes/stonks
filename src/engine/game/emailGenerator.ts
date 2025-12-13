import { GameState, GameEvent, Email, Company, DividendPayment } from '../../types/game.types';
import { formatCurrency } from '../../utils/formatting';
import { getTraderLevelConfig, getNextLevelConfig } from '../../data/traderLevels';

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

function generatePerformanceReviewEmail(gameState: GameState): { email: Email | null, shouldTerminate: boolean, terminationData?: any, promoted?: boolean, newLevel?: number } {
  const { humanPlayer, currentTurn } = gameState;
  const history = humanPlayer.portfolioValueHistory;

  // We need at least 12 months of history to do a review
  if (!history || history.length < 12) {
    return { email: null, shouldTerminate: false };
  }

  // The review happens at the end of turn 12, 24, etc.
  // `currentTurn` is the turn that just ended.
  const startOfYearTurn = currentTurn - 11; // For turn 12 -> 1. For turn 24 -> 13.
  const startOfYearHistory = history.find(h => h.turn === startOfYearTurn);
  const endOfYearHistory = history.find(h => h.turn === currentTurn);

  if (!startOfYearHistory || !endOfYearHistory) {
    // Not enough data in history for a full year review
    return { email: null, shouldTerminate: false };
  }

  const startValue = startOfYearHistory.value;
  const endValue = endOfYearHistory.value;

  if (startValue === 0) return { email: null, shouldTerminate: false };

  const annualReturn = (endValue - startValue) / startValue;
  const year = Math.floor(currentTurn / 12);
  
  // Get current level config (default to level 1 if not set)
  const currentLevel = humanPlayer.traderLevel || 1;
  const levelConfig = getTraderLevelConfig(currentLevel);
  const nextLevelConfig = getNextLevelConfig(currentLevel);
  
  const requiredReturn = levelConfig.requiredReturn;
  const promotionReturn = levelConfig.promotionReturn;

  let subject = '';
  let body = '';
  let shouldTerminate = false;
  let promoted = false;
  let newLevel = currentLevel;

  // Check for promotion first
  if (promotionReturn && annualReturn >= promotionReturn && nextLevelConfig) {
    promoted = true;
    newLevel = nextLevelConfig.level;
    subject = `PROMOTION: You've been promoted to ${nextLevelConfig.title}!`;
    body = `Dear ${gameState.playerName},\n\nExceptional work! Your annual portfolio return of ${(annualReturn * 100).toFixed(2)}% has far exceeded expectations.\n\nEffective immediately, you are being promoted to ${nextLevelConfig.title}!\n\nYour new annual performance target is ${(nextLevelConfig.requiredReturn * 100).toFixed(0)}%.\n\nCongratulations,\nThe Management`;
  } else if (annualReturn >= requiredReturn) {
    // Met target but didn't get promoted
    subject = 'Annual Performance Review: Excellent Work!';
    if (promotionReturn && nextLevelConfig) {
      body = `Dear ${gameState.playerName},\n\nCongratulations! Your annual portfolio return was ${(annualReturn * 100).toFixed(2)}%, exceeding your ${levelConfig.title} target of ${(requiredReturn * 100).toFixed(0)}%.\n\nTo be promoted to ${nextLevelConfig.title}, you'll need to achieve ${(promotionReturn * 100).toFixed(0)}% annual returns. Keep pushing!\n\nBest,\nThe Management`;
    } else {
      // At max level
      body = `Dear ${gameState.playerName},\n\nCongratulations! Your annual portfolio return was ${(annualReturn * 100).toFixed(2)}%, exceeding your ${levelConfig.title} target of ${(requiredReturn * 100).toFixed(0)}%.\n\nAs our top trader, you continue to exemplify excellence. Well done.\n\nBest,\nThe Management`;
    }
  } else {
    // Failed to meet target
    if (year === 1) {
      // First year failure - warning
      subject = 'Annual Performance Review: Warning';
      body = `Dear ${gameState.playerName},\n\nYour annual portfolio return was ${(annualReturn * 100).toFixed(2)}%, which is below the required ${(requiredReturn * 100).toFixed(0)}% target for your position as ${levelConfig.title}.\n\nThis is your first year, so we're giving you another chance. However, consistent underperformance will result in immediate termination.\n\nImprove your performance or lose your job.\n\nRegards,\nThe Management`;
    } else {
      // Second or subsequent year failure - termination
      subject = 'Annual Performance Review: Termination Notice';
      body = `Dear ${gameState.playerName},\n\nYour annual portfolio return was ${(annualReturn * 100).toFixed(2)}%, which is below the required ${(requiredReturn * 100).toFixed(0)}% target for a ${levelConfig.title}.\n\nAfter giving you multiple opportunities to meet our performance standards, we have no choice but to terminate your employment with Stonks Inc., effective immediately.\n\nYour position has been eliminated.\n\nRegards,\nThe Management`;
      shouldTerminate = true;
    }
  }

  return {
    email: {
      id: uuidv4(),
      turn: currentTurn + 1,
      sender: 'The Management',
      subject,
      body,
      read: false,
    },
    shouldTerminate,
    promoted,
    newLevel: promoted ? newLevel : undefined,
    terminationData: shouldTerminate ? {
      year,
      annualReturn,
      portfolioValue: endValue,
      startValue,
    } : undefined
  };
}


function generateDividendEmail(
  dividendPayments: DividendPayment[], 
  playerName: string,
  turn: number
): Email | null {
  // No email if no dividends received
  if (dividendPayments.length === 0) {
    return null;
  }

  // Calculate total dividend
  const totalDividend = dividendPayments.reduce(
    (sum, payment) => sum + payment.totalDividend, 
    0
  );

  // Build email body with breakdown
  let body = `Dear ${playerName},\n\n`;
  body += `Congratulations! You've received quarterly dividend payments totaling ${formatCurrency(totalDividend)}.\n\n`;
  body += `Dividend Breakdown:\n`;
  body += `${'='.repeat(60)}\n`;

  dividendPayments.forEach(payment => {
    body += `\n${payment.companyName} ($${payment.companyTicker})\n`;
    body += `  Shares Held: ${payment.shares.toLocaleString()}\n`;
    body += `  Dividend per Share: ${formatCurrency(payment.dividendPerShare)}\n`;
    body += `  Total Payment: ${formatCurrency(payment.totalDividend)}\n`;
  });

  body += `\n${'='.repeat(60)}\n`;
  body += `\nTotal Dividends Received: ${formatCurrency(totalDividend)}\n\n`;
  body += `These funds have been credited to your account and are available for trading immediately.\n\n`;
  body += `Keep holding quality dividend stocks to build passive income!\n\n`;
  body += `Best regards,\nStonks Inc. Account Services`;

  return {
    id: uuidv4(),
    turn: turn,
    sender: 'Stonks Inc. Account Services',
    subject: `Quarterly Dividend Payment - ${formatCurrency(totalDividend)}`,
    body,
    read: false
  };
}


export function generateEmailsForTurn(gameState: GameState, newEvents: GameEvent[], isYearEnd: boolean, dividendPayments: DividendPayment[] = []): { emails: Email[], shouldTerminate: boolean, terminationData?: any } {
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

  // 2.5. Generate dividend email if applicable
  if (dividendPayments.length > 0) {
    const dividendEmail = generateDividendEmail(
      dividendPayments, 
      gameState.playerName, 
      emailTurn
    );
    if (dividendEmail) {
      newEmails.push(dividendEmail);
    }
  }

  // 3. Generate performance review email at year end
  if (isYearEnd) {
    const reviewResult = generatePerformanceReviewEmail(gameState);
    if (reviewResult.email) {
      newEmails.push(reviewResult.email);
    }
    if (reviewResult.shouldTerminate) {
      return { 
        emails: newEmails, 
        shouldTerminate: true, 
        terminationData: reviewResult.terminationData,
        promoted: false
      };
    }
    // Return promotion info if it occurred
    if (reviewResult.promoted) {
      return {
        emails: newEmails,
        shouldTerminate: false,
        promoted: true,
        newLevel: reviewResult.newLevel
      };
    }
  }

  return { emails: newEmails, shouldTerminate: false, promoted: false };
}
