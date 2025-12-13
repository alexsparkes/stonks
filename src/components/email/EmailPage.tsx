import React, { useState, useEffect } from 'react';
import { useGameStore } from '../../store/gameStore';
import { Email } from '../../types/game.types';
import { getDateForTurn } from '../../utils/date';

export function EmailPage() {
  const emails = useGameStore(state => state.emails);
  const markEmailAsRead = useGameStore(state => state.markEmailAsRead);
  const [selectedEmailId, setSelectedEmailId] = useState<string | null>(null);

  const selectedEmail = emails.find(email => email.id === selectedEmailId);

  // Select the first unread email by default
  useEffect(() => {
    const firstUnread = emails.find(e => !e.read);
    if (firstUnread) {
      setSelectedEmailId(firstUnread.id);
      markEmailAsRead(firstUnread.id);
    } else if (emails.length > 0) {
      setSelectedEmailId(emails[0].id);
    }
  }, []); // Run only once on mount

  const handleSelectEmail = (emailId: string) => {
    setSelectedEmailId(emailId);
    markEmailAsRead(emailId);
  };

  return (
    <div className="flex h-[calc(100vh-120px)] bg-terminal-bg border border-terminal-border rounded-lg overflow-hidden">
      {/* Email List */}
      <div className="w-1/3 border-r border-terminal-border flex flex-col">
        <div className="p-4 border-b border-terminal-border">
          <h2 className="text-xl font-bold text-terminal-text">Inbox ({emails.length})</h2>
        </div>
        <div className="overflow-y-auto">
          {emails.length === 0 ? (
            <p className="p-4 text-terminal-muted">No emails yet.</p>
          ) : (
            <ul>
              {emails.slice().reverse().map(email => (
                <li
                  key={email.id}
                  onClick={() => handleSelectEmail(email.id)}
                  className={`p-4 border-b border-terminal-border cursor-pointer transition-colors ${
                    selectedEmailId === email.id
                      ? 'bg-terminal-accent text-terminal-bg'
                      : 'hover:bg-terminal-panel'
                  }`}
                >
                  <div className="flex justify-between items-center">
                    <p className={`font-bold ${!email.read ? 'text-terminal-text' : 'text-terminal-muted'}`}>
                      {email.sender}
                    </p>
                    <p className={`text-xs ${!email.read ? 'text-terminal-text' : 'text-terminal-muted'}`}>
                      {getDateForTurn(email.turn)}
                    </p>
                  </div>
                  <p className={`truncate ${!email.read ? 'text-terminal-text' : 'text-terminal-muted'}`}>
                    {email.subject}
                  </p>
                </li>
              ))}
            </ul>
          )}
        </div>
      </div>

      {/* Email Preview */}
      <div className="w-2/3 flex flex-col">
        {selectedEmail ? (
          <>
            <div className="p-4 border-b border-terminal-border">
              <h2 className="text-lg font-bold text-terminal-accent">{selectedEmail.subject}</h2>
              <p className="text-sm text-terminal-muted">
                From: {selectedEmail.sender} | Date: {getDateForTurn(selectedEmail.turn)}
              </p>
            </div>
            <div className="p-6 overflow-y-auto whitespace-pre-wrap text-terminal-text">
              {selectedEmail.body}
            </div>
          </>
        ) : (
          <div className="flex items-center justify-center h-full">
            <div className="text-center text-terminal-muted">
              <h2 className="text-xl font-bold">Select an email to read</h2>
              <p>Email content will be displayed here.</p>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
