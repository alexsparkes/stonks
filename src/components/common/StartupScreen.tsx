import { useState } from "react";
import { Button } from "./Button";

interface StartupScreenProps {
  onStartGame: (name: string) => void;
}

export function StartupScreen({ onStartGame }: StartupScreenProps) {
  const [name, setName] = useState("");

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (name.trim()) {
      onStartGame(name.trim());
    }
  };

  return (
    <div className="min-h-screen bg-terminal-bg text-white font-mono flex items-center justify-center p-8">
      <div className="max-w-4xl w-full">
        {/* Title */}
        <div className="text-center mb-12">
          <h1 className="text-6xl font-bold text-terminal-accent mb-4">
            $TONKS
          </h1>
          <p className="text-xl text-terminal-muted">
            Stock Market Trading Simulator
          </p>
        </div>

        {/* Main Content Card */}
        <div className="bg-gray-800 border border-terminal-border rounded-lg p-8 mb-8">
          <h2 className="text-2xl font-bold text-terminal-text mb-6">
            Welcome to Stonks Inc.
          </h2>

          <div className="space-y-4 text-terminal-muted">
            <p>
              You've just been hired as a{" "}
              <span className="text-terminal-accent font-bold">
                Junior Trader
              </span>{" "}
              at Stonks Inc., one of Wall Street's most prestigious (and
              ruthless) trading firms.
            </p>

            <p>
              Your mission:{" "}
              <span className="text-terminal-text font-bold">
                Achieve a 15% annual portfolio return
              </span>{" "}
              to keep your job. Fall short, and you'll face a performance
              review... or worse.
            </p>

            <div className="bg-terminal-bg border border-terminal-border rounded p-4 my-6">
              <h3 className="text-terminal-accent font-bold mb-3">
                Game Features:
              </h3>
              <ul className="space-y-2 list-disc list-inside">
                <li>Trade stocks across 5 major sectors</li>
                <li>Compete against 3 AI traders with unique strategies</li>
                <li>Navigate market events and breaking news</li>
                <li>Manage your portfolio through bull and bear markets</li>
                <li>Receive performance reviews via email</li>
              </ul>
            </div>

            <p>
              You'll start with{" "}
              <span className="text-terminal-accent font-bold">$10,000</span> in
              trading capital. Each turn represents one month of trading.
            </p>

            <p className="text-sm text-terminal-muted italic">
              Remember: Past performance is no guarantee of future results.
              Trade wisely.
            </p>
          </div>

          {/* Name Input */}
          <form onSubmit={handleSubmit} className="mt-8">
            <label className="block text-terminal-text font-bold mb-2">
              Enter Your Name:
            </label>
            <input
              type="text"
              value={name}
              onChange={(e) => setName(e.target.value)}
              placeholder="Your name"
              className="w-full px-4 py-3 bg-terminal-bg border border-terminal-border rounded-lg text-white focus:outline-none focus:ring-2 focus:ring-terminal-accent"
              maxLength={30}
              autoFocus
            />
          </form>
        </div>

        {/* Start Button */}
        <div className="text-center">
          <Button
            variant="primary"
            onClick={handleSubmit}
            disabled={!name.trim()}
            className="text-xl px-12 py-4"
          >
            Start Trading →
          </Button>
        </div>

        {/* Footer */}
        <div className="text-center mt-8 text-sm text-terminal-muted">
          <p>Good luck, Junior Trader. You'll need it.</p>
        </div>
      </div>
    </div>
  );
}
