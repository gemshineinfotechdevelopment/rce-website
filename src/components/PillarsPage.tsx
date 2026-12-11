import React, { useState, useMemo } from 'react';
import {
  ArrowLeft,
  ArrowRight,
  Award,
  ChevronRight,
  Crown,
  MapPin,
  Search,
  ShieldCheck,
  Sparkles,
  Users,
  X,
} from 'lucide-react';
import type { LeadershipPillar } from '../services/api';
import { getSafeImageUrl } from '../services/api';

interface PillarsPageProps {
  pillars: LeadershipPillar[];
  onOpenJoin: (role?: string) => void;
  onBackToHome: () => void;
}

const FALLBACK_AVATAR =
  'https://images.unsplash.com/photo-1560250097-0b93528c311a?auto=format&fit=crop&w=600&q=80';

export const PillarsPage: React.FC<PillarsPageProps> = ({
  pillars,
  onOpenJoin,
  onBackToHome,
}) => {
  const [selectedWing, setSelectedWing] = useState('All');
  const [searchQuery, setSearchQuery] = useState('');

  // Derive unique wing categories dynamically
  const wings = useMemo(() => {
    const dynamicWings = Array.from(
      new Set(pillars.map((p) => p.wing?.trim()).filter(Boolean))
    ) as string[];
    return ['All', ...dynamicWings];
  }, [pillars]);

  // Filter leadership members by wing & search
  const filteredPillars = useMemo(() => {
    return pillars.filter((p) => {
      const wingName = p.wing?.trim() || 'Core Executive';
      const matchesWing =
        selectedWing === 'All' || wingName.toLowerCase() === selectedWing.toLowerCase();

      const q = searchQuery.toLowerCase().trim();
      const matchesSearch =
        !q ||
        p.name.toLowerCase().includes(q) ||
        p.position.toLowerCase().includes(q) ||
        p.shortWork.toLowerCase().includes(q) ||
        wingName.toLowerCase().includes(q) ||
        (p.location && p.location.toLowerCase().includes(q));

      return matchesWing && matchesSearch;
    });
  }, [pillars, selectedWing, searchQuery]);

  // Sort featured / executive members first while preserving array order within groups
  const orderedPillars = useMemo(() => {
    return [...filteredPillars].sort((a, b) => Number(Boolean(b.featured)) - Number(Boolean(a.featured)));
  }, [filteredPillars]);

  const featuredCount = useMemo(
    () => pillars.filter((p) => p.featured).length,
    [pillars]
  );

  return (
    <div className="dedicated-page-view">
      {/* Page Hero Header Banner */}
      <section className="dedicated-page-hero">
        <div className="container">
          {/* Breadcrumbs & Back Navigation */}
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
              <span className="breadcrumb-current">RCE Pillars & Leadership</span>
            </div>
          </div>

          <div className="dedicated-hero-content text-center max-w-3xl mx-auto">
            <span className="section-tag gold inline-flex items-center gap-1.5 mb-3">
              <Crown size={14} />
              <span>OFFICE BEARERS & LEADERSHIP PILLARS</span>
            </span>
            <h1 className="dedicated-page-title">
              Pillars of <span className="text-gradient">Right Club for Education</span>
            </h1>
            <p className="dedicated-page-subtitle">
              Meet the dedicated office bearers, wing directors, and grassroots coordinators steering RCE's
              educational initiatives, student mentorship hubs, and civic empowerment drives.
            </p>

            {/* Quick Metrics Ribbon */}
            <div className="page-metrics-ribbon">
              <div className="page-metric-pill">
                <Users size={16} className="text-blue-700" />
                <span>
                  <strong>{pillars.length}</strong> Leadership Pillars
                </span>
              </div>
              <div className="page-metric-pill">
                <Award size={16} className="text-sky-700" />
                <span>
                  <strong>{featuredCount || Math.min(3, pillars.length)}</strong> Core Office Bearers
                </span>
              </div>
              <div className="page-metric-pill">
                <ShieldCheck size={16} className="text-emerald-700" />
                <span>
                  <strong>100%</strong> Service-Driven Governance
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
            {/* Wing Filter Pills */}
            <div className="category-filter-bar flex-1">
              {wings.map((wing) => (
                <button
                  key={wing}
                  type="button"
                  onClick={() => setSelectedWing(wing)}
                  className={`filter-pill ${selectedWing === wing ? 'active' : ''}`}
                >
                  {wing}
                </button>
              ))}
            </div>

            {/* Search Input */}
            <div className="dedicated-search-box">
              <Search size={16} className="text-slate-400 flex-shrink-0" />
              <input
                type="text"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder="Search leader, position or work..."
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
              Showing <strong>{orderedPillars.length}</strong> of <strong>{pillars.length}</strong> leadership{' '}
              {orderedPillars.length === 1 ? 'pillar' : 'pillars'}
              {selectedWing !== 'All' && ` in ${selectedWing}`}
            </span>
            {(selectedWing !== 'All' || searchQuery) && (
              <button
                type="button"
                onClick={() => {
                  setSelectedWing('All');
                  setSearchQuery('');
                }}
                className="clear-all-filters-btn"
              >
                Clear All Filters
              </button>
            )}
          </div>

          {/* Pillars Cards Showcase Grid */}
          {orderedPillars.length === 0 ? (
            <div className="text-center py-16 bg-white rounded-2xl border border-blue-200 p-8 shadow-sm">
              <Users size={44} className="mx-auto text-blue-600 mb-3 opacity-60" />
              <h3 className="text-lg font-bold text-slate-900 mb-1">No Leadership Pillars Found</h3>
              <p className="text-sm text-slate-600 max-w-md mx-auto mb-4">
                Try clearing your search or selecting a different wing filter to view all RCE office bearers.
              </p>
              <button
                type="button"
                onClick={() => {
                  setSelectedWing('All');
                  setSearchQuery('');
                }}
                className="btn-primary text-sm"
              >
                Show All Pillars
              </button>
            </div>
          ) : (
            <div className="pillars-leaders-grid">
              {orderedPillars.map((leader) => {
                const isExecutive = Boolean(leader.featured);
                const photoUrl = getSafeImageUrl(leader.photo, FALLBACK_AVATAR);

                return (
                  <article
                    key={leader.id}
                    className={`pillar-leader-card ${isExecutive ? 'is-executive' : ''}`}
                  >
                    {/* Luxury Portrait Photo Frame */}
                    <div className="pillar-leader-media">
                      <img
                        src={photoUrl}
                        alt={`${leader.name} - ${leader.position}`}
                        className="pillar-leader-img"
                        loading="lazy"
                        onError={(e) => {
                          (e.currentTarget as HTMLImageElement).src = FALLBACK_AVATAR;
                        }}
                      />
                      <div className="pillar-leader-scrim" aria-hidden="true" />

                      {/* Top Badges */}
                      <div className="pillar-leader-top-badges">
                        {leader.wing && (
                          <span className="pillar-wing-pill">{leader.wing}</span>
                        )}
                        {isExecutive && (
                          <span className="pillar-exec-badge" title="Core Executive Leadership">
                            <Crown size={11} />
                            <span>Core Pillar</span>
                          </span>
                        )}
                      </div>

                      {/* Bottom Floating Designation / Pathavi Ribbon */}
                      <div className="pillar-position-ribbon">
                        <Sparkles size={13} className="flex-shrink-0" />
                        <span>{leader.position}</span>
                      </div>
                    </div>

                    {/* Card Details Body */}
                    <div className="pillar-leader-body">
                      <div className="pillar-leader-header">
                        <h3 className="pillar-leader-name">{leader.name}</h3>
                        {leader.since && (
                          <span className="pillar-since-chip">Since {leader.since}</span>
                        )}
                      </div>

                      {/* Short Work & Responsibilities */}
                      <div className="pillar-leader-work-box">
                        <span className="pillar-work-label">Key Role & Impact</span>
                        <p className="pillar-leader-work">{leader.shortWork}</p>
                      </div>

                      {/* Card Footer */}
                      <div className="pillar-leader-footer">
                        <span className="pillar-leader-loc">
                          <MapPin size={13} className="text-blue-600 flex-shrink-0" />
                          <span>{leader.location || 'RCE Chapter'}</span>
                        </span>
                        <span className="pillar-verified-tag">
                          <ShieldCheck size={13} />
                          <span>RCE Office Bearer</span>
                        </span>
                      </div>
                    </div>
                  </article>
                );
              })}
            </div>
          )}

          {/* Call to Leadership Action Banner */}
          <div className="events-collaborate-banner mt-14">
            <div className="collaborate-banner-content">
              <div className="collaborate-banner-text">
                <span className="collaborate-tag">STEP INTO LEADERSHIP</span>
                <h3 className="collaborate-title">
                  Want to Lead an RCE Education Wing or Campus Chapter?
                </h3>
                <p className="collaborate-desc">
                  Every strong movement is built by committed mentors and coordinators. Join RCE as a
                  chapter lead, volunteer mentor, or academic program organizer in your district.
                </p>
              </div>
              <div className="collaborate-banner-action">
                <button
                  type="button"
                  onClick={() => onOpenJoin('Member')}
                  className="btn-primary btn-large"
                >
                  <span>Join Leadership Team</span>
                  <ArrowRight size={17} />
                </button>
              </div>
            </div>
          </div>

          {/* Return Home Footer CTA */}
          <div className="dedicated-bottom-nav">
            <button
              type="button"
              onClick={onBackToHome}
              className="btn-outline"
            >
              <ArrowLeft size={16} />
              <span>Back to RCE Homepage</span>
            </button>
          </div>
        </div>
      </section>
    </div>
  );
};

export default PillarsPage;
