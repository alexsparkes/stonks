import { Modal } from "./Modal";
import { Button } from "./Button";
import { useNavigate } from "react-router-dom";
import { useGameStore } from "../../store/gameStore";

interface SettingsModalProps {
  isOpen: boolean;
  onClose: () => void;
}

export function SettingsModal({ isOpen, onClose }: SettingsModalProps) {
  const navigate = useNavigate();
  const resetGame = useGameStore((state) => state.resetGame);
  const playerName = useGameStore((state) => state.humanPlayer.name);

  const handleNewGame = () => {
    if (confirm("Start a new game? This will reset all progress.")) {
      resetGame();
      onClose();
      navigate("/emails");
    }
  };

  return (
    <Modal isOpen={isOpen} onClose={onClose} title="Settings">
      <div className="space-y-6">
        {/* Player Info */}
        <div className="bg-terminal-panel border border-terminal-border rounded-lg p-4">
          <h3 className="text-sm font-bold text-terminal-accent mb-3">
            Player Information
          </h3>
          <div className="space-y-2">
            <div className="flex justify-between items-center">
              <span className="text-gray-400">Name:</span>
              <span className="text-white font-bold">{playerName}</span>
            </div>
          </div>
        </div>

        {/* Game Settings */}
        <div className="bg-terminal-panel border border-terminal-border rounded-lg p-4">
          <h3 className="text-sm font-bold text-terminal-accent mb-3">
            Game Controls
          </h3>
          <div className="space-y-3">
            <Button variant="danger" onClick={handleNewGame} className="w-full">
              Start New Game
            </Button>
            <p className="text-xs text-gray-400 text-center">
              Warning: This will reset all progress
            </p>
          </div>
        </div>

        {/* About */}
        <div className="bg-terminal-panel border border-terminal-border rounded-lg p-4">
          <h3 className="text-sm font-bold text-terminal-accent mb-3">About</h3>
          <div className="space-y-2 text-xs text-gray-400">
            <p>
              <strong className="text-white">Stonks Trading Simulator</strong>
            </p>
            <p>
              A stock market trading game where you compete against AI traders
              to achieve the highest returns.
            </p>
            <p className="mt-3">
              <strong className="text-white">Objective:</strong> Maintain at
              least 25% annual returns or face termination.
            </p>
          </div>
        </div>

        {/* Close Button */}
        <div className="flex justify-end">
          <Button variant="secondary" onClick={onClose}>
            Close
          </Button>
        </div>
      </div>
    </Modal>
  );
}
