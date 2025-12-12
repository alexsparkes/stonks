import React from 'react'

interface CardProps {
  children: React.ReactNode
  className?: string
  title?: React.ReactNode
}

export function Card({ children, className = '', title }: CardProps) {
  return (
    <div className={`bg-gray-800 rounded-lg p-6 shadow-lg ${className}`}>
      {title && <h2 className="text-xl font-bold mb-4 text-white">{title}</h2>}
      {children}
    </div>
  )
}
