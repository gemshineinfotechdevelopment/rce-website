import React from 'react';
import { Users, TreePine, Award } from 'lucide-react';
import type { ClubStats } from '../services/api';

interface StatsRibbonProps {
  stats: ClubStats;
  onRefreshStats?: () => void;
  isLoading?: boolean;
}

export const StatsRibbon: React.FC<StatsRibbonProps> = ({ stats }) => {
  const statCards = [
    {
      label: 'Active Volunteers',
      value: stats.activeVolunteers.toLocaleString() + '+',
      desc: 'Youth & student mentors',
      icon: <Users size={24} color="#1e40af" />,
      colorClass: 'card-green',
    },
    {
      label: 'Educational & Social Drives',
      value: stats.projectsCompleted + '+',
      desc: 'Programs completed',
      icon: <Award size={24} color="#2563eb" />,
      colorClass: 'card-purple',
    },
    {
      label: 'Saplings Planted',
      value: stats.treesPlanted.toLocaleString() + '+',
      desc: 'Community green drives',
      icon: <TreePine size={24} color="#0284c7" />,
      colorClass: 'card-emerald',
    },
  ];

  return (
    <section className="stats-section">
      <div className="container">
        <div className="stats-grid">
          {statCards.map((card, idx) => (
            <div key={idx} className={`stat-card ${card.colorClass}`}>
              <div className="stat-card-icon-wrap">
                {card.icon}
              </div>
              <div className="stat-card-content">
                <div className="stat-card-val">{card.value}</div>
                <div className="stat-card-label">{card.label}</div>
                <div className="stat-card-desc">{card.desc}</div>
              </div>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
};
