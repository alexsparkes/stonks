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
import { SettingsModal } from "./components/common/SettingsModal";

function AppShell() {
  const navigate = useNavigate();
  const [isCalendarOpen, setCalendarOpen] = useState(false);
  const [isSettingsOpen, setSettingsOpen] = useState(false);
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
              <button
                onClick={() => setSettingsOpen(true)}
                className="p-2 text-gray-400 hover:text-terminal-accent transition-colors"
                title="Settings"
              >
                <svg
                  xmlns="http://www.w3.org/2000/svg"
                  fill="none"
                  viewBox="0 0 24 24"
                  strokeWidth={1.5}
                  stroke="currentColor"
                  className="w-6 h-6"
                >
                  <path
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    d="M9.594 3.94c.09-.542.56-.94 1.11-.94h2.593c.55 0 1.02.398 1.11.94l.213 1.281c.063.374.313.686.645.87.074.04.147.083.22.127.324.196.72.257 1.075.124l1.217-.456a1.125 1.125 0 011.37.49l1.296 2.247a1.125 1.125 0 01-.26 1.431l-1.003.827c-.293.24-.438.613-.431.992a6.759 6.759 0 010 .255c-.007.378.138.75.43.99l1.005.828c.424.35.534.954.26 1.43l-1.298 2.247a1.125 1.125 0 01-1.369.491l-1.217-.456c-.355-.133-.75-.072-1.076.124a6.57 6.57 0 01-.22.128c-.331.183-.581.495-.644.869l-.213 1.28c-.09.543-.56.941-1.11.941h-2.594c-.55 0-1.02-.398-1.11-.94l-.213-1.281c-.062-.374-.312-.686-.644-.87a6.52 6.52 0 01-.22-.127c-.325-.196-.72-.257-1.076-.124l-1.217.456a1.125 1.125 0 01-1.369-.49l-1.297-2.247a1.125 1.125 0 01.26-1.431l1.004-.827c.292-.24.437-.613.43-.992a6.932 6.932 0 010-.255c.007-.378-.138-.75-.43-.99l-1.004-.828a1.125 1.125 0 01-.26-1.43l1.297-2.247a1.125 1.125 0 011.37-.491l1.216.456c.356.133.751.072 1.076-.124.072-.044.146-.087.22-.128.332-.183.582-.495.644-.869l.214-1.281z"
                  />
                  <path
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    d="M15 12a3 3 0 11-6 0 3 3 0 016 0z"
                  />
                </svg>
              </button>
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
      <SettingsModal
        isOpen={isSettingsOpen}
        onClose={() => setSettingsOpen(false)}
      />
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
