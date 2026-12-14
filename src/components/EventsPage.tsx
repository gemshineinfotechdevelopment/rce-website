import React, { useState, useMemo } from 'react';
import {
  Calendar,
  FileText,
  Lock,
  MapPin,
  GraduationCap,
  Award,
  BookOpen,
  CheckCircle2,
  ExternalLink,
  X,
  Sparkles,
  ArrowRight,
  ArrowLeft,
  Search,
  ChevronRight,
  School,
  Flame,
  Clock,
  Users,
  Images,
  Camera,
  ChevronLeft,
  ZoomIn,
  Video,
  Play,
  Filter,
  RotateCcw,
  ClipboardCheck,
} from 'lucide-react';
import type { ClubEvent } from '../services/api';
import { getSafeImageUrl, getEventImages, extractYouTubeId } from '../services/api';
import { EventRegisterModal } from './EventRegisterModal';

interface EventsPageProps {
  events: ClubEvent[];
  onOpenJoin: (role?: string) => void;
  onBackToHome: () => void;
  onRegistrationSuccess?: () => void;
}

export const EventsPage: React.FC<EventsPageProps> = ({
  events,
  onOpenJoin,
  onBackToHome,
  onRegistrationSuccess,
}) => {
  const [searchQuery, setSearchQuery] = useState<string>('');
  const [selectedYear, setSelectedYear] = useState<string>('All');
  const [selectedCategory, setSelectedCategory] = useState<string>('All');
  const [selectedEvent, setSelectedEvent] = useState<ClubEvent | null>(null);
  const [registeringEvent, setRegisteringEvent] = useState<ClubEvent | null>(null);
  const [modalPhotoIndex, setModalPhotoIndex] = useState(0);
  const [lightboxPhoto, setLightboxPhoto] = useState<string | null>(null);
  const modalContainerRef = React.useRef<HTMLDivElement>(null);

  const extractEventYear = (dateStr?: string): string => {
    if (!dateStr) return 'Other';
    const match = dateStr.match(/\b(20\d{2}|19\d{2})\b/);
    if (match) return match[1];
    try {
      const d = new Date(dateStr);
      if (!isNaN(d.getTime())) return String(d.getFullYear());
    } catch {
      // ignore
    }
    return 'Other';
  };

  // Derive available years sorted newest -> oldest with event counts
  const yearsWithCounts = useMemo(() => {
    const counts = new Map<string, number>();
    events.forEach((ev) => {
      const y = extractEventYear(ev.date);
      counts.set(y, (counts.get(y) || 0) + 1);
    });
    return Array.from(counts.entries())
      .sort((a, b) => {
        if (a[0] === 'Other') return 1;
        if (b[0] === 'Other') return -1;
        return Number(b[0]) - Number(a[0]);
      })
      .map(([year, count]) => ({ year, count }));
  }, [events]);

  // Derive available categories dynamically (filtered by active year when selected)
  const categoriesWithCounts = useMemo(() => {
    const base =
      selectedYear === 'All'
        ? events
        : events.filter((ev) => extractEventYear(ev.date) === selectedYear);
    const counts = new Map<string, number>();
    base.forEach((ev) => {
      const cat = ev.category?.trim() || 'Educational Drive';
      counts.set(cat, (counts.get(cat) || 0) + 1);
    });
    return Array.from(counts.entries()).map(([category, count]) => ({ category, count }));
  }, [events, selectedYear]);

  React.useEffect(() => {
    if (selectedEvent || lightboxPhoto) {
      document.body.style.overflow = 'hidden';
    } else {
      document.body.style.overflow = '';
    }
    return () => {
      document.body.style.overflow = '';
    };
  }, [selectedEvent, lightboxPhoto]);

  React.useEffect(() => {
    if (selectedEvent && modalContainerRef.current) {
      modalContainerRef.current.scrollTop = 0;
    }
  }, [selectedEvent]);

  const handleSelectEvent = (ev: ClubEvent) => {
    setSelectedEvent(ev);
    setModalPhotoIndex(0);
  };

  // Combined Year + Category + Search filter logic
  const filteredEvents = useMemo(() => {
    const q = searchQuery.toLowerCase().trim();
    return events.filter((ev) => {
      const matchesYear =
        selectedYear === 'All' || extractEventYear(ev.date) === selectedYear;

      const evCat = ev.category?.trim() || 'Educational Drive';
      const matchesCategory =
        selectedCategory === 'All' ||
        evCat.toLowerCase() === selectedCategory.toLowerCase();

      const matchesSearch =
        !q ||
        ev.title.toLowerCase().includes(q) ||
        (ev.description && ev.description.toLowerCase().includes(q)) ||
        (ev.location && ev.location.toLowerCase().includes(q)) ||
        (ev.chiefGuest && ev.chiefGuest.toLowerCase().includes(q)) ||
        (ev.leader && ev.leader.toLowerCase().includes(q)) ||
        (ev.category && ev.category.toLowerCase().includes(q)) ||
        (ev.highlights && ev.highlights.some((h) => h.toLowerCase().includes(q)));

      return matchesYear && matchesCategory && matchesSearch;
    });
  }, [events, selectedYear, selectedCategory, searchQuery]);

  const isScheduleOver = (ev: ClubEvent) => {
    if (!ev) return false;
    const status = (ev.status || '').toLowerCase().trim();
    if (status === 'conducted' || status === 'completed') return true;
    if (status === 'ongoing flagship') return false;
    if (!ev.date) return false;
    try {
      const eventDate = new Date(ev.date);
      const today = new Date();
      today.setHours(0, 0, 0, 0);
      return eventDate < today;
    } catch {
      return false;
    }
  };

  const formatEventDate = (dateStr: string) => {
    try {
      const d = new Date(dateStr);
      if (isNaN(d.getTime())) return dateStr;
      return d.toLocaleDateString('en-IN', {
        day: 'numeric',
        month: 'short',
        year: 'numeric',
      });
    } catch {
      return dateStr;
    }
  };

  const getEventDateParts = (dateStr: string) => {
    try {
      const d = new Date(dateStr);
      if (isNaN(d.getTime())) return { month: 'EVENT', day: '•', year: dateStr };
      return {
        month: d.toLocaleDateString('en-US', { month: 'short' }).toUpperCase(),
        day: d.toLocaleDateString('en-US', { day: 'numeric' }),
        year: d.toLocaleDateString('en-US', { year: 'numeric' }),
      };
    } catch {
      return { month: 'EVENT', day: '•', year: dateStr };
    }
  };

  const getCategoryBadgeClass = (cat?: string) => {
    const c = (cat || '').toLowerCase();
    if (c.includes('5') || c.includes('paada')) return 'badge-cat-paada';
    if (c.includes('mela') || c.includes('science')) return 'badge-cat-mela';
    if (c.includes('teacher') || c.includes('award')) return 'badge-cat-award';
    if (c.includes('kit') || c.includes('bag')) return 'badge-cat-kit';
    if (c.includes('guidance') || c.includes('career')) return 'badge-cat-career';
    if (c.includes('forest') || c.includes('green')) return 'badge-cat-forest';
    return 'badge-cat-default';
  };

  return (
    <div className="dedicated-page-view">
      {/* Page Hero Header Banner */}
      <section className="dedicated-page-hero">
        <div className="container">
          <div className="dedicated-hero-content text-center max-w-3xl mx-auto">
            <span className="section-tag gold inline-flex items-center gap-1.5 mb-3">
              <Sparkles size={14} />
              <span>EDUCATIONAL INITIATIVES & GRASSROOTS DRIVES</span>
            </span>
            <h1 className="dedicated-page-title">
              Educational Events <span className="text-gradient">& Conclaves</span>
            </h1>
            <p className="dedicated-page-subtitle">
              Browse all {events.length} educational conclaves, student competitions, awareness campaigns,
              and community milestone events organized by Right Club for Education (₹5 Paadasaalai).
            </p>

            {/* Quick Metrics Ribbon */}
            <div className="page-metrics-ribbon">
              <div className="page-metric-pill">
                <Flame size={16} className="text-blue-600" />
                <span>
                  <strong>{events.length}</strong> Total Events
                </span>
              </div>
              <div className="page-metric-pill">
                <GraduationCap size={16} className="text-emerald-700" />
                <span>
                  <strong>{yearsWithCounts.length}</strong> Active Years
                </span>
              </div>
              <div className="page-metric-pill">
                <School size={16} className="text-blue-700" />
                <span>
                  <strong>{categoriesWithCounts.length}</strong> Focus Areas
                </span>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Main Content Area */}
      <section className="dedicated-content-section">
        <div className="container">
          {/* Premium Full-Width Control Deck: Year Timeline + Categories + Search */}
          <div className="events-control-deck">
            <div className="events-control-top">
              <div className="events-year-tabs" role="tablist" aria-label="Filter events by year">
                <button
                  type="button"
                  role="tab"
                  aria-selected={selectedYear === 'All'}
                  onClick={() => {
                    setSelectedYear('All');
                    setSelectedCategory('All');
                  }}
                  className={`events-year-pill ${selectedYear === 'All' ? 'active' : ''}`}
                >
                  <Calendar size={14} />
                  <span>All Years</span>
                  <span className="events-year-pill-count">{events.length}</span>
                </button>

                {yearsWithCounts.map(({ year, count }) => (
                  <button
                    key={year}
                    type="button"
                    role="tab"
                    aria-selected={selectedYear === year}
                    onClick={() => {
                      setSelectedYear(year);
                      setSelectedCategory('All');
                    }}
                    className={`events-year-pill ${selectedYear === year ? 'active' : ''}`}
                  >
                    <span>{year}</span>
                    <span className="events-year-pill-count">{count}</span>
                  </button>
                ))}
              </div>

              <div className="dedicated-search-box events-deck-search">
                <Search size={16} className="text-slate-400 flex-shrink-0" />
                <input
                  type="text"
                  placeholder="Search events, location, chief guest..."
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

            <div className="events-control-bottom">
              <div className="events-cat-chip-list">
                <span className="events-filter-label">
                  <Filter size={13} />
                  <span>Focus:</span>
                </span>
                <button
                  type="button"
                  onClick={() => setSelectedCategory('All')}
                  className={`events-cat-chip ${selectedCategory === 'All' ? 'active' : ''}`}
                >
                  All Topics
                </button>
                {categoriesWithCounts.map(({ category, count }) => (
                  <button
                    key={category}
                    type="button"
                    onClick={() => setSelectedCategory(category)}
                    className={`events-cat-chip ${
                      selectedCategory.toLowerCase() === category.toLowerCase() ? 'active' : ''
                    }`}
                  >
                    <span>{category}</span>
                    <span className="opacity-75">({count})</span>
                  </button>
                ))}
              </div>

              <div className="flex items-center gap-2.5 flex-shrink-0">
                <span className="results-count-text">
                  Showing <strong>{filteredEvents.length}</strong> of {events.length} events
                  {selectedYear !== 'All' && ` in ${selectedYear}`}
                </span>

                {(selectedYear !== 'All' || selectedCategory !== 'All' || searchQuery) && (
                  <button
                    type="button"
                    onClick={() => {
                      setSelectedYear('All');
                      setSelectedCategory('All');
                      setSearchQuery('');
                    }}
                    className="events-reset-chip"
                    title="Reset all filters"
                  >
                    <RotateCcw size={12} />
                    <span>Reset</span>
                  </button>
                )}
              </div>
            </div>
          </div>

          {/* Events Premium Showcase: Featured Spotlight + 3-Column Bento Grid */}
          {filteredEvents.length > 0 ? (
            <div className="events-showcase-stack">
              {/* Featured Lead Event Spotlight Card */}
              {(() => {
                const lead = filteredEvents[0];
                const displayDate = formatEventDate(lead.date);
                const dateParts = getEventDateParts(lead.date);
                const statusLabel = lead.status || 'Conducted';
                const impactMetric =
                  lead.studentsImpacted ||
                  lead.beneficiaries ||
                  (lead.slotsTotal ? `${lead.slotsTotal}+ Students Benefited` : 'Rural Children Empowered');
                const leadPhotos = getEventImages(lead);
                const leadPhoto = getSafeImageUrl(
                  leadPhotos[0] || lead.image,
                  'https://images.unsplash.com/photo-1497633762265-9d179a990aa6?auto=format&fit=crop&w=1000&q=80'
                );

                return (
                  <article className="events-featured-card">
                    <div
                      className="events-featured-media"
                      onClick={() => handleSelectEvent(lead)}
                      title="Click to inspect full event details & gallery"
                    >
                      <img
                        src={leadPhoto}
                        alt={lead.title}
                        className="event-card-img"
                        loading="eager"
                        decoding="async"
                        onError={(e) => {
                          (e.currentTarget as HTMLImageElement).src =
                            'https://images.unsplash.com/photo-1497633762265-9d179a990aa6?auto=format&fit=crop&w=1000&q=80';
                        }}
                      />

                      <div className="event-date-tile" title={displayDate}>
                        <span className="date-tile-month">{dateParts.month}</span>
                        <span className="date-tile-day">{dateParts.day}</span>
                        <span className="date-tile-year">{dateParts.year}</span>
                      </div>

                      <div className="event-card-top-status">
                        <span className="events-lead-ribbon">
                          <Sparkles size={11} />
                          <span>{selectedYear === 'All' ? 'Featured Highlight' : `${selectedYear} Spotlight`}</span>
                        </span>
                        {(lead.youtubeUrl || lead.youtubeId) && (
                          <span className="event-card-video-pill" title="Event video coverage available">
                            <Play size={10} fill="currentColor" />
                            <span>Video</span>
                          </span>
                        )}
                      </div>

                      <div className={`event-photo-category-tag ${getCategoryBadgeClass(lead.category)}`}>
                        {lead.category}
                      </div>
                    </div>

                    <div className="events-featured-body">
                      <div className="flex flex-wrap items-center justify-between gap-2 mb-2">
                        <span className="meta-item location">
                          <MapPin size={14} className="text-blue-600 flex-shrink-0" />
                          <span>{lead.location}</span>
                        </span>
                        <span className="events-status-chip">
                          <CheckCircle2 size={13} className="text-emerald-600" />
                          <span>{statusLabel}</span>
                        </span>
                      </div>

                      <h2 className="events-featured-title">{lead.title}</h2>

                      <div className="event-impact-pill mb-3">
                        <GraduationCap size={15} className="text-blue-700 flex-shrink-0" />
                        <span className="impact-pill-text">{impactMetric}</span>
                      </div>

                      <p className="events-featured-desc">{lead.description}</p>

                      {lead.highlights && lead.highlights.length > 0 && (
                        <ul className="events-featured-highlights">
                          {lead.highlights.slice(0, 2).map((hl, i) => (
                            <li key={i}>
                              <CheckCircle2 size={14} className="text-blue-600 flex-shrink-0" />
                              <span>{hl}</span>
                            </li>
                          ))}
                        </ul>
                      )}

                      <div className="event-card-footer mt-auto pt-3">
                        {lead.chiefGuest ? (
                          <span className="event-card-lead" title={lead.chiefGuest}>
                            <Award size={13} className="inline mr-1 text-blue-600" />
                            {lead.chiefGuest}
                          </span>
                        ) : (
                          <span className="event-card-lead">
                            {lead.leader ? `Lead: ${lead.leader}` : 'RCE Youth Movement'}
                          </span>
                        )}

                        <div className="event-card-actions">
                          {(lead.registrationEnabled || (lead.formFields && lead.formFields.length > 0)) ? (
                            isScheduleOver(lead) || ((lead.slotsTotal || 0) > 0 && (lead.slotsBooked || 0) >= (lead.slotsTotal || 0)) ? (
                              <button
                                type="button"
                                disabled
                                className="btn-event-form-closed"
                              >
                                <Lock size={12} />
                                <span>{isScheduleOver(lead) ? 'Closed' : 'Full'}</span>
                              </button>
                            ) : (
                              <button
                                type="button"
                                onClick={(e) => {
                                  e.stopPropagation();
                                  setRegisteringEvent(lead);
                                }}
                                className="btn-event-form"
                              >
                                <ClipboardCheck size={13} />
                                <span>Register Now</span>
                              </button>
                            )
                          ) : (
                            lead.formUrl && lead.formUrl.trim() && !isScheduleOver(lead) && (
                              <a
                                href={lead.formUrl}
                                target="_blank"
                                rel="noopener noreferrer"
                                className="btn-event-form"
                                onClick={(e) => e.stopPropagation()}
                              >
                                <FileText size={13} />
                                <span>Online Form</span>
                              </a>
                            )
                          )}
                          <button
                            type="button"
                            onClick={() => handleSelectEvent(lead)}
                            className="btn-primary text-sm px-4 py-2"
                          >
                            <span>Explore Highlights</span>
                            <ArrowRight size={15} />
                          </button>
                        </div>
                      </div>
                    </div>
                  </article>
                );
              })()}

              {/* 3-Column Bento Grid for Remaining Events */}
              {filteredEvents.length > 1 && (
                <div className="events-bento-grid">
                  {filteredEvents.slice(1).map((ev, index) => {
                const displayDate = formatEventDate(ev.date);
                const dateParts = getEventDateParts(ev.date);
                const statusLabel = ev.status || 'Conducted';
                const impactMetric =
                  ev.studentsImpacted ||
                  ev.beneficiaries ||
                  (ev.slotsTotal ? `${ev.slotsTotal}+ Students Benefited` : 'Rural Children Empowered');

                const eventPhotos = getEventImages(ev);
                const defaultPhoto = getSafeImageUrl(
                  eventPhotos[0] || ev.image,
                  'https://images.unsplash.com/photo-1497633762265-9d179a990aa6?auto=format&fit=crop&w=800&q=80'
                );

                    return (
                      <article key={ev.id} className="event-bento-card card-hover">
                        <div
                          className="event-bento-media"
                          onClick={() => handleSelectEvent(ev)}
                          title="Click to view details & all photographs"
                        >
                          <img
                            src={defaultPhoto}
                            alt={ev.title}
                            className="event-card-img"
                            loading={index < 3 ? 'eager' : 'lazy'}
                            decoding="async"
                            crossOrigin="anonymous"
                            referrerPolicy="no-referrer"
                            onError={(e) => {
                              (e.currentTarget as HTMLImageElement).src =
                                'https://images.unsplash.com/photo-1497633762265-9d179a990aa6?auto=format&fit=crop&w=800&q=80';
                            }}
                          />

                          <div className="event-date-tile" title={displayDate}>
                            <span className="date-tile-month">{dateParts.month}</span>
                            <span className="date-tile-day">{dateParts.day}</span>
                            <span className="date-tile-year">{dateParts.year}</span>
                          </div>

                          <div className="event-card-top-status">
                            {(ev.youtubeUrl || ev.youtubeId) && (
                              <span className="event-card-video-pill" title="Event video coverage available">
                                <Play size={10} fill="currentColor" />
                                <span>Video</span>
                              </span>
                            )}
                            {ev.formUrl && ev.formUrl.trim() ? (
                              isScheduleOver(ev) ? (
                                <span
                                  className="event-card-form-closed-badge"
                                  title="Event schedule is completed"
                                >
                                  <Lock size={11} className="inline mr-1" />
                                  Form Closed
                                </span>
                              ) : (
                                <span className="event-card-form-badge">
                                  <FileText size={12} className="inline mr-1" />
                                  Form Open
                                </span>
                              )
                            ) : (
                              <span className="event-card-status-badge">
                                <CheckCircle2 size={13} className="inline mr-1 text-emerald-400" />
                                {statusLabel}
                              </span>
                            )}
                          </div>

                          <div className={`event-photo-category-tag ${getCategoryBadgeClass(ev.category)}`}>
                            {ev.category}
                          </div>

                          {eventPhotos.length > 1 && (
                            <div className="event-photo-count-pill" title={`${eventPhotos.length} photographs from this drive`}>
                              <Images size={12} />
                              <span>{eventPhotos.length} Photos</span>
                            </div>
                          )}
                        </div>

                        <div className="event-bento-body">
                          <div className="event-card-meta">
                            <span className="meta-item location">
                              <MapPin size={13} className="text-blue-600 flex-shrink-0" />
                              <span className="line-clamp-1">{ev.location}</span>
                            </span>
                          </div>

                          <h3 className="event-bento-title">{ev.title}</h3>

                          <div className="event-impact-pill">
                            <GraduationCap size={14} className="text-blue-700 flex-shrink-0" />
                            <span className="impact-pill-text">{impactMetric}</span>
                          </div>

                          <p className="event-bento-desc">{ev.description}</p>

                          <div className="event-card-footer">
                            {ev.chiefGuest ? (
                              <span className="event-card-lead truncate max-w-[160px]" title={ev.chiefGuest}>
                                <Award size={13} className="inline mr-1 text-blue-600" />
                                {ev.chiefGuest}
                              </span>
                            ) : (
                              <span className="event-card-lead">
                                {ev.leader ? `Lead: ${ev.leader}` : 'RCE Youth Movement'}
                              </span>
                            )}

                            <div className="event-card-actions">
                              {(ev.registrationEnabled || (ev.formFields && ev.formFields.length > 0)) ? (
                                isScheduleOver(ev) || ((ev.slotsTotal || 0) > 0 && (ev.slotsBooked || 0) >= (ev.slotsTotal || 0)) ? (
                                  <button
                                    type="button"
                                    disabled
                                    className="btn-event-form-closed"
                                    title="Registration closed"
                                  >
                                    <Lock size={12} />
                                    <span>{isScheduleOver(ev) ? 'Closed' : 'Full'}</span>
                                  </button>
                                ) : (
                                  <button
                                    type="button"
                                    onClick={(e) => {
                                      e.stopPropagation();
                                      setRegisteringEvent(ev);
                                    }}
                                    className="btn-event-form"
                                  >
                                    <ClipboardCheck size={13} />
                                    <span>Register Now</span>
                                  </button>
                                )
                              ) : (
                                ev.formUrl && ev.formUrl.trim() && (
                                  isScheduleOver(ev) ? (
                                    <button
                                      type="button"
                                      disabled
                                      className="btn-event-form-closed"
                                      title="Registration closed"
                                    >
                                      <Lock size={12} />
                                      <span>Closed</span>
                                    </button>
                                  ) : (
                                    <a
                                      href={ev.formUrl}
                                      target="_blank"
                                      rel="noopener noreferrer"
                                      className="btn-event-form"
                                      onClick={(e) => e.stopPropagation()}
                                    >
                                      <FileText size={13} />
                                      <span>Online Form</span>
                                    </a>
                                  )
                                )
                              )}

                              <button
                                type="button"
                                onClick={() => handleSelectEvent(ev)}
                                className="btn-event-view"
                              >
                                <span>Highlights</span>
                                <ArrowRight size={14} />
                              </button>
                            </div>
                          </div>
                        </div>
                      </article>
                    );
                  })}
                </div>
              )}
            </div>
          ) : (
            <div className="empty-state-card text-center py-16">
              <BookOpen size={44} className="mx-auto text-blue-600 mb-3 opacity-60" />
              <h3 className="text-lg font-bold text-slate-900 mb-1">No Events Found</h3>
              <p className="text-sm text-slate-600 max-w-md mx-auto mb-4">
                We couldn&apos;t find any events for the selected year or search keywords.
              </p>
              <button
                type="button"
                onClick={() => {
                  setSelectedYear('All');
                  setSelectedCategory('All');
                  setSearchQuery('');
                }}
                className="btn-primary text-sm px-5 py-2.5"
              >
                Show All Years &amp; Events
              </button>
            </div>
          )}

          {/* Bottom Collaboration CTA Banner */}
          <div className="event-school-collab-banner events-collab-fluid mt-12">
            <div className="collab-banner-content">
              <div className="collab-icon-box">
                <School size={28} />
              </div>
              <div className="collab-text">
                <h3>Request an Educational Conclave for Your School or College</h3>
                <p>
                  Right Club for Education (₹5 Paadasaalai) conducts free student motivation sessions, career
                  guidance summits, and science exhibitions for government and rural matriculation institutions.
                </p>
              </div>
              <button
                type="button"
                onClick={() => onOpenJoin('Educational Program Collaboration / School Request')}
                className="btn-primary btn-collaborate"
              >
                <span>Request Program</span>
                <ArrowRight size={16} />
              </button>
            </div>
          </div>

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

      {/* ==============================================================
          FULL EVENT DETAILS MODAL / ADVANCED IMPACT DOSSIER
         ============================================================== */}
      {selectedEvent && (
        <div
          className="modal-overlay event-details-modal-overlay"
          onClick={() => setSelectedEvent(null)}
          role="dialog"
          aria-modal="true"
        >
          <div ref={modalContainerRef} className="modal-container event-details-modal" onClick={(e) => e.stopPropagation()}>
            {/* Floating Close Button */}
            <button
              type="button"
              className="event-modal-close-pill"
              onClick={() => setSelectedEvent(null)}
              aria-label="Close dialog"
            >
              <X size={18} />
            </button>

            {/* Modal Image Banner with Multi-Photo Carousel */}
            {(() => {
              const selectedEventPhotos = selectedEvent ? getEventImages(selectedEvent) : [];
              return (
                <>
                  <div className="event-modal-media relative group">
                    <img
                      src={getSafeImageUrl(
                        selectedEventPhotos[modalPhotoIndex] || selectedEvent.image,
                        'https://images.unsplash.com/photo-1497633762265-9d179a990aa6?auto=format&fit=crop&w=1200&q=80'
                      )}
                      alt={selectedEvent.title}
                      className="event-modal-img cursor-pointer"
                      crossOrigin="anonymous"
                      referrerPolicy="no-referrer"
                      onClick={() => setLightboxPhoto(selectedEventPhotos[modalPhotoIndex] || selectedEvent.image || '')}
                      title="Click to view full screen"
                      onError={(e) => {
                        (e.currentTarget as HTMLImageElement).src =
                          'https://images.unsplash.com/photo-1497633762265-9d179a990aa6?auto=format&fit=crop&w=1200&q=80';
                      }}
                    />

                    {/* Carousel Navigation Arrows */}
                    {selectedEventPhotos.length > 1 && (
                      <>
                        <button
                          type="button"
                          onClick={(e) => {
                            e.stopPropagation();
                            setModalPhotoIndex((prev) => (prev > 0 ? prev - 1 : selectedEventPhotos.length - 1));
                          }}
                          className="event-modal-nav-btn prev"
                          title="Previous photo"
                        >
                          <ChevronLeft size={20} />
                        </button>
                        <button
                          type="button"
                          onClick={(e) => {
                            e.stopPropagation();
                            setModalPhotoIndex((prev) => (prev < selectedEventPhotos.length - 1 ? prev + 1 : 0));
                          }}
                          className="event-modal-nav-btn next"
                          title="Next photo"
                        >
                          <ChevronRight size={20} />
                        </button>
                        <div className="event-modal-photo-counter">
                          <Camera size={13} />
                          <span>{modalPhotoIndex + 1} / {selectedEventPhotos.length}</span>
                        </div>
                      </>
                    )}

                    <div className="event-modal-img-overlay">
                      <div className="event-modal-badge-group">
                        <span className="event-modal-cat-pill">
                          {selectedEvent.category || 'General Cause'}
                        </span>
                        <span className="event-modal-status-pill">
                          <span className="status-pulse-dot"></span>
                          <span>{selectedEvent.status || 'Conducted & Honored'}</span>
                        </span>
                      </div>
                    </div>
                  </div>

                  </>
              );
            })()}

            {/* Modal Body */}
            <div className="event-modal-body">
              {/* Meta Grid (4 Interactive Metric Cards) */}
              <div className="event-modal-meta-grid">
                <div className="modal-meta-card meta-card-date">
                  <div className="meta-icon-bubble">
                    <Calendar size={18} />
                  </div>
                  <div className="meta-info">
                    <span className="meta-card-label">Conclave Date</span>
                    <strong className="meta-card-value">{formatEventDate(selectedEvent.date)}</strong>
                  </div>
                </div>

                <div className="modal-meta-card meta-card-time">
                  <div className="meta-icon-bubble">
                    <Clock size={18} />
                  </div>
                  <div className="meta-info">
                    <span className="meta-card-label">Timing</span>
                    <strong className="meta-card-value">{selectedEvent.time || '10:00 AM - 01:00 PM'}</strong>
                  </div>
                </div>

                <div className="modal-meta-card meta-card-venue">
                  <div className="meta-icon-bubble">
                    <MapPin size={18} />
                  </div>
                  <div className="meta-info">
                    <span className="meta-card-label">Venue / Location</span>
                    <strong className="meta-card-value" title={selectedEvent.location || 'Tamil Nadu'}>
                      {selectedEvent.location || 'Tamil Nadu'}
                    </strong>
                  </div>
                </div>

                <div className="modal-meta-card meta-card-reach">
                  <div className="meta-icon-bubble">
                    <GraduationCap size={18} />
                  </div>
                  <div className="meta-info">
                    <span className="meta-card-label">Community Reach</span>
                    <strong className="meta-card-value text-emerald-800">
                      {selectedEvent.studentsImpacted || selectedEvent.beneficiaries || '1,200+ Students Benefited'}
                    </strong>
                  </div>
                </div>
              </div>

              {/* Title Section */}
              <div className="event-modal-header-section">
                <div className="modal-pre-title-tag">
                  <span className="dot-indicator"></span>
                  <span>RCE OFFICIAL CONCLAVE DOSSIER</span>
                </div>
                <h2 className="event-modal-title">{selectedEvent.title}</h2>
                <div className="event-modal-title-divider"></div>
              </div>

              {/* Dignitaries & Leadership Cards */}
              {(selectedEvent.chiefGuest || selectedEvent.leader) && (
                <div className="event-modal-dignitaries-grid">
                  {selectedEvent.leader && (
                    <div className="luxury-dignitary-card conclave-leader">
                      <div className="dignitary-avatar-wrap">
                        <Users size={20} className="text-emerald-700" />
                      </div>
                      <div className="dignitary-details">
                        <span className="dignitary-role-badge">CONCLAVE LEADERSHIP & EXECUTION</span>
                        <strong className="dignitary-full-name">{selectedEvent.leader}</strong>
                      </div>
                    </div>
                  )}
                  {selectedEvent.chiefGuest && (
                    <div className="luxury-dignitary-card chief-guest">
                      <div className="dignitary-avatar-wrap">
                        <Award size={20} className="text-blue-700" />
                      </div>
                      <div className="dignitary-details">
                        <span className="dignitary-role-badge">HONORED CHIEF GUEST / DIGNITARY</span>
                        <strong className="dignitary-full-name">{selectedEvent.chiefGuest}</strong>
                      </div>
                    </div>
                  )}
                </div>
              )}

              {/* Online Form Banner if Schedule is Over */}
              {selectedEvent.formUrl && isScheduleOver(selectedEvent) && (
                <div className="event-form-completed-alert">
                  <div className="flex items-center gap-2 font-bold text-slate-800 text-sm">
                    <Lock size={16} className="text-slate-500" />
                    <span>Registration Form is Closed (பதிவு நிறைவடைந்தது)</span>
                  </div>
                  <p className="text-xs text-slate-600 mt-1">
                    This conclave / drive was successfully conducted on {formatEventDate(selectedEvent.date)}.
                    Online applications and registrations for this drive are now concluded.
                  </p>
                </div>
              )}

              {/* Online Form Banner if Form is Open */}
              {selectedEvent.formUrl && !isScheduleOver(selectedEvent) && (
                <div className="event-form-open-card">
                  <div className="flex items-center gap-3">
                    <div className="form-icon-circle">
                      <FileText size={20} className="text-emerald-800" />
                    </div>
                    <div>
                      <h4 className="font-bold text-slate-900 text-sm">Online Participant Registration Open</h4>
                      <p className="text-xs text-slate-600">
                        Submit student names, school category, or competition entries directly via the official portal.
                      </p>
                    </div>
                  </div>
                  <a
                    href={selectedEvent.formUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="btn-primary text-sm py-2 px-5 whitespace-nowrap bg-emerald-700 hover:bg-emerald-800 text-white flex items-center gap-2 rounded-lg"
                  >
                    <span>Fill Form / படிவம் நிரப்ப</span>
                    <ExternalLink size={14} />
                  </a>
                </div>
              )}

              {/* Conclave Description */}
              <div className="event-modal-desc-container">
                <div className="modal-section-headline">
                  <div className="section-icon-pill">
                    <BookOpen size={16} />
                  </div>
                  <h4>About This Conclave & Impact</h4>
                </div>
                <div className="modal-editorial-body">
                  <p>{selectedEvent.description}</p>
                </div>
              </div>

              {/* Highlights & Achievements */}
              {selectedEvent.highlights && selectedEvent.highlights.length > 0 && (
                <div className="event-modal-highlights-container">
                  <div className="highlights-header-bar">
                    <div className="flex items-center gap-2.5">
                      <div className="highlights-sparkle-pill">
                        <Sparkles size={16} />
                      </div>
                      <h4 className="highlights-title">Conclave Highlights & Milestone Outcomes</h4>
                    </div>
                    <span className="highlights-count-badge">
                      {selectedEvent.highlights.length} Milestones
                    </span>
                  </div>
                  <div className="highlights-interactive-list">
                    {selectedEvent.highlights.map((hl, i) => (
                      <div key={i} className="highlight-pill-row">
                        <div className="highlight-check-icon">
                          <CheckCircle2 size={16} />
                        </div>
                        <span className="highlight-text">{hl}</span>
                      </div>
                    ))}
                  </div>
                </div>
              )}

              {/* YouTube Video Coverage Section */}
              {(() => {
                const yId = selectedEvent.youtubeId || (selectedEvent.youtubeUrl ? extractYouTubeId(selectedEvent.youtubeUrl) : '');
                if (!yId) return null;
                return (
                  <div className="event-modal-video-section mt-6 pt-5 border-t border-blue-200/50">
                    <div className="highlights-header-bar mb-3">
                      <div className="flex items-center gap-2.5">
                        <div className="highlights-sparkle-pill bg-red-100 text-red-600 border border-red-200">
                          <Video size={16} />
                        </div>
                        <h4 className="highlights-title">Event Video Coverage & Highlights</h4>
                      </div>
                      <a
                        href={selectedEvent.youtubeUrl || `https://www.youtube.com/watch?v=${yId}`}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="text-xs font-bold text-red-600 hover:text-red-700 flex items-center gap-1 hover:underline"
                        title="Open on YouTube in new tab"
                      >
                        <span>Watch on YouTube</span>
                        <ExternalLink size={12} />
                      </a>
                    </div>
                    <div className="event-video-frame-wrap">
                      <iframe
                        src={`https://www.youtube-nocookie.com/embed/${yId}?rel=0`}
                        title={`Video coverage: ${selectedEvent.title}`}
                        allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
                        allowFullScreen
                        loading="lazy"
                      ></iframe>
                    </div>
                  </div>
                );
              })()}

              {/* Event Photo Gallery Grid (Only shown when multiple photos exist) */}
              {(() => {
                const galleryPhotos = selectedEvent ? getEventImages(selectedEvent) : [];
                if (galleryPhotos.length <= 1) return null;
                return (
                  <div className="event-modal-gallery-container mt-6 pt-5 border-t border-blue-200/50">
                    <div className="highlights-header-bar mb-3">
                      <div className="flex items-center gap-2.5">
                        <div className="highlights-sparkle-pill">
                          <Camera size={16} />
                        </div>
                        <h4 className="highlights-title">Event Moments & Photo Gallery ({galleryPhotos.length} {galleryPhotos.length === 1 ? 'Photo' : 'Photos'})</h4>
                      </div>
                      <span className="highlights-count-badge">
                        Click photo to enlarge
                      </span>
                    </div>
                    <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 gap-2.5">
                      {galleryPhotos.map((photoUrl, pIdx) => (
                        <div
                          key={pIdx}
                          onClick={() => {
                            setModalPhotoIndex(pIdx);
                            setLightboxPhoto(photoUrl);
                          }}
                          className={`relative rounded-xl overflow-hidden cursor-pointer group aspect-[4/3] bg-slate-100 border transition-all ${
                            pIdx === modalPhotoIndex ? 'ring-2 ring-blue-600 border-blue-600 shadow-md' : 'border-slate-200 hover:border-blue-400'
                          }`}
                          title="Click to view full photo"
                        >
                          <img
                            src={getSafeImageUrl(photoUrl)}
                            alt={`Event Moment ${pIdx + 1}`}
                            className="w-full h-full object-cover group-hover:scale-110 transition-transform duration-500"
                            loading={pIdx < 8 ? 'eager' : 'lazy'}
                            decoding="async"
                            crossOrigin="anonymous"
                            referrerPolicy="no-referrer"
                          />
                          <div className="absolute inset-0 bg-black/40 opacity-0 group-hover:opacity-100 transition-opacity flex items-center justify-center text-white">
                            <ZoomIn size={20} />
                          </div>
                          <span className="absolute bottom-1 right-1 bg-black/60 text-white text-[10px] px-1.5 py-0.5 rounded font-mono">
                            #{pIdx + 1}
                          </span>
                        </div>
                      ))}
                    </div>
                  </div>
                );
              })()}

              {/* Footer Actions */}
              <div className="event-modal-floating-footer">
                <button
                  type="button"
                  onClick={() => setSelectedEvent(null)}
                  className="btn-modal-dismiss btn-modal-dismiss-icon"
                  title="Close Dossier"
                  aria-label="Close Dossier"
                >
                  <X size={18} />
                </button>
                {(selectedEvent.registrationEnabled || (selectedEvent.formFields && selectedEvent.formFields.length > 0)) &&
                !isScheduleOver(selectedEvent) &&
                !((selectedEvent.slotsTotal || 0) > 0 && (selectedEvent.slotsBooked || 0) >= (selectedEvent.slotsTotal || 0)) ? (
                  <button
                    type="button"
                    onClick={() => {
                      const target = selectedEvent;
                      setSelectedEvent(null);
                      setRegisteringEvent(target);
                    }}
                    className="btn-modal-connect"
                  >
                    <ClipboardCheck size={16} />
                    <span>Register Now for This Event</span>
                  </button>
                ) : (
                  <button
                    type="button"
                    onClick={() => {
                      const title = selectedEvent.title;
                      setSelectedEvent(null);
                      onOpenJoin(`Regarding Conclave: ${title}`);
                    }}
                    className="btn-modal-connect"
                  >
                    <span>Connect Regarding This Initiative</span>
                    <ExternalLink size={16} />
                  </button>
                )}
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Lightbox Fullscreen Viewer */}
      {lightboxPhoto && (
        <div
          className="lightbox-overlay"
          onClick={() => setLightboxPhoto(null)}
        >
          <div className="lightbox-content" onClick={(e) => e.stopPropagation()}>
            <button
              type="button"
              className="lightbox-close"
              onClick={() => setLightboxPhoto(null)}
              title="Close full view"
            >
              <X size={22} />
            </button>
            <img
              src={getSafeImageUrl(lightboxPhoto)}
              alt="Enlarged event moment"
              className="lightbox-img"
              crossOrigin="anonymous"
              referrerPolicy="no-referrer"
            />
          </div>
        </div>
      )}
      {/* In-Website Dynamic Event Registration Modal */}
      <EventRegisterModal
        event={registeringEvent}
        onClose={() => setRegisteringEvent(null)}
        onSuccessRegistered={onRegistrationSuccess}
      />
    </div>
  );
};
