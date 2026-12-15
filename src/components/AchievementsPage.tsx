import React, { useState, useMemo, useEffect } from 'react';
import {
  ArrowLeft,
  ArrowRight,
  Award,
  Calendar,
  Medal,
  Search,
  Sparkles,
  Trophy,
  Users,
  X,
  ZoomIn,
} from 'lucide-react';
import type { AchievementItem } from '../services/api';
import { getSafeImageUrl } from '../services/api';

interface AchievementsPageProps {
  achievements: AchievementItem[];
  onOpenJoin: (role?: string) => void;
  onBackToHome: () => void;
}

const FALLBACK_PHOTO =
  'https://images.unsplash.com/photo-1523240795612-9a054b0db644?auto=format&fit=crop&w=900&q=80';

export const AchievementsPage: React.FC<AchievementsPageProps> = ({
  achievements,
  onOpenJoin,
  onBackToHome,
}) => {
  const [selectedCategory, setSelectedCategory] = useState('All');
  const [searchQuery, setSearchQuery] = useState('');
  const [lightboxItem, setLightboxItem] = useState<AchievementItem | null>(null);

  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape' && lightboxItem) {
        setLightboxItem(null);
      }
    };
    if (lightboxItem) {
      document.body.style.overflow = 'hidden';
      window.addEventListener('keydown', handleKeyDown);
    } else {
      document.body.style.overflow = '';
    }
    return () => {
      document.body.style.overflow = '';
      window.removeEventListener('keydown', handleKeyDown);
    };
  }, [lightboxItem]);

  const categories = useMemo(() => {
    const dynamicCats = Array.from(
      new Set(achievements.map((a) => a.category?.trim()).filter(Boolean))
    ) as string[];
    return ['All', ...dynamicCats];
  }, [achievements]);

  const filteredAchievements = useMemo(() => {
    return achievements.filter((item) => {
      const cat = item.category?.trim() || 'Education Milestone';
      const matchesCat =
        selectedCategory === 'All' || cat.toLowerCase() === selectedCategory.toLowerCase();

      const q = searchQuery.toLowerCase().trim();
      const matchesSearch =
        !q ||
        item.title.toLowerCase().includes(q) ||
        item.description.toLowerCase().includes(q) ||
        item.awardedBy.toLowerCase().includes(q) ||
        cat.toLowerCase().includes(q) ||
        (item.year && item.year.toLowerCase().includes(q)) ||
        (item.impactStat && item.impactStat.toLowerCase().includes(q));

      return matchesCat && matchesSearch;
    });
  }, [achievements, selectedCategory, searchQuery]);

  const orderedAchievements = useMemo(() => {
    return [...filteredAchievements].sort(
      (a, b) => Number(Boolean(b.featured)) - Number(Boolean(a.featured))
    );
  }, [filteredAchievements]);

  const featuredCount = useMemo(
    () => achievements.filter((a) => a.featured).length,
    [achievements]
  );

  return (
    <div className="dedicated-page-view">
      {/* Page Hero Header Banner */}
      <section className="dedicated-page-hero">
        <div className="container">
          <div className="dedicated-hero-content text-center max-w-3xl mx-auto">
            <span className="section-tag gold inline-flex items-center gap-1.5 mb-3">
              <Trophy size={14} />
              <span>HALL OF HONORS &amp; MILESTONES</span>
            </span>
            <h1 className="dedicated-page-title">
              Achievements of <span className="text-gradient">Right Club for Education</span>
            </h1>
            <p className="dedicated-page-subtitle">
              Celebrating state recognitions, grassroots educational milestones, institutional partnerships,
              and community honors earned alongside our students and volunteers.
            </p>

            {/* Quick Metrics Ribbon */}
            <div className="page-metrics-ribbon">
              <div className="page-metric-pill">
                <Trophy size={16} className="text-blue-700" />
                <span>
                  <strong>{achievements.length}</strong> Recorded Achievements
                </span>
              </div>
              <div className="page-metric-pill">
                <Medal size={16} className="text-sky-600" />
                <span>
                  <strong>{featuredCount || achievements.length}</strong> Milestone Honors
                </span>
              </div>
              <div className="page-metric-pill">
                <Award size={16} className="text-blue-800" />
                <span>
                  <strong>5+ Years</strong> Educational Impact
                </span>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Main Content Area */}
      <section className="dedicated-content-section">
        <div className="container">
          {/* Category Filter & Search Toolbar */}
          <div className="page-toolbar-wrapper">
            <div className="category-filter-bar page-filter-pills">
              {categories.map((cat) => (
                <button
                  key={cat}
                  type="button"
                  onClick={() => setSelectedCategory(cat)}
                  className={`filter-pill ${selectedCategory === cat ? 'active' : ''}`}
                >
                  {cat}
                </button>
              ))}
            </div>

            <div className="page-search-box">
              <Search size={16} className="search-icon" />
              <input
                type="text"
                placeholder="Search awards, years, milestones..."
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                className="page-search-input"
              />
              {searchQuery && (
                <button
                  type="button"
                  onClick={() => setSearchQuery('')}
                  className="search-clear-btn"
                  aria-label="Clear search"
                >
                  <X size={14} />
                </button>
              )}
            </div>
          </div>

          {/* Achievements Grid */}
          {orderedAchievements.length === 0 ? (
            <div className="page-empty-state">
              <Trophy size={40} className="text-blue-500 mx-auto mb-3 opacity-80" />
              <h3>No Matching Achievements Found</h3>
              <p>Try clearing your search or selecting another honor category.</p>
              <button
                type="button"
                onClick={() => {
                  setSelectedCategory('All');
                  setSearchQuery('');
                }}
                className="btn-outline mt-3"
              >
                Show All Achievements
              </button>
            </div>
          ) : (
            <div className="achievements-grid">
              {orderedAchievements.map((item) => (
                <article
                  key={item.id}
                  className={`achievement-card ${item.featured ? 'is-featured' : ''}`}
                >
                  <div
                    className="achievement-card-media"
                    onClick={() => setLightboxItem(item)}
                    role="button"
                    tabIndex={0}
                    onKeyDown={(e) => {
                      if (e.key === 'Enter' || e.key === ' ') {
                        e.preventDefault();
                        setLightboxItem(item);
                      }
                    }}
                    title="Click to inspect photo in full resolution"
                  >
                    <img
                      src={getSafeImageUrl(item.photo, FALLBACK_PHOTO)}
                      alt={item.title}
                      className="achievement-card-img"
                      referrerPolicy="no-referrer"
                      onError={(e) => {
                        (e.currentTarget as HTMLImageElement).src = FALLBACK_PHOTO;
                      }}
                    />
                    <div className="achievement-media-scrim" aria-hidden="true" />

                    <div className="achievement-top-badges">
                      <span className="achievement-cat-pill">
                        {item.category || 'Education Milestone'}
                      </span>
                      {item.featured && (
                        <span className="achievement-honor-badge">
                          <Trophy size={11} />
                          <span>Milestone Honor</span>
                        </span>
                      )}
                    </div>

                    <div className="achievement-bottom-bar">
                      {item.year && (
                        <span className="achievement-year-pill">
                          <Calendar size={12} />
                          <span>{item.year}</span>
                        </span>
                      )}
                      <span className="achievement-zoom-chip">
                        <ZoomIn size={13} />
                      </span>
                    </div>
                  </div>

                  <div className="achievement-card-body">
                    <div className="achievement-awarded-by">
                      <Award size={13} className="flex-shrink-0 text-blue-600" />
                      <span>{item.awardedBy}</span>
                    </div>

                    <h3 className="achievement-card-title">{item.title}</h3>

                    <p className="achievement-card-desc">{item.description}</p>

                    <div className="achievement-card-footer">
                      {item.impactStat && (
                        <span className="achievement-impact-chip">
                          <Sparkles size={12} />
                          <span>{item.impactStat}</span>
                        </span>
                      )}
                      <button
                        type="button"
                        onClick={() => setLightboxItem(item)}
                        className="achievement-view-btn"
                      >
                        <span>View Photo</span>
                        <ArrowRight size={13} />
                      </button>
                    </div>
                  </div>
                </article>
              ))}
            </div>
          )}

          {/* Join Our Next Milestone CTA */}
          <div className="page-bottom-cta-card">
            <div className="cta-card-content">
              <span className="section-tag gold mb-2 inline-flex items-center gap-1.5">
                <Trophy size={13} />
                <span>Build The Next Milestone</span>
              </span>
              <h3>Be Part of RCE&apos;s Upcoming Achievements</h3>
              <p>
                Every award and milestone belongs to our volunteers, teachers, and supporters.
                Join Right Club for Education and help create lasting educational impact.
              </p>
            </div>
            <div className="cta-card-actions">
              <button
                type="button"
                onClick={() => onOpenJoin('Volunteer')}
                className="btn-primary"
              >
                <Users size={16} />
                <span>Join As Volunteer</span>
                <ArrowRight size={16} />
              </button>
              <button
                type="button"
                onClick={onBackToHome}
                className="btn-outline"
              >
                <ArrowLeft size={16} />
                <span>Back to Home</span>
              </button>
            </div>
          </div>
        </div>
      </section>

      {/* Lightbox Modal */}
      {lightboxItem && (
        <div
          className="modal-overlay"
          onClick={() => setLightboxItem(null)}
          role="dialog"
          aria-modal="true"
          aria-label={lightboxItem.title}
        >
          <div className="lightbox-box" onClick={(e) => e.stopPropagation()}>
            <button
              type="button"
              className="lightbox-close"
              onClick={() => setLightboxItem(null)}
              aria-label="Close achievement photo"
            >
              <X size={24} />
            </button>
            <img
              src={getSafeImageUrl(lightboxItem.photo, FALLBACK_PHOTO)}
              alt={lightboxItem.title}
              className="lightbox-img"
              onError={(e) => {
                (e.currentTarget as HTMLImageElement).src = FALLBACK_PHOTO;
              }}
            />
            <div className="lightbox-caption">
              <span className="section-tag gold">
                {lightboxItem.category} &bull; {lightboxItem.year}
              </span>
              <h3>{lightboxItem.title}</h3>
              <p>{lightboxItem.awardedBy}</p>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default AchievementsPage;
