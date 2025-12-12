import React from 'react'

interface CardProps {
  children: React.ReactNode
  className?: string
  title?: React.ReactNode
  headerContent?: React.ReactNode
}

export function Card({ children, className = '', title, headerContent }: CardProps) {
  return (
    <div className={`bg-terminal-bg border border-terminal-border rounded-lg shadow-lg ${className}`}>
      {(title || headerContent) && (
        <div className="flex items-center justify-between p-4 border-b border-terminal-border">
          {title && <h2 className="text-lg font-bold text-terminal-text font-mono">{title}</h2>}
          {headerContent && <div>{headerContent}</div>}
        </div>
      )}
      <div className="p-4">
        {children}
      </div>
    </div>
  )
}
