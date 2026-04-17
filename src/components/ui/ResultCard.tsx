import React from 'react';
import './ResultCard.css';

interface ResultCardProps {
  title: string;
  value: number | string;
  description?: string;
  highlight?: boolean;
}

export const ResultCard: React.FC<ResultCardProps> = ({ title, value, description, highlight = false }) => {
  return (
    <div className={`result-card ${highlight ? 'highlight' : ''}`}>
      <h4 className="result-title">{title}</h4>
      <div className="result-value">
        {typeof value === 'number' ? value.toLocaleString(undefined, { maximumFractionDigits: 6 }) : value}
      </div>
      {description && <div className="result-description">{description}</div>}
    </div>
  );
};
