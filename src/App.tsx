import { useEffect } from 'react'
import { BrowserRouter as Router, Routes, Route, NavLink } from 'react-router-dom'
import { useGameStore } from './store/gameStore'
import { Dashboard } from './components/dashboard/Dashboard'
import { MarketView } from './components/market/MarketView'
import { AIProfilesView } from './components/ai/AIProfilesView'
import { Button } from './components/common/Button'

function App() {
  const initializeGame = useGameStore(state => state.initializeGame)
  const companies = useGameStore(state => state.companies)
  const currentTurn = useGameStore(state => state.currentTurn)
  const gameYear = useGameStore(state => state.gameYear)
  const isProcessingTurn = useGameStore(state => state.isProcessingTurn)
  const advanceTurn = useGameStore(state => state.advanceTurn)
  const resetGame = useGameStore(state => state.resetGame)

  // Initialize game on first load if no companies exist
  useEffect(() => {
    if (companies.length === 0) {
      initializeGame()
    }
  }, [companies.length, initializeGame])

  const monthName = ((currentTurn - 1) % 12) + 1

  return (
    <Router>
      <div className="min-h-screen bg-gray-900 text-white">
        {/* Navigation */}
        <nav className="bg-gray-800 border-b border-gray-700">
          <div className="max-w-7xl mx-auto px-8">
            <div className="flex items-center justify-between py-4">
              {/* Left: Navigation Links */}
              <div className="flex gap-6">
                <NavLink
                  to="/"
                  className={({ isActive }) =>
                    `px-4 py-2 rounded-lg font-semibold transition-colors ${
                      isActive ? 'bg-blue-600 text-white' : 'text-gray-300 hover:bg-gray-700'
                    }`
                  }
                >
                  Dashboard
                </NavLink>
                <NavLink
                  to="/market"
                  className={({ isActive }) =>
                    `px-4 py-2 rounded-lg font-semibold transition-colors ${
                      isActive ? 'bg-blue-600 text-white' : 'text-gray-300 hover:bg-gray-700'
                    }`
                  }
                >
                  Market
                </NavLink>
                <NavLink
                  to="/ai"
                  className={({ isActive }) =>
                    `px-4 py-2 rounded-lg font-semibold transition-colors ${
                      isActive ? 'bg-blue-600 text-white' : 'text-gray-300 hover:bg-gray-700'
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
                  <div className="text-lg font-bold text-white">Year {gameYear}, Month {monthName}</div>
                  <div className="text-xs text-gray-400">Turn {currentTurn}</div>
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
        <Routes>
          <Route path="/" element={<Dashboard />} />
          <Route path="/market" element={
            <div className="p-8">
              <div className="max-w-7xl mx-auto">
                <MarketView />
              </div>
            </div>
          } />
          <Route path="/ai" element={
            <div className="p-8">
              <div className="max-w-7xl mx-auto">
                <AIProfilesView />
              </div>
            </div>
          } />
        </Routes>
      </div>
    </Router>
  )
}

export default App
