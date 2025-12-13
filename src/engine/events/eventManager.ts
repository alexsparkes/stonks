import { GameState, GameEvent, EventChain } from '../types/game.types';
import { eventChains } from '../../data/eventChains';
import { macroEvents } from '../../data/macroEvents';
// Super simple polyfill for uuidv4
const uuidv4 = () => {
    return 'xxxxxxxx-xxxx-4xxx-yxxx-xxxxxxxxxxxx'.replace(/[xy]/g, function(c) {
      const r = Math.random() * 16 | 0, v = c == 'x' ? r : (r & 0x3 | 0x8);
      return v.toString(16);
    });
}

export class EventManager {
  private activeChains: EventChain[] = [];

  constructor(initialState: GameState) {
    this.activeChains = initialState.activeEventChains || [];
  }

  processTurn(gameState: GameState): { newEvents: GameEvent[], updatedChains: EventChain[] } {
    const newEvents: GameEvent[] = [];

    // Process active event chains
    this.activeChains.forEach(chain => {
      // Logic to advance the chain, for now we do nothing
    });

    // Check for new event chain triggers
    eventChains.forEach(chainTemplate => {
      if (this.activeChains.find(c => c.id === chainTemplate.id)) return; // Chain already active

      if (chainTemplate.nextTrigger(gameState)) {
        // Select a company for this chain (prefer TECH companies for now)
        const techCompanies = gameState.companies.filter(
          c => c.sector === 'TECH' && !c.isBankrupt
        );
        const targetCompany = techCompanies.length > 0
          ? techCompanies[Math.floor(Math.random() * techCompanies.length)]
          : gameState.companies.filter(c => !c.isBankrupt)[0];

        if (!targetCompany) return; // No valid companies

        const newChain: EventChain = { ...chainTemplate, currentStep: 0, affectedCompanyId: targetCompany.id };
        this.activeChains.push(newChain);
        
        const firstStep = newChain.steps[0];
        const event: GameEvent = {
            ...firstStep,
            headline: firstStep.headline.replace('{company}', targetCompany.name),
            description: firstStep.description.replace(/\{company\}/g, targetCompany.name),
            id: uuidv4(),
            turn: gameState.currentTurn,
            type: 'chain',
            read: false,
            chainId: newChain.id,
            chainStep: 0,
            affectedCompanyId: targetCompany.id,
        };
        newEvents.push(event);
      }
    });
    
    // 10% chance of a macro event each turn
    if (Math.random() < 0.1) {
        const template = macroEvents[Math.floor(Math.random() * macroEvents.length)];
        const event: GameEvent = {
            ...template,
            id: uuidv4(),
            turn: gameState.currentTurn,
            read: false,
        };
        newEvents.push(event);
    }

    return { newEvents, updatedChains: this.activeChains };
  }
}
