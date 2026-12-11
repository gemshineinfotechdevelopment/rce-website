import React, { useState, useMemo } from 'react';
import {
  ArrowLeft,
  ArrowRight,
  Calendar,
  ChevronRight,
  Clock,
  MapPin,
  Search,
  Sparkles,
  Sun,
  Sunset,
  Moon,
  Users,
  X,
  Activity as ActivityIcon,
  CheckCircle2,
} from 'lucide-react';
import type { ActivityItem } from '../services/api';
import { getSafeImageUrl } from '../services/api';

interface ActivityPageProps {
  activities: ActivityItem[];
  onOpenJoin: (role?: string) => void;
  onBackToHome: () => void;
}

const PERIOD_ORDER: Record<string, number> = {
  Morning: 1,
  Afternoon: 2,
  Evening: 3,
  Weekend: 4,
};

export const ActivityPage: React.FC<ActivityPageProps> = ({
  activities,
  onOpenJoin,
  onBackToHome,
}) => {
  const [selectedPeriod, setSelectedPeriod] = useState<string>('All');
  const [searchQuery, setSearchQuery] = useState<string>('');

  const periods = ['All', 'Morning', 'Afternoon', 'Evening', 'Weekend'];

  const filteredActivities = useMemo(() => {
    const filtered = activities.filter((act) => {
      const periodMatch =
        selectedPeriod === 'All' ||
        (act.period || '').toLowerCase() === selectedPeriod.toLowerCase();

      const q = searchQuery.toLowerCase().trim();
      const searchMatch =
        !q ||
        act.title.toLowerCase().includes(q) ||
        (act.description && act.description.toLowerCase().includes(q)) ||
        (act.category && act.category.toLowerCase().includes(q)) ||
        (act.location && act.location.toLowerCase().includes(q)) ||
        (act.coordinator && act.coordinator.toLowerCase().includes(q)) ||
        (act.schedule && act.schedule.toLowerCase().includes(q)) ||
        (act.timeSlot && act.timeSlot.toLowerCase().includes(q));

      return periodMatch && searchMatch;
    });

    return [...filtered].sort((a, b) => {
      const pa = PERIOD_ORDER[a.period] || 99;
      const pb = PERIOD_ORDER[b.period] || 99;
      return pa - pb;
    });
  }, [activities, selectedPeriod, searchQuery]);

  const getPeriodIcon = (period: string) => {
    switch (period) {
      case 'Morning':
        return <Sun size={14} className="text-amber-600" />;
      case 'Afternoon':
        return <Sunset size={14} className="text-orange-600" />;
      case 'Evening':
        return <Moon size={14} className="text-indigo-600" />;
      default:
        return <Calendar size={14} className="text-emerald-600" />;
    }
  };

  return (
    <div className="dedicated-page-view">
      {/* Page Hero Header Banner */}
      <section className="dedicated-page-hero">
        <div className="container">
          <div className="page-breadcrumb-nav">
            <button
              type="button"
              onClick={onBackToHome}
              className="page-back-btn"
              title="Return to Home Page"
            >
              <ArrowLeft size={16} />
              <span>Back to Home</span>
            </button>
            <div className="page-breadcrumbs">
              <span className="breadcrumb-link" onClick={onBackToHome}>
                Home
              </span>
              <ChevronRight size={14} className="breadcrumb-separator" />
              <span className="breadcrumb-current">Daily Activity &amp; Routine</span>
            </div>
          </div>

          <div className="dedicated-hero-content text-center max-w-3xl mx-auto">
            <span className="section-tag gold inline-flex items-center gap-1.5 mb-3">
              <ActivityIcon size={14} />
              <span>DAILY ROUTINE &amp; FIELD SCHEDULE</span>
            </span>
            <h1 className="dedicated-page-title">
              Our Daily <span className="text-gradient">Activity &amp; Routine</span>
            </h1>
            <p className="dedicated-page-subtitle">
              From dawn sapling care and morning food drives to evening ₹5 Paadasaalai tutoring hubs,
              explore RCE&apos;s everyday grassroots schedule across our community centers.
            </p>

            {/* Quick Metrics Ribbon */}
            <div className="page-metrics-ribbon">
              <div className="page-metric-pill">
                <Clock size={16} className="text-blue-700" />
                <span>
                  <strong>{activities.length}</strong> Scheduled Routines
                </span>
              </div>
              <div className="page-metric-pill">
                <Sun size={16} className="text-amber-600" />
                <span>
                  <strong>Morning &amp; Evening</strong> Shifts
                </span>
              </div>
              <div className="page-metric-pill">
                <CheckCircle2 size={16} className="text-emerald-700" />
                <span>
                  <strong>365 Days</strong> Community Service
                </span>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Main Content Area */}
      <section className="dedicated-content-section">
        <div className="container">
          {/* Filter & Search Toolbar */}
          <div className="dedicated-toolbar-wrap">
            <div className="category-filter-bar flex-1">
              {periods.map((period) => (
                <button
                  key={period}
                  type="button"
                  onClick={() => setSelectedPeriod(period)}
                  className={`category-pill ${selectedPeriod === period ? 'active' : ''}`}
                >
                  {period === 'All' ? 'All Daily Slots' : period}
                </button>
              ))}
            </div>

            <div className="dedicated-search-box">
              <Search size={16} className="text-slate-400 flex-shrink-0" />
              <input
                type="text"
                placeholder="Search routine by activity, time, hub..."
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                className="dedicated-search-input"
              />
              {searchQuery && (
                <button
                  type="button"
                  onClick={() => setSearchQuery('')}
                  className="search-clear-btn"
                  title="Clear search"
                >
                  <X size={14} />
                </button>
              )}
            </div>
          </div>

          {/* Results Summary Bar */}
          <div className="dedicated-results-meta">
            <span className="results-count-text">
              Showing <strong>{filteredActivities.length}</strong> of {activities.length} daily routines
              {selectedPeriod !== 'All' && ` in "${selectedPeriod}"`}
              {searchQuery && ` matching "${searchQuery}"`}
            </span>
            {(selectedPeriod !== 'All' || searchQuery) && (
              <button
                type="button"
                onClick={() => {
                  setSelectedPeriod('All');
                  setSearchQuery('');
                }}
                className="clear-all-filters-btn"
              >
                Reset Filters
              </button>
            )}
          </div>

          {/* Daily Routine Grid */}
          {filteredActivities.length > 0 ? (
            <div className="activity-routine-grid">
              {filteredActivities.map((act) => (
                <article key={act.id} className="activity-routine-card card-hover">
                  {act.image && (
                    <div className="activity-card-media">
                      <img
                        src={getSafeImageUrl(act.image)}
                        alt={act.title}
                        className="activity-card-img"
                        loading="lazy"
                        decoding="async"
                      />
                      <span className="activity-cat-badge">{act.category || 'Daily Service'}</span>
                      <span className="activity-status-pill">
                        <span className="status-pulse-dot"></span>
                        <span>{act.status || 'Active Daily'}</span>
                      </span>
                    </div>
                  )}

                  <div className="activity-card-body">
                    <div className="activity-time-row">
                      <span className="activity-time-pill">
                        <Clock size={13} />
                        <span>{act.timeSlot}</span>
                      </span>
                      <span className="activity-period-pill">
                        {getPeriodIcon(act.period)}
                        <span>{act.period}</span>
                      </span>
                    </div>

                    <div className="activity-schedule-line">
                      <Calendar size={13} className="text-blue-600 flex-shrink-0" />
                      <span>{act.schedule || 'Daily Routine'}</span>
                    </div>

                    <h3 className="activity-card-title">{act.title}</h3>
                    <p className="activity-card-desc">{act.description}</p>

                    <div className="activity-meta-footer">
                      <div className="activity-meta-row">
                        <MapPin size={14} className="text-blue-600 flex-shrink-0" />
                        <span>{act.location}</span>
                      </div>
                      <div className="activity-meta-row">
                        <Users size={14} className="text-emerald-600 flex-shrink-0" />
                        <span>{act.coordinator}</span>
                      </div>
                    </div>

                    <button
                      type="button"
                      onClick={() => onOpenJoin(`Daily Activity Volunteer: ${act.title}`)}
                      className="btn-card-donate-now mt-3"
                    >
                      <span>Join This Daily Routine</span>
                      <ArrowRight size={15} />
                    </button>
                  </div>
                </article>
              ))}
            </div>
          ) : (
            <div className="empty-state-card text-center py-16">
              <Sparkles size={44} className="mx-auto text-blue-600 mb-3 opacity-60" />
              <h3 className="text-lg font-bold text-slate-900 mb-1">No Activities Found</h3>
              <p className="text-sm text-slate-600 max-w-md mx-auto mb-4">
                No daily routines match your current filter. Reset filters to view the full schedule.
              </p>
              <button
                type="button"
                onClick={() => {
                  setSelectedPeriod('All');
                  setSearchQuery('');
                }}
                className="btn-primary text-sm px-5 py-2.5"
              >
                View All Daily Activities
              </button>
            </div>
          )}

          {/* Bottom Back Button */}
          <div className="dedicated-bottom-nav">
            <button
              type="button"
              onClick={onBackToHome}
              className="btn-outline inline-flex items-center gap-2"
            >
              <ArrowLeft size={16} />
              <span>Back to Home Page</span>
            </button>
          </div>
        </div>
      </section>
    </div>
  );
};
