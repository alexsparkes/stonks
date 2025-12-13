import { EventChain, GameState } from '../types/game.types';

export const eventChains: EventChain[] = [
  {
    id: 'product-launch',
    name: 'Product Launch Cycle',
    currentStep: 0,
    nextTrigger: (gameState: GameState) => {
      // Trigger randomly for a tech company that is not bankrupt
      const techCompanies = gameState.companies.filter(
        c => c.sector === 'TECH' && !c.isBankrupt
      );
      if (techCompanies.length === 0) return false;
      const company = techCompanies[Math.floor(Math.random() * techCompanies.length)];
      // 5% chance per turn to trigger
      return Math.random() < 0.05;
    },
    steps: [
      {
        headline: 'Rumors of a new product from {company}',
        description: 'Whispers in the tech community suggest that {company} is on the verge of announcing a groundbreaking new product. Investors are watching closely.',
        impact: 0.03, // Small positive impact on rumor
      },
      {
        headline: '{company} announces new product!',
        description: 'Today, {company} officially announced their new product. The market is buzzing with excitement, and pre-orders are expected to be high.',
        impact: 0.08, // Moderate impact on announcement
      },
      {
        headline: 'Product launch from {company} is a huge success',
        description: 'The new product from {company} has been a runaway success, with sales figures exceeding all expectations. Analysts are upgrading their ratings.',
        impact: 0.15, // Strong positive impact on success
      },
      {
        headline: 'Product launch from {company} disappoints',
        description: 'Despite the hype, the new product from {company} has failed to meet sales expectations. The market is reacting negatively.',
        impact: -0.12, // Strong negative impact on failure
      },
    ],
  },
];
