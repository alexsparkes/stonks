import { useEffect, useState } from "react";
import {
  BrowserRouter as Router,
  Routes,
  Route,
  NavLink,
  useNavigate,
} from "react-router-dom";
import { useGameStore } from "./store/gameStore";
import { Dashboard } from "./components/dashboard/Dashboard";
import { MarketView } from "./components/market/MarketView";
import { DoomburgNewsPage } from "./components/news/DoomburgNewsPage";
import { AIProfilesView } from "./components/ai/AIProfilesView";
import { EmailPage } from "./components/email/EmailPage";
import { getDateForTurn } from "./utils/date";
import { formatCurrency } from "./utils/formatting";
import { Button } from "./components/common/Button";
import { Modal } from "./components/common/Modal";
import { Calendar } from "./components/calendar/Calendar";
import { StartupScreen } from "./components/common/StartupScreen";
import { GameOverScreen } from "./components/common/GameOverScreen";

function AppShell() {
  const navigate = useNavigate();
  const [isCalendarOpen, setCalendarOpen] = useState(false);
  const gameStarted = useGameStore((state) => state.gameStarted);
  const gameOver = useGameStore((state) => state.gameOver);
  const gameOverReason = useGameStore((state) => state.gameOverReason);
  const initializeGame = useGameStore((state) => state.initializeGame);
  const startGame = useGameStore((state) => state.startGame);
  const setPlayerName = useGameStore((state) => state.setPlayerName);
  const companies = useGameStore((state) => state.companies);
  const currentTurn = useGameStore((state) => state.currentTurn);
  const isProcessingTurn = useGameStore((state) => state.isProcessingTurn);
  const advanceTurn = useGameStore((state) => state.advanceTurn);
  const resetGame = useGameStore((state) => state.resetGame);
  const getPortfolioValue = useGameStore((state) => state.getPortfolioValue);
  const humanPlayer = useGameStore((state) => state.humanPlayer);
  const emails = useGameStore((state) => state.emails);
  const unreadCount = emails.filter((e) => !e.read).length;
  const newsEvents = useGameStore((state) => state.newsEvents);
  const unreadNewsCount = newsEvents.filter((n) => !n.read).length;

  // Initialize game on first load if no companies exist
  useEffect(() => {
    if (companies.length === 0) {
      initializeGame();
    }
  }, [companies.length, initializeGame]);

  const handleStartGame = (name: string) => {
    setPlayerName(name);
    startGame();
    navigate("/emails");
  };

  const currentYear = Math.floor((currentTurn - 1) / 12) + 1;

  const handleNewGame = () => {
    if (confirm("Start a new game? This will reset all progress.")) {
      resetGame();
      navigate("/emails");
    }
  };

  // Show game over screen if game has ended
  if (gameOver && gameOverReason) {
    return (
      <GameOverScreen
        annualReturn={gameOverReason.annualReturn}
        portfolioValue={gameOverReason.portfolioValue}
        startValue={gameOverReason.startValue}
        year={gameOverReason.year}
        onRestart={() => {
          resetGame();
          navigate("/emails");
        }}
      />
    );
  }

  // Show startup screen if game hasn't started
  if (!gameStarted) {
    return <StartupScreen onStartGame={handleStartGame} />;
  }

  return (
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
                      ? "bg-terminal-accent text-terminal-bg"
                      : "text-terminal-muted hover:bg-terminal-border hover:text-terminal-text"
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
                      ? "bg-terminal-accent text-terminal-bg"
                      : "text-terminal-muted hover:bg-terminal-border hover:text-terminal-text"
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
                      ? "bg-terminal-accent text-terminal-bg"
                      : "text-terminal-muted hover:bg-terminal-border hover:text-terminal-text"
                  }`
                }
              >
                <div className="flex items-center gap-2">
                  Doomburg
                  {unreadNewsCount > 0 && (
                    <span className="px-2 py-0.5 bg-terminal-accent text-terminal-bg text-xs rounded font-bold">
                      {unreadNewsCount}
                    </span>
                  )}
                </div>
              </NavLink>
              <NavLink
                to="/ai"
                className={({ isActive }) =>
                  `px-3 py-2 rounded-md text-sm font-medium transition-colors ${
                    isActive
                      ? "bg-terminal-accent text-terminal-bg"
                      : "text-terminal-muted hover:bg-terminal-border hover:text-terminal-text"
                  }`
                }
              >
                Performance
              </NavLink>
              <NavLink
                to="/emails"
                className={({ isActive }) =>
                  `px-3 py-2 rounded-md text-sm font-medium transition-colors ${
                    isActive
                      ? "bg-terminal-accent text-terminal-bg"
                      : "text-terminal-muted hover:bg-terminal-border hover:text-terminal-text"
                  }`
                }
              >
                <div className="flex items-center gap-2">
                  Emails
                  {unreadCount > 0 && (
                    <span className="px-2 py-0.5 bg-terminal-accent text-terminal-bg text-xs rounded font-bold">
                      {unreadCount}
                    </span>
                  )}
                </div>
              </NavLink>
            </div>

            {/* Right: Game Controls */}
            <div className="flex items-center gap-4">
              {/* Portfolio Value */}
              <div className="text-right">
                <div className="text-lg font-bold text-terminal-accent">
                  {formatCurrency(getPortfolioValue(humanPlayer.id))}
                </div>
                <div className="text-xs text-terminal-muted">
                  Portfolio Value
                </div>
              </div>

              {/* Date Display */}
              <div
                className="text-right cursor-pointer"
                onClick={() => setCalendarOpen(true)}
              >
                <div className="text-lg font-bold text-terminal-text">
                  {getDateForTurn(currentTurn)}
                </div>
                <div className="text-xs text-terminal-muted">
                  Turn {currentTurn}
                </div>
              </div>

              {/* Buttons */}
              <Button
                variant="secondary"
                onClick={handleNewGame}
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
                {isProcessingTurn ? "Processing..." : "End Turn →"}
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
          <Route path="/emails" element={<EmailPage />} />
        </Routes>
      </div>
      <Modal
        isOpen={isCalendarOpen}
        onClose={() => setCalendarOpen(false)}
        title=" "
      >
        <Calendar year={currentYear} />
      </Modal>
    </div>
  );
}

function App() {
  return (
    <Router>
      <AppShell />
    </Router>
  );
}

export default App;
