import { useEffect } from 'react'
import { BrowserRouter as Router, Routes, Route, NavLink } from 'react-router-dom'
import { useGameStore } from './store/gameStore'
import { Dashboard } from './components/dashboard/Dashboard'
import { MarketView } from './components/market/MarketView'
import { DoomburgNewsPage } from './components/news/DoomburgNewsPage';
import { AIProfilesView } from './components/ai/AIProfilesView'
import { getDateForTurn } from './utils/date';
import { Button } from './components/common/Button'

function App() {
  const initializeGame = useGameStore(state => state.initializeGame)
  const companies = useGameStore(state => state.companies)
  const currentTurn = useGameStore(state => state.currentTurn)
  const isProcessingTurn = useGameStore(state => state.isProcessingTurn)
  const advanceTurn = useGameStore(state => state.advanceTurn)
  const resetGame = useGameStore(state => state.resetGame)

  // Initialize game on first load if no companies exist
  useEffect(() => {
    if (companies.length === 0) {
      initializeGame()
    }
  }, [companies.length, initializeGame])

  return (
    <Router>
      <div className="min-h-screen bg-terminal-bg text-white font-mono">
        {/* Navigation */}
        <nav className="bg-gray-800 border-b border-terminal-border">
          <div className="max-w-7xl mx-auto px-8">
            <div className="flex items-center justify-between h-16">
              {/* Left: Navigation Links */}
              <div className="flex items-center gap-2">
                <NavLink
                  to="/"
                  className={({ isActive }) =>
                    `px-3 py-2 rounded-md text-sm font-medium transition-colors ${
                      isActive
                        ? 'bg-terminal-accent text-terminal-bg'
                        : 'text-terminal-muted hover:bg-terminal-border hover:text-terminal-text'
                    }`
                  }
                >
                  Dashboard
                </NavLink>
                <NavLink
                  to="/market"
                  className={({ isActive }) =>
                    `px-3 py-2 rounded-md text-sm font-medium transition-colors ${
                      isActive
                        ? 'bg-terminal-accent text-terminal-bg'
                        : 'text-terminal-muted hover:bg-terminal-border hover:text-terminal-text'
                    }`
                  }
                >
                  Market
                </NavLink>
                <NavLink
                  to="/doomburg"
                  className={({ isActive }) =>
                    `px-3 py-2 rounded-md text-sm font-medium transition-colors ${
                      isActive
                        ? 'bg-terminal-accent text-terminal-bg'
                        : 'text-terminal-muted hover:bg-terminal-border hover:text-terminal-text'
                    }`
                  }
                >
                  Doomburg
                </NavLink>
                <NavLink
                  to="/ai"
                  className={({ isActive }) =>
                    `px-3 py-2 rounded-md text-sm font-medium transition-colors ${
                      isActive
                        ? 'bg-terminal-accent text-terminal-bg'
                        : 'text-terminal-muted hover:bg-terminal-border hover:text-terminal-text'
                    }`
                  }
                >
                  AI Opponents
                </NavLink>
              </div>

              {/* Right: Game Controls */}
              <div className="flex items-center gap-4">
                {/* Date Display */}
                <div className="text-right">
                  <div className="text-lg font-bold text-terminal-text">{getDateForTurn(currentTurn)}</div>
                  <div className="text-xs text-terminal-muted">Turn {currentTurn}</div>
                </div>

                {/* Buttons */}
                <Button
                  variant="secondary"
                  onClick={() => {
                    if (confirm('Start a new game? This will reset all progress.')) {
                      resetGame()
                    }
                  }}
                  className="text-sm"
                >
                  New Game
                </Button>
                <Button
                  variant="primary"
                  onClick={advanceTurn}
                  disabled={isProcessingTurn}
                  className="text-lg px-6"
                >
                  {isProcessingTurn ? 'Processing...' : 'End Turn →'}
                </Button>
              </div>
            </div>
          </div>
        </nav>

        {/* Main Content */}
        <div className="p-4 sm:p-6 lg:p-8">
          <Routes>
            <Route path="/" element={<Dashboard />} />
            <Route path="/market" element={<MarketView />} />
            <Route path="/ai" element={<AIProfilesView />} />
            <Route path="/doomburg" element={<DoomburgNewsPage />} />
          </Routes>
        </div>
      </div>
    </Router>
  );
}
export default App
