import React, { useState, useEffect, useMemo, useRef } from 'react';
import { createPortal } from 'react-dom';
import {
  Calendar,
  ChevronLeft,
  ChevronRight,
  MapPin,
  Clock,
  Award,
  Users,
  X,
  Repeat,
  FileText,
  ArrowLeft,
  ArrowRight,
} from 'lucide-react';
import type { MonthlyEventItem } from '../services/api';
import { getSafeImageUrl } from '../services/api';

interface MonthlyEventsCarouselProps {
  items: MonthlyEventItem[];
}

const ALL_MONTHS = [
  { name: 'January', short: 'JAN', num: '01' },
  { name: 'February', short: 'FEB', num: '02' },
  { name: 'March', short: 'MAR', num: '03' },
  { name: 'April', short: 'APR', num: '04' },
  { name: 'May', short: 'MAY', num: '05' },
  { name: 'June', short: 'JUN', num: '06' },
  { name: 'July', short: 'JUL', num: '07' },
  { name: 'August', short: 'AUG', num: '08' },
  { name: 'September', short: 'SEP', num: '09' },
  { name: 'October', short: 'OCT', num: '10' },
  { name: 'November', short: 'NOV', num: '11' },
  { name: 'December', short: 'DEC', num: '12' },
];

export const MonthlyEventsCarousel: React.FC<MonthlyEventsCarouselProps> = ({ items }) => {
  const [activeMonth, setActiveMonth] = useState<string | null>(null);
  const [selectedEvent, setSelectedEvent] = useState<MonthlyEventItem | null>(null);
  const [isPaused, setIsPaused] = useState(false);
  const trackRef = useRef<HTMLDivElement | null>(null);

  // Group all recurring events by canonical month name across all 12 months
  const eventsByMonth = useMemo(() => {
    const map = new Map<string, MonthlyEventItem[]>();
    ALL_MONTHS.forEach((m) => map.set(m.name, []));

    (items || []).forEach((item) => {
      const raw = (item.month || '').trim().toLowerCase();
      const matched = ALL_MONTHS.find(
        (m) => m.name.toLowerCase() === raw || m.short.toLowerCase() === raw
      );
      if (matched) {
        map.get(matched.name)!.push(item);
      }
    });
    return map;
  }, [items]);

  const activeMonthEvents = useMemo(() => {
    if (!activeMonth) return [];
    return eventsByMonth.get(activeMonth) || [];
  }, [activeMonth, eventsByMonth]);

  const activeMonthIdx = useMemo(() => {
    if (!activeMonth) return -1;
    return ALL_MONTHS.findIndex((m) => m.name === activeMonth);
  }, [activeMonth]);

  const selectedEventIdx = useMemo(() => {
    if (!selectedEvent) return -1;
    return activeMonthEvents.findIndex((e) => e.id === selectedEvent.id);
  }, [selectedEvent, activeMonthEvents]);

  const closeAll = () => {
    setSelectedEvent(null);
    setActiveMonth(null);
  };

  // Smooth continuous 60fps horizontal side-scroll across all 12 months (pauses on hover or modal open)
  useEffect(() => {
    const trackEl = trackRef.current;
    if (!trackEl) return;

    let rafId = 0;
    let lastTime = performance.now();
    let offset = 0;
    const speedPxPerSec = 42;

    const tick = (now: number) => {
      const dt = Math.min(0.05, Math.max(0, (now - lastTime) / 1000));
      lastTime = now;

      if (!isPaused && activeMonth === null && selectedEvent === null) {
        const halfWidth = trackEl.scrollWidth / 2;
        if (halfWidth > 0) {
          offset = (offset + speedPxPerSec * dt) % halfWidth;
          trackEl.style.transform = `translate3d(-${offset.toFixed(2)}px, 0, 0)`;
        }
      }
      rafId = window.requestAnimationFrame(tick);
    };

    rafId = window.requestAnimationFrame(tick);
    return () => window.cancelAnimationFrame(rafId);
  }, [isPaused, activeMonth, selectedEvent]);

  // Keyboard navigation & scroll lock when month list or detail modal is open
  useEffect(() => {
    const isOpen = activeMonth !== null || selectedEvent !== null;

    const handleKeyDown = (e: KeyboardEvent) => {
      if (!isOpen) return;
      if (e.key === 'Escape') {
        if (selectedEvent) {
          setSelectedEvent(null);
        } else {
          setActiveMonth(null);
        }
      } else if (selectedEvent && activeMonthEvents.length > 1) {
        if (e.key === 'ArrowRight') {
          const next = (selectedEventIdx + 1) % activeMonthEvents.length;
          setSelectedEvent(activeMonthEvents[next]);
        } else if (e.key === 'ArrowLeft') {
          const prev = (selectedEventIdx - 1 + activeMonthEvents.length) % activeMonthEvents.length;
          setSelectedEvent(activeMonthEvents[prev]);
        }
      }
    };

    if (isOpen) {
      document.body.style.overflow = 'hidden';
      window.addEventListener('keydown', handleKeyDown);
    } else {
      document.body.style.overflow = '';
    }
    return () => {
      document.body.style.overflow = '';
      window.removeEventListener('keydown', handleKeyDown);
    };
  }, [activeMonth, selectedEvent, activeMonthEvents, selectedEventIdx]);

  const stepMonth = (dir: -1 | 1) => {
    if (activeMonthIdx === -1) return;
    const nextIdx = (activeMonthIdx + dir + ALL_MONTHS.length) % ALL_MONTHS.length;
    setSelectedEvent(null);
    setActiveMonth(ALL_MONTHS[nextIdx].name);
  };

  const openMonthList = (monthName: string) => {
    setSelectedEvent(null);
    setActiveMonth(monthName);
  };

  return (
    <section
      id="monthly-carousel"
      className="monthly-marquee-section"
      aria-label="Monthly Calendar Events Carousel"
    >
      <div className="container">
        {/* VIP-Strip Style Header Pill + Horizontal Hairline */}
        <div className="monthly-strip-header-row">
          <div className="hero-vip-badge-pill monthly-strip-badge">
            <Calendar size={14} className="text-blue-600 flex-shrink-0" />
            <span>Monthly Calendar Events</span>
          </div>
          <div className="monthly-strip-hairline" aria-hidden="true" />
          <span className="monthly-strip-hint">
            All 12 Months • Click any month to view its events
          </span>
        </div>

        {/* Continuous Horizontal Side-Scrolling 12-Month Strip (Old Carousel CSS) */}
        <div
          className="monthly-marquee-viewport"
          onMouseEnter={() => setIsPaused(true)}
          onMouseLeave={() => setIsPaused(false)}
        >
          <div ref={trackRef} className="monthly-marquee-track">
            {[...ALL_MONTHS, ...ALL_MONTHS].map((month, idx) => {
              const monthItems = eventsByMonth.get(month.name) || [];
              const count = monthItems.length;
              const monthIndex = ALL_MONTHS.findIndex((m) => m.name === month.name);
              const isCurrent = monthIndex === new Date().getMonth();
              const captionText =
                count > 0
                  ? monthItems[0].title
                  : `${month.name} Monthly Schedule`;
              const posterVariant = `poster-${(monthIndex % 6) + 1}`;

              return (
                <button
                  key={`${month.name}-${idx}`}
                  type="button"
                  className={`monthly-marquee-card monthly-poster-card ${posterVariant} ${isCurrent ? 'is-current-month' : ''}`}
                  onClick={() => openMonthList(month.name)}
                  title={`Click to view ${month.name} events (${count})`}
                  aria-label={`View ${month.name} events (${count})`}
                >
                  {/* Custom Geometric & Wave SVG Poster Artwork */}
                  <svg
                    className="monthly-poster-svg"
                    viewBox="0 0 280 185"
                    fill="none"
                    preserveAspectRatio="xMidYMid slice"
                    aria-hidden="true"
                  >
                    <circle cx="235" cy="28" r="76" fill="rgba(255,255,255,0.10)" />
                    <circle cx="235" cy="28" r="46" stroke="rgba(255,255,255,0.22)" strokeWidth="1.5" strokeDasharray="4 4" />
                    <path
                      d="M-10 132 C 55 96, 130 162, 210 118 C 245 98, 270 105, 295 118 L 295 195 L -10 195 Z"
                      fill="rgba(255,255,255,0.10)"
                    />
                    <path
                      d="M-10 152 C 70 120, 145 178, 295 130"
                      stroke="rgba(255,255,255,0.28)"
                      strokeWidth="1.5"
                    />
                    <circle cx="48" cy="54" r="3" fill="rgba(255,255,255,0.45)" />
                    <circle cx="152" cy="36" r="2" fill="rgba(255,255,255,0.35)" />
                    <circle cx="195" cy="76" r="2.5" fill="rgba(255,255,255,0.40)" />
                  </svg>

                  <span className="monthly-poster-big-month" aria-hidden="true">
                    {month.num}
                  </span>

                  <div className="monthly-marquee-top">
                    <span className="monthly-month-badge">
                      <Calendar size={12} />
                      <span>{month.name}</span>
                    </span>
                    <span className={`monthly-poster-count ${count > 0 ? 'has-items' : ''}`}>
                      {count === 0 ? 'Open' : `${count} ${count === 1 ? 'Event' : 'Events'}`}
                    </span>
                  </div>

                  <div className="monthly-poster-glass-footer">
                    <h3 className="monthly-marquee-title">{captionText}</h3>
                    <span className="monthly-poster-subline">
                      {count > 0 ? 'Tap to view event list' : 'Tap to explore month'}
                      <ArrowRight size={11} />
                    </span>
                  </div>
                </button>
              );
            })}
          </div>
        </div>

        {/* Clickable 12-Month Quick-Open Strip */}
        <div className="monthly-jump-bar mt-2">
          {ALL_MONTHS.map((month) => {
            const count = (eventsByMonth.get(month.name) || []).length;
            return (
              <button
                key={`jump-${month.name}`}
                type="button"
                onClick={() => openMonthList(month.name)}
                className={`monthly-jump-pill ${activeMonth === month.name ? 'active' : ''}`}
                title={`${month.name} (${count} ${count === 1 ? 'event' : 'events'})`}
              >
                <Calendar size={12} />
                <span>{month.name}</span>
              </button>
            );
          })}
        </div>
      </div>

      {/* LEVEL 2 MODAL: Month's Events List */}
      {activeMonth &&
        !selectedEvent &&
        typeof document !== 'undefined' &&
        createPortal(
          <div
            className="modal-overlay event-details-modal-overlay"
            onClick={closeAll}
            role="dialog"
            aria-modal="true"
            aria-label={`${activeMonth} Events List`}
          >
            <div
              className="monthly-list-modal"
              onClick={(e) => e.stopPropagation()}
            >
              {/* Header */}
              <div className="monthly-list-header">
                <div className="monthly-list-header-top">
                  <span className="monthly-list-kicker">
                    <Calendar size={13} />
                    <span>RCE MONTHLY CALENDAR • {activeMonth.toUpperCase()}</span>
                  </span>
                  <button
                    type="button"
                    onClick={closeAll}
                    className="event-reg-close"
                    aria-label="Close month events modal"
                  >
                    <X size={18} />
                  </button>
                </div>

                <div className="monthly-list-title-row">
                  <div>
                    <h3 className="monthly-list-title">{activeMonth} Events</h3>
                    <p className="monthly-list-sub">
                      {activeMonthEvents.length > 0
                        ? `Select an event below to inspect full details & VIP dignitaries`
                        : `No monthly recurring events listed for ${activeMonth} yet`}
                    </p>
                  </div>

                  <div className="monthly-list-month-nav">
                    <button
                      type="button"
                      onClick={() => stepMonth(-1)}
                      className="monthly-month-nav-btn"
                      title="Previous month"
                      aria-label="Previous month"
                    >
                      <ChevronLeft size={16} />
                    </button>
                    <button
                      type="button"
                      onClick={() => stepMonth(1)}
                      className="monthly-month-nav-btn"
                      title="Next month"
                      aria-label="Next month"
                    >
                      <ChevronRight size={16} />
                    </button>
                  </div>
                </div>
              </div>

              {/* Events List Body */}
              <div className="monthly-list-body">
                {activeMonthEvents.length === 0 ? (
                  <div className="monthly-list-empty">
                    <Calendar size={36} className="text-blue-400" />
                    <h4>No Events in {activeMonth}</h4>
                    <p>
                      Use the arrows above to browse other months, or add events for {activeMonth} from the Admin Panel.
                    </p>
                  </div>
                ) : (
                  <div className="monthly-list-stack">
                    {activeMonthEvents.map((ev) => (
                      <button
                        key={ev.id}
                        type="button"
                        onClick={() => setSelectedEvent(ev)}
                        className="monthly-list-item-card"
                      >
                        <div className="monthly-list-thumb-wrap">
                          <img
                            src={getSafeImageUrl(ev.image)}
                            alt={ev.title}
                            className="monthly-list-thumb"
                          />
                        </div>

                        <div className="monthly-list-item-info">
                          <div className="monthly-list-item-tags">
                            <span className="monthly-list-cat-pill">
                              {ev.category || 'Community Service'}
                            </span>
                            {ev.schedule && (
                              <span className="monthly-list-sched">
                                <Clock size={12} />
                                <span>{ev.schedule}</span>
                              </span>
                            )}
                          </div>

                          <h4 className="monthly-list-item-title">{ev.title}</h4>

                          <div className="monthly-list-item-meta">
                            {ev.location && (
                              <span>
                                <MapPin size={12} /> {ev.location}
                              </span>
                            )}
                            {ev.chiefGuest && (
                              <span className="monthly-list-vip">
                                <Award size={12} /> VIP: {ev.chiefGuest}
                              </span>
                            )}
                          </div>
                        </div>

                        <div className="monthly-list-arrow">
                          <span>Details</span>
                          <ArrowRight size={15} />
                        </div>
                      </button>
                    ))}
                  </div>
                )}
              </div>
            </div>
          </div>,
          document.body
        )}

      {/* LEVEL 3 MODAL: Selected Event Full Details & VIP Guests */}
      {selectedEvent &&
        typeof document !== 'undefined' &&
        createPortal(
          <div
            className="modal-overlay event-details-modal-overlay"
            onClick={closeAll}
            role="dialog"
            aria-modal="true"
            aria-label={`${selectedEvent.month} Monthly Event Details`}
          >
            <div
              className="modal-container event-details-modal"
              onClick={(e) => e.stopPropagation()}
            >
              {/* Floating Close Button */}
              <button
                type="button"
                onClick={closeAll}
                className="event-modal-close-floating"
                aria-label="Close monthly event modal"
              >
                <X size={18} />
              </button>

              {/* Banner Photo with Category Overlay + Prev/Next Controls */}
              <div className="event-modal-media relative group">
                <img
                  src={getSafeImageUrl(selectedEvent.image)}
                  alt={selectedEvent.title}
                  className="event-modal-img"
                  referrerPolicy="no-referrer"
                />

                {activeMonthEvents.length > 1 && (
                  <>
                    <button
                      type="button"
                      className="event-modal-nav-btn prev"
                      onClick={() => {
                        const prev =
                          (selectedEventIdx - 1 + activeMonthEvents.length) %
                          activeMonthEvents.length;
                        setSelectedEvent(activeMonthEvents[prev]);
                      }}
                      aria-label="Previous event in month"
                    >
                      <ChevronLeft size={20} />
                    </button>
                    <button
                      type="button"
                      className="event-modal-nav-btn next"
                      onClick={() => {
                        const next = (selectedEventIdx + 1) % activeMonthEvents.length;
                        setSelectedEvent(activeMonthEvents[next]);
                      }}
                      aria-label="Next event in month"
                    >
                      <ChevronRight size={20} />
                    </button>
                  </>
                )}

                <div className="event-modal-img-overlay">
                  <div className="event-modal-badge-group">
                    <span className="event-modal-cat-pill">
                      {selectedEvent.category || 'Community Service'}
                    </span>
                  </div>
                </div>
              </div>

              {/* Modal Body */}
              <div className="event-modal-body">
                {/* Metadata Grid */}
                <div className="event-modal-meta-grid">
                  <div className="modal-meta-card meta-card-date">
                    <div className="meta-icon-bubble">
                      <Calendar size={18} />
                    </div>
                    <div className="meta-info">
                      <span className="meta-card-label">MONTHLY SCHEDULE</span>
                      <strong className="meta-card-value">
                        {selectedEvent.schedule || `Every ${selectedEvent.month}`}
                      </strong>
                    </div>
                  </div>
                  <div className="modal-meta-card meta-card-venue">
                    <div className="meta-icon-bubble">
                      <MapPin size={18} />
                    </div>
                    <div className="meta-info">
                      <span className="meta-card-label">LOCATION / HUB</span>
                      <strong className="meta-card-value">
                        {selectedEvent.location || 'RCE Chapter Hub'}
                      </strong>
                    </div>
                  </div>
                  <div className="modal-meta-card meta-card-time">
                    <div className="meta-icon-bubble">
                      <Clock size={18} />
                    </div>
                    <div className="meta-info">
                      <span className="meta-card-label">CATEGORY</span>
                      <strong className="meta-card-value">
                        {selectedEvent.category || 'Community Service'}
                      </strong>
                    </div>
                  </div>
                  <div className="modal-meta-card meta-card-reach">
                    <div className="meta-icon-bubble">
                      <Repeat size={18} />
                    </div>
                    <div className="meta-info">
                      <span className="meta-card-label">MONTH</span>
                      <strong className="meta-card-value">
                        {selectedEvent.month}
                      </strong>
                    </div>
                  </div>
                </div>

                {/* Title Section */}
                <div className="event-modal-header-section">
                  <div className="modal-pre-title-tag">
                    <span className="dot-indicator" />
                    <span>RCE MONTHLY CALENDAR • {selectedEvent.month.toUpperCase()}</span>
                  </div>
                  <h2 className="event-modal-title">{selectedEvent.title}</h2>
                  <div className="event-modal-title-divider" />
                </div>

                {/* VIP Guests & Dignitaries Section */}
                {(selectedEvent.chiefGuest || selectedEvent.leader) && (
                  <div className="event-modal-dignitaries-grid">
                    {selectedEvent.chiefGuest && (
                      <div className="luxury-dignitary-card chief-guest">
                        <div className="dignitary-avatar-wrap">
                          <Award size={20} className="text-blue-700" />
                        </div>
                        <div className="dignitary-details">
                          <span className="dignitary-role-badge">
                            VIP GUESTS &amp; DIGNITARIES
                          </span>
                          <strong className="dignitary-full-name">
                            {selectedEvent.chiefGuest}
                          </strong>
                        </div>
                      </div>
                    )}
                    {selectedEvent.leader && (
                      <div className="luxury-dignitary-card conclave-leader">
                        <div className="dignitary-avatar-wrap">
                          <Users size={20} className="text-emerald-700" />
                        </div>
                        <div className="dignitary-details">
                          <span className="dignitary-role-badge">
                            RCE LEADERSHIP &amp; WING
                          </span>
                          <strong className="dignitary-full-name">
                            {selectedEvent.leader}
                          </strong>
                        </div>
                      </div>
                    )}
                  </div>
                )}

                {/* Event Overview */}
                <div className="event-modal-desc-container">
                  <div className="modal-section-headline">
                    <div className="section-icon-pill">
                      <FileText size={16} />
                    </div>
                    <h4>Monthly Initiative Overview</h4>
                  </div>
                  <div className="modal-editorial-body">
                    <p>{selectedEvent.description}</p>
                  </div>
                </div>

                {/* Footer Controls */}
                <div className="event-modal-floating-footer">
                  <button
                    type="button"
                    onClick={() => setSelectedEvent(null)}
                    className="btn-modal-dismiss inline-flex items-center gap-1.5"
                  >
                    <ArrowLeft size={14} />
                    <span>Back to {activeMonth} Events</span>
                  </button>

                  <button
                    type="button"
                    onClick={closeAll}
                    className="btn-modal-dismiss btn-modal-dismiss-icon"
                    aria-label="Close modal"
                    title="Close"
                  >
                    <X size={18} />
                  </button>
                </div>
              </div>
            </div>
          </div>,
          document.body
        )}
    </section>
  );
};
