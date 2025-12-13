import React, { useState, useEffect } from 'react';
import { useGameStore } from '../../store/gameStore';
import { GameEvent, Sector } from '../../types/game.types';
import { getDateForTurn } from '../../utils/date';
import { formatPercent } from '../../utils/formatting';

export function DoomburgNewsPage() {
  const newsEvents = useGameStore(state => state.newsEvents);
  const companies = useGameStore(state => state.companies);
  const markNewsAsRead = useGameStore(state => state.markNewsAsRead);
  const [selectedNewsId, setSelectedNewsId] = useState<string | null>(null);

  const selectedNews = newsEvents.find(news => news.id === selectedNewsId);

  // Auto-select first unread news on mount, or first overall if all read
  useEffect(() => {
    const firstUnread = newsEvents.find(n => !n.read);
    if (firstUnread) {
      setSelectedNewsId(firstUnread.id);
      markNewsAsRead(firstUnread.id);
    } else if (newsEvents.length > 0) {
      setSelectedNewsId(newsEvents[newsEvents.length - 1].id);
    }
  }, []); // Only on mount

  const handleSelectNews = (newsId: string) => {
    setSelectedNewsId(newsId);
    markNewsAsRead(newsId);
  };

  const getCompanyName = (companyId: string | undefined): string | null => {
    if (!companyId) return null;
    const company = companies.find(c => c.id === companyId);
    return company?.name || null;
  };

  const sortedNews = [...newsEvents].sort((a, b) => b.turn - a.turn);

  return (
    <div className="flex h-[calc(100vh-120px)] bg-terminal-bg border border-terminal-border rounded-lg overflow-hidden">
      {/* Left Panel: News List */}
      <div className="w-1/3 border-r border-terminal-border flex flex-col">
        <div className="p-4 border-b border-terminal-border">
          <h2 className="text-xl font-bold text-terminal-text">
            Doomburg ({newsEvents.length})
          </h2>
        </div>
        <div className="overflow-y-auto">
          {newsEvents.length === 0 ? (
            <p className="p-4 text-terminal-muted">No news yet. Play turns to see market events!</p>
          ) : (
            <ul>
              {sortedNews.map(news => (
                <li
                  key={news.id}
                  onClick={() => handleSelectNews(news.id)}
                  className={`p-4 border-b border-terminal-border cursor-pointer transition-colors ${
                    selectedNewsId === news.id
                      ? 'bg-terminal-accent text-terminal-bg'
                      : 'hover:bg-terminal-panel'
                  }`}
                >
                  <div className="flex justify-between items-start mb-1">
                    <p className={`font-bold text-sm ${
                      !news.read ? 'text-terminal-text' : 'text-terminal-muted'
                    }`}>
                      {news.headline}
                    </p>
                  </div>
                  <p className={`text-xs ${!news.read ? 'text-terminal-text' : 'text-terminal-muted'}`}>
                    {getDateForTurn(news.turn)}
                  </p>
                </li>
              ))}
            </ul>
          )}
        </div>
      </div>

      {/* Right Panel: News Preview */}
      <div className="w-2/3 flex flex-col">
        {selectedNews ? (
          <>
            <div className="p-4 border-b border-terminal-border">
              <h2 className="text-lg font-bold text-terminal-accent mb-2">{selectedNews.headline}</h2>
              <p className="text-sm text-terminal-muted mb-3">
                {getDateForTurn(selectedNews.turn)} | Turn {selectedNews.turn}
              </p>

              {/* Type and Entity Tags */}
              <div className="flex items-center gap-2 flex-wrap">
                <span className={`font-mono px-2 py-1 rounded text-xs font-bold ${
                  selectedNews.type === 'macro' ? 'bg-red-500 text-white' :
                  selectedNews.type === 'sector' ? 'bg-blue-500 text-white' :
                  selectedNews.type === 'chain' ? 'bg-purple-500 text-white' :
                  'bg-gray-500 text-white'
                }`}>
                  {selectedNews.type.toUpperCase()}
                </span>

                {selectedNews.affectedSector && (
                  <span className="text-blue-300 text-sm font-mono">
                    {selectedNews.affectedSector.replace('_', ' ')}
                  </span>
                )}

                {getCompanyName(selectedNews.affectedCompanyId) && (
                  <span className="text-purple-300 text-sm font-mono">
                    {getCompanyName(selectedNews.affectedCompanyId)}
                  </span>
                )}

                {!selectedNews.affectedSector && !selectedNews.affectedCompanyId && selectedNews.type === 'macro' && (
                  <span className="text-yellow-300 text-sm font-mono">
                    MARKET-WIDE
                  </span>
                )}
              </div>
            </div>

            {/* Impact Summary */}
            <div className="p-4 border-b border-terminal-border bg-terminal-panel">
              <div className="flex items-center justify-between">
                <span className="text-terminal-muted">Market Impact:</span>
                <div className={`text-2xl font-bold font-mono ${
                  selectedNews.impact >= 0 ? 'text-neon-green' : 'text-red-400'
                }`}>
                  {formatPercent(selectedNews.impact * 100)}
                </div>
              </div>
            </div>

            {/* Description */}
            <div className="p-6 overflow-y-auto flex-1 whitespace-pre-wrap text-terminal-text">
              {selectedNews.description}
            </div>

            {/* Sector Impacts (if macro event) */}
            {selectedNews.type === 'macro' && selectedNews.sectorImpacts && (
              <div className="p-4 border-t border-terminal-border bg-terminal-panel">
                <h3 className="text-sm font-bold text-terminal-text mb-3">Sector-Specific Impacts:</h3>
                <div className="space-y-2">
                  {Object.entries(selectedNews.sectorImpacts).map(([sector, impact]) => (
                    <div key={sector} className="flex items-center justify-between text-sm">
                      <span className="text-terminal-muted font-mono">{(sector as Sector).replace('_', ' ')}</span>
                      <span className={`font-bold font-mono ${
                        impact >= 0 ? 'text-neon-green' : 'text-red-400'
                      }`}>
                        {formatPercent(impact * 100)}
                      </span>
                    </div>
                  ))}
                </div>
              </div>
            )}
          </>
        ) : (
          <div className="flex items-center justify-center h-full">
            <div className="text-center text-terminal-muted">
              <h2 className="text-xl font-bold">Select a news item to read</h2>
              <p>Details will be displayed here.</p>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
