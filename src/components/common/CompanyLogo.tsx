import React from 'react';

interface CompanyLogoProps {
  ticker: string;
  className?: string;
}

// Simple hash function to get a number from a string
const simpleHash = (str: string) => {
  let hash = 0;
  for (let i = 0; i < str.length; i++) {
    const char = str.charCodeAt(i);
    hash = (hash << 5) - hash + char;
    hash |= 0; // Convert to 32bit integer
  }
  return Math.abs(hash);
};

const colors = [
  '#f44336', '#e91e63', '#9c27b0', '#673ab7', '#3f51b5',
  '#2196f3', '#03a9f4', '#00bcd4', '#009688', '#4caf50',
  '#8bc34a', '#cddc39', '#ffeb3b', '#ffc107', '#ff9800', '#ff5722'
];

const shapes = ['circle', 'square', 'triangle'];

export const CompanyLogo: React.FC<CompanyLogoProps> = ({ ticker, className = 'w-12 h-12' }) => {
  const hash = simpleHash(ticker);
  const color = colors[hash % colors.length];
  const shape = shapes[hash % shapes.length];
  const firstLetter = ticker[0]?.toUpperCase() || '';

  const renderShape = () => {
    switch (shape) {
      case 'square':
        return <rect width="100" height="100" fill={color} />;
      case 'triangle':
        return <polygon points="50,0 100,100 0,100" fill={color} />;
      case 'circle':
      default:
        return <circle cx="50" cy="50" r="50" fill={color} />;
    }
  };

  return (
    <div className={`flex items-center justify-center ${className}`}>
      <svg viewBox="0 0 100 100" className="w-full h-full">
        {renderShape()}
        <text
          x="50"
          y="50"
          dy=".3em"
          textAnchor="middle"
          fill="white"
          fontSize="50"
          fontFamily="monospace"
          fontWeight="bold"
        >
          {firstLetter}
        </text>
      </svg>
    </div>
  );
};
