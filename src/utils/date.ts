import { useGameStore } from '../store/gameStore';

/**
 * Calculates the date for a given turn based on the game's start date.
 * Each turn is assumed to be one month.
 * @param turn - The turn number.
 * @returns A formatted date string (e.g., "January 2025").
 */
export function getDateForTurn(turn: number): string {
  const startDate = new Date(useGameStore.getState().gameStartDate);
  const date = new Date(startDate.getFullYear(), startDate.getMonth() + turn - 1, 1);
  const options: Intl.DateTimeFormatOptions = { year: 'numeric', month: 'long' };
  return new Intl.DateTimeFormat('en-US', options).format(date);
}
