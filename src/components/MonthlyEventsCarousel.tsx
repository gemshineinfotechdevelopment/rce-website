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
} from 'lucide-react';
import type { MonthlyEventItem } from '../services/api';
import { getSafeImageUrl } from '../services/api';

interface MonthlyEventsCarouselProps {
  items: MonthlyEventItem[];
}

const MONTH_ORDER: Record<string, number> = {
  january: 1,
  february: 2,
  march: 3,
  april: 4,
  may: 5,
  june: 6,
  july: 7,
  august: 8,
  september: 9,
  october: 10,
  november: 11,
  december: 12,
};

export const MonthlyEventsCarousel: React.FC<MonthlyEventsCarouselProps> = ({ items }) => {
  const [selectedIndex, setSelectedIndex] = useState<number | null>(null);
  const [isPaused, setIsPaused] = useState(false);
  const trackRef = useRef<HTMLDivElement | null>(null);

  const sortedItems = useMemo(() => {
    return [...(items || [])].sort((a, b) => {
      const ma = MONTH_ORDER[(a.month || '').toLowerCase().trim()] || 99;
      const mb = MONTH_ORDER[(b.month || '').toLowerCase().trim()] || 99;
      return ma - mb;
    });
  }, [items]);

  const total = sortedItems.length;

  // Repeat slides cleanly so half-track always fills wide viewports seamlessly (just like VIP Guests marquee)
  const baseSlides = useMemo(() => {
    if (sortedItems.length === 0) return [];
    const list = sortedItems.map((item, idx) => ({ item, originalIndex: idx }));
    while (list.length < 10) {
      for (let i = 0; i < sortedItems.length && list.length < 10; i++) {
        list.push({ item: sortedItems[i], originalIndex: i });
      }
    }
    return list;
  }, [sortedItems]);

  // Smooth continuous 60fps horizontal side-scroll via requestAnimationFrame (pauses on hover or modal open)
  useEffect(() => {
    const trackEl = trackRef.current;
    if (!trackEl || baseSlides.length === 0) return;

    let rafId = 0;
    let lastTime = performance.now();
    let offset = 0;
    const speedPxPerSec = 42;

    const tick = (now: number) => {
      const dt = Math.min(0.05, Math.max(0, (now - lastTime) / 1000));
      lastTime = now;

      if (!isPaused && selectedIndex === null) {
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
  }, [baseSlides.length, isPaused, selectedIndex]);

  // Keyboard navigation & scroll lock when detail modal is open
  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if (selectedIndex === null || total === 0) return;
      if (e.key === 'Escape') {
        setSelectedIndex(null);
      } else if (e.key === 'ArrowRight') {
        setSelectedIndex((prev) => (prev === null ? null : (prev + 1) % total));
      } else if (e.key === 'ArrowLeft') {
        setSelectedIndex((prev) => (prev === null ? null : (prev - 1 + total) % total));
      }
    };

    if (selectedIndex !== null) {
      document.body.style.overflow = 'hidden';
      window.addEventListener('keydown', handleKeyDown);
    } else {
      document.body.style.overflow = '';
    }
    return () => {
      document.body.style.overflow = '';
      window.removeEventListener('keydown', handleKeyDown);
    };
  }, [selectedIndex, total]);

  if (total === 0) return null;

  const selectedEvent = selectedIndex !== null ? sortedItems[selectedIndex] : null;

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
            Constant Monthly Drives • Click any card to inspect
          </span>
        </div>

        {/* Continuous Horizontal Side-Scrolling Calendar Strip */}
        <div
          className="monthly-marquee-viewport"
          onMouseEnter={() => setIsPaused(true)}
          onMouseLeave={() => setIsPaused(false)}
        >
          <div ref={trackRef} className="monthly-marquee-track">
            {[...baseSlides, ...baseSlides].map((slide, idx) => {
              const { item, originalIndex } = slide;
              return (
                <button
                  key={`${item.id}-${idx}`}
                  type="button"
                  className="monthly-marquee-card"
                  onClick={() => setSelectedIndex(originalIndex)}
                  title={`Click to view ${item.month}: ${item.title}`}
                  aria-label={`View ${item.month} event: ${item.title}`}
                >
                  <img
                    src={getSafeImageUrl(item.image)}
                    alt={`${item.month} - ${item.title}`}
                    className="monthly-marquee-img"
                    loading="lazy"
                    decoding="async"
                  />
                  <div className="monthly-marquee-overlay" />

                  <div className="monthly-marquee-top">
                    <span className="monthly-month-badge">
                      <Calendar size={12} />
                      <span>{item.month}</span>
                    </span>
                  </div>

                  <div className="monthly-marquee-caption">
                    <span className="monthly-marquee-cat">{item.category || 'Constant Event'}</span>
                    <h3 className="monthly-marquee-title">{item.title}</h3>
                    <span className="monthly-marquee-sub">
                      {item.chiefGuest ? `VIP: ${item.chiefGuest}` : item.schedule}
                    </span>
                  </div>
                </button>
              );
            })}
          </div>
        </div>

        {/* Clickable Month Quick-Open Strip */}
        <div className="monthly-jump-bar mt-2">
          {sortedItems.map((item, idx) => (
            <button
              key={`jump-${item.id}`}
              type="button"
              onClick={() => setSelectedIndex(idx)}
              className={`monthly-jump-pill ${selectedIndex === idx ? 'active' : ''}`}
            >
              <Calendar size={12} />
              <span>{item.month}</span>
            </button>
          ))}
        </div>
      </div>

      {/* Click-to-View Full Event & VIP Guests / Dignitaries Modal */}
      {selectedEvent &&
        createPortal(
          <div
            className="modal-overlay"
            onClick={() => setSelectedIndex(null)}
            role="dialog"
            aria-modal="true"
            aria-label={`${selectedEvent.month} Monthly Event Details`}
          >
            <div
              className="modal-content event-details-modal"
              onClick={(e) => e.stopPropagation()}
            >
              {/* Banner Photo with Prev/Next */}
              <div className="event-modal-banner">
                <img
                  src={getSafeImageUrl(selectedEvent.image)}
                  alt={selectedEvent.title}
                  className="event-modal-img"
                />
                <div className="event-modal-overlay-gradient" />

                <span className="event-modal-status-badge ongoing">
                  <Repeat size={13} />
                  <span>{selectedEvent.month} • {selectedEvent.status || 'Constant Monthly'}</span>
                </span>

                <button
                  type="button"
                  onClick={() => setSelectedIndex(null)}
                  className="event-modal-close-floating"
                  aria-label="Close monthly event modal"
                >
                  <X size={20} />
                </button>

                {total > 1 && (
                  <>
                    <button
                      type="button"
                      className="event-modal-nav-btn prev"
                      onClick={() =>
                        setSelectedIndex((prev) =>
                          prev === null ? null : (prev - 1 + total) % total
                        )
                      }
                      aria-label="Previous monthly event"
                    >
                      <ChevronLeft size={20} />
                    </button>
                    <button
                      type="button"
                      className="event-modal-nav-btn next"
                      onClick={() =>
                        setSelectedIndex((prev) =>
                          prev === null ? null : (prev + 1) % total
                        )
                      }
                      aria-label="Next monthly event"
                    >
                      <ChevronRight size={20} />
                    </button>
                  </>
                )}
              </div>

              {/* Modal Body */}
              <div className="event-modal-body">
                <div className="event-modal-header-section">
                  <div className="modal-pre-title-tag">
                    <span className="dot-indicator" />
                    <span>RCE CONSTANT MONTHLY CALENDAR • {selectedEvent.month.toUpperCase()}</span>
                  </div>
                  <h2 className="event-modal-title">{selectedEvent.title}</h2>
                </div>

                {/* Metadata Grid */}
                <div className="event-modal-meta-grid">
                  <div className="modal-meta-card">
                    <div className="meta-icon-bubble">
                      <Calendar size={18} />
                    </div>
                    <div className="meta-card-content">
                      <span className="meta-card-label">MONTHLY SCHEDULE</span>
                      <span className="meta-card-value">
                        {selectedEvent.schedule || `Every ${selectedEvent.month}`}
                      </span>
                    </div>
                  </div>
                  <div className="modal-meta-card">
                    <div className="meta-icon-bubble">
                      <MapPin size={18} />
                    </div>
                    <div className="meta-card-content">
                      <span className="meta-card-label">LOCATION / HUB</span>
                      <span className="meta-card-value">
                        {selectedEvent.location || 'RCE Chapter Hub'}
                      </span>
                    </div>
                  </div>
                  <div className="modal-meta-card">
                    <div className="meta-icon-bubble">
                      <Clock size={18} />
                    </div>
                    <div className="meta-card-content">
                      <span className="meta-card-label">CATEGORY</span>
                      <span className="meta-card-value">
                        {selectedEvent.category || 'Community Service'}
                      </span>
                    </div>
                  </div>
                  <div className="modal-meta-card">
                    <div className="meta-icon-bubble">
                      <Repeat size={18} />
                    </div>
                    <div className="meta-card-content">
                      <span className="meta-card-label">FREQUENCY</span>
                      <span className="meta-card-value">
                        {selectedEvent.status || 'Constant Monthly'}
                      </span>
                    </div>
                  </div>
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
                <div className="event-modal-overview-box">
                  <h4 className="modal-overview-heading">Monthly Initiative Overview</h4>
                  <p className="modal-overview-desc">{selectedEvent.description}</p>
                </div>

                {/* Footer Controls */}
                <div className="event-modal-floating-footer">
                  <button
                    type="button"
                    onClick={() => setSelectedIndex(null)}
                    className="btn-modal-dismiss btn-modal-dismiss-icon"
                    aria-label="Close modal"
                    title="Close"
                  >
                    <X size={18} />
                  </button>
                  {total > 1 && (
                    <div className="flex items-center gap-2 ml-auto">
                      <button
                        type="button"
                        onClick={() =>
                          setSelectedIndex((prev) =>
                            prev === null ? null : (prev - 1 + total) % total
                          )
                        }
                        className="btn-outline text-xs px-3 py-2"
                      >
                        <ChevronLeft size={14} /> Prev Month
                      </button>
                      <button
                        type="button"
                        onClick={() =>
                          setSelectedIndex((prev) =>
                            prev === null ? null : (prev + 1) % total
                          )
                        }
                        className="btn-primary text-xs px-3.5 py-2"
                      >
                        Next Month <ChevronRight size={14} />
                      </button>
                    </div>
                  )}
                </div>
              </div>
            </div>
          </div>,
          document.body
        )}
    </section>
  );
};
