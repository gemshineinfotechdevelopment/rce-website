import React, { useState, useEffect, useMemo, useRef } from 'react';
import { createPortal } from 'react-dom';
import { Heart, Users, Sparkles, Award, X, ChevronLeft, ChevronRight } from 'lucide-react';
import type { ClubStats, HeroContent } from '../services/api';
import { getSafeImageUrl } from '../services/api';
import defaultHeroBanner from '../assets/Screenshot_27-10-2026_13299_www.instagram.com.jpeg';

interface HeroProps {
  stats: ClubStats;
  content?: HeroContent;
  onOpenJoin: () => void;
  onOpenDonate: () => void;
}

const DEFAULT_VIP_PHOTOS: string[] = [
  'https://res.cloudinary.com/kkbtbhkk/image/upload/v1794548091/dizmvrj7i3tl6cz7dt7a.jpg',
  'https://res.cloudinary.com/kkbtbhkk/image/upload/v1794548030/lcxagzoezemlnfdgkp2t.jpg',
  'https://images.unsplash.com/photo-1524178232363-1fb2b075b655?auto=format&fit=crop&w=900&q=80',
  'https://images.unsplash.com/photo-1540575467063-178a50c2df87?auto=format&fit=crop&w=900&q=80',
  'https://images.unsplash.com/photo-1511578314322-379afb476865?auto=format&fit=crop&w=900&q=80',
];

type LightboxState = { type: 'banner' } | { type: 'vip'; index: number } | null;

export const Hero: React.FC<HeroProps> = ({ content, onOpenJoin, onOpenDonate }) => {
  const [lightbox, setLightbox] = useState<LightboxState>(null);
  const vipTrackRef = useRef<HTMLDivElement | null>(null);

  const tag = content?.tag || 'Right Club for Education';
  const titlePrefix = content?.titlePrefix ?? 'Empowering Youth Through ';
  const titleGradient = content?.titleGradient || 'Education & Service';
  const titleSuffix = content?.titleSuffix ?? '';
  const description = content?.description ||
    'Uniting students, educators, and volunteers to widen access to quality learning, school support, and grassroots community impact.';
  const primaryCta = content?.primaryCta || 'Join As Volunteer';
  const secondaryCta = content?.secondaryCta || 'Support A Cause';

  // Safely resolve banner image URL with robust fallback
  const resolveBannerUrl = (url?: string): string => {
    if (!url || typeof url !== 'string') return defaultHeroBanner;
    const trimmed = url.trim();
    if (!trimmed) return defaultHeroBanner;
    if (trimmed.includes('unsplash.com/photo-1488521787991')) return defaultHeroBanner;
    if (
      trimmed.startsWith('C:') ||
      trimmed.startsWith('c:') ||
      trimmed.startsWith('file:') ||
      trimmed.includes(':\\') ||
      trimmed.includes('Users\\') ||
      trimmed.includes('Users/')
    ) {
      return '/hero-banner.jpeg';
    }
    return trimmed;
  };

  const [bannerSrc, setBannerSrc] = useState<string>(() => resolveBannerUrl(content?.imageUrl));

  useEffect(() => {
    setBannerSrc(resolveBannerUrl(content?.imageUrl));
  }, [content?.imageUrl]);

  const handleImageError = () => {
    if (bannerSrc !== defaultHeroBanner) {
      setBannerSrc(defaultHeroBanner);
    }
  };

  // Resolve VIP Guest slideshow images cleanly
  const vipPhotos = useMemo(() => {
    const raw =
      Array.isArray(content?.vipGuestPhotos) && content.vipGuestPhotos.length > 0
        ? content.vipGuestPhotos
        : DEFAULT_VIP_PHOTOS;
    return raw
      .map((url) => getSafeImageUrl(url, defaultHeroBanner))
      .filter(Boolean);
  }, [content?.vipGuestPhotos]);

  // Repeat slides cleanly so half-track always spans wider than wide viewports
  const baseTrackSlides = useMemo(() => {
    if (vipPhotos.length === 0) return [];
    const items = vipPhotos.map((src, idx) => ({ src, originalIndex: idx }));
    while (items.length < 10) {
      for (let i = 0; i < vipPhotos.length && items.length < 10; i++) {
        items.push({ src: vipPhotos[i], originalIndex: i });
      }
    }
    return items;
  }, [vipPhotos]);

  // Reliable 60fps smooth horizontal side-scroll via requestAnimationFrame
  useEffect(() => {
    const trackEl = vipTrackRef.current;
    if (!trackEl || baseTrackSlides.length === 0) return;

    let rafId = 0;
    let lastTime = performance.now();
    let offset = 0;
    const speedPxPerSec = 48;

    const tick = (now: number) => {
      const dt = Math.min(0.05, Math.max(0, (now - lastTime) / 1000));
      lastTime = now;

      const halfWidth = trackEl.scrollWidth / 2;
      if (halfWidth > 0) {
        offset = (offset + speedPxPerSec * dt) % halfWidth;
        trackEl.style.transform = `translate3d(-${offset.toFixed(2)}px, 0, 0)`;
      }
      rafId = window.requestAnimationFrame(tick);
    };

    rafId = window.requestAnimationFrame(tick);
    return () => window.cancelAnimationFrame(rafId);
  }, [baseTrackSlides.length]);

  const handleStepVipLightbox = (dir: 1 | -1) => {
    if (vipPhotos.length === 0) return;
    setLightbox((prev) => {
      if (!prev || prev.type !== 'vip') return prev;
      const nextIndex = (prev.index + dir + vipPhotos.length) % vipPhotos.length;
      return { type: 'vip', index: nextIndex };
    });
  };

  // Prevent background scrolling when lightbox is open & listen for ESC / arrow keys
  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if (!lightbox) return;
      if (e.key === 'Escape') {
        setLightbox(null);
      } else if (lightbox.type === 'vip' && e.key === 'ArrowRight') {
        handleStepVipLightbox(1);
      } else if (lightbox.type === 'vip' && e.key === 'ArrowLeft') {
        handleStepVipLightbox(-1);
      }
    };
    if (lightbox) {
      document.body.style.overflow = 'hidden';
      window.addEventListener('keydown', handleKeyDown);
    } else {
      document.body.style.overflow = '';
    }
    return () => {
      document.body.style.overflow = '';
      window.removeEventListener('keydown', handleKeyDown);
    };
  }, [lightbox, vipPhotos.length]);

  const lightboxImageSrc =
    lightbox?.type === 'vip'
      ? vipPhotos[lightbox.index] || defaultHeroBanner
      : bannerSrc;

  return (
    <section id="hero" className="hero-section">
      {/* Background ambient lighting orbs */}
      <div className="bg-glow-orb bg-glow-gold hero-orb-1"></div>
      <div className="bg-glow-orb bg-glow-brown hero-orb-2"></div>

      <div className="container hero-container">
        {/* Continuous Side-Scrolling VIP Guests Showcase with Balanced Spacing */}
        {baseTrackSlides.length > 0 && (
          <div
            className="hero-vip-strip"
            aria-label="VIP Guests Photo Slideshow"
            style={{
              display: 'flex',
              flexDirection: 'column',
              gap: '10px',
              width: '100%',
              marginTop: '10px',
              marginBottom: '22px',
              overflow: 'visible',
              boxSizing: 'border-box',
            }}
          >
            <div style={{ display: 'flex', alignItems: 'center', gap: '12px' }}>
              <div
                className="hero-vip-badge-pill"
                style={{
                  flexShrink: 0,
                  display: 'inline-flex',
                  alignItems: 'center',
                  gap: '6px',
                  padding: '5px 12px',
                  borderRadius: '9999px',
                  background: 'linear-gradient(135deg, #eff6ff 0%, #dbeafe 100%)',
                  border: '1px solid #bfdbfe',
                  fontSize: '0.72rem',
                  fontWeight: 800,
                  letterSpacing: '0.04em',
                  textTransform: 'uppercase',
                  color: '#1e3a8a',
                  whiteSpace: 'nowrap',
                }}
              >
                <Award size={14} className="text-blue-600 flex-shrink-0" />
                <span>VIP Guests &amp; Dignitaries</span>
              </div>
              <div
                aria-hidden="true"
                style={{
                  flex: 1,
                  height: '1px',
                  background: 'linear-gradient(90deg, rgba(191, 219, 254, 0.9), rgba(191, 219, 254, 0.1))',
                }}
              />
            </div>

            <div
              className="hero-vip-marquee-viewport"
              style={{
                position: 'relative',
                width: '100%',
                overflow: 'hidden',
                padding: '8px 4px 24px',
              }}
            >
              <div
                ref={vipTrackRef}
                className="hero-vip-marquee-track"
                style={{
                  display: 'flex',
                  flexDirection: 'row',
                  flexWrap: 'nowrap',
                  alignItems: 'center',
                  gap: '22px',
                  width: 'max-content',
                  willChange: 'transform',
                }}
              >
                {[...baseTrackSlides, ...baseTrackSlides].map((slide, idx) => (
                  <button
                    key={`${slide.src}-${idx}`}
                    type="button"
                    className="hero-vip-card"
                    onClick={() => setLightbox({ type: 'vip', index: slide.originalIndex })}
                    title="Click to view full photo"
                    aria-label={`View VIP guest photo ${slide.originalIndex + 1}`}
                    style={{
                      flex: '0 0 auto',
                      width: 'clamp(235px, 26vw, 355px)',
                      height: 'clamp(165px, 18vw, 232px)',
                      padding: 0,
                      background: '#0f172a',
                      border: '3px solid #ffffff',
                      borderRadius: '20px',
                      boxShadow: '0 14px 28px -6px rgba(15, 41, 74, 0.16), 0 0 0 1px rgba(191, 219, 254, 0.85)',
                      overflow: 'hidden',
                      boxSizing: 'border-box',
                      display: 'block',
                      cursor: 'pointer',
                    }}
                  >
                    <img
                      src={slide.src}
                      alt={`RCE VIP Guest ${slide.originalIndex + 1}`}
                      className="hero-vip-card-img"
                      loading={idx < 5 ? 'eager' : 'lazy'}
                      decoding="async"
                      style={{
                        width: '100%',
                        height: '100%',
                        maxWidth: '100%',
                        objectFit: 'cover',
                        objectPosition: 'center 20%',
                        display: 'block',
                      }}
                      onError={(e) => {
                        (e.currentTarget as HTMLImageElement).src = defaultHeroBanner;
                      }}
                    />
                  </button>
                ))}
              </div>
            </div>
          </div>
        )}

        <div className="hero-grid">
          {/* Left Text Column */}
          <div className="hero-content">
            <div className="section-tag gold">
              <Sparkles size={14} color="#2563eb" />
              <span>{tag}</span>
            </div>

            <h1 className="hero-heading">
              {titlePrefix}<span className="text-gradient">{titleGradient}</span>{titleSuffix}
            </h1>

            <p className="hero-description">
              {description}
            </p>

            {/* Action Buttons */}
            <div className="hero-cta-group">
              <button
                type="button"
                onClick={onOpenJoin}
                className="btn-secondary btn-hero"
                id="hero-join-btn"
              >
                <Users size={18} />
                <span>{primaryCta}</span>
              </button>

              <button
                type="button"
                onClick={onOpenDonate}
                className="btn-primary btn-hero"
                id="hero-donate-btn"
              >
                <Heart size={18} fill="currentColor" />
                <span>{secondaryCta}</span>
              </button>
            </div>
          </div>

          {/* Right Visual Composition - Clean Framed Banner Showcase */}
          <div className="hero-visual">
            <div className="hero-visual-glow" aria-hidden="true"></div>

            <div
              className="hero-showcase-frame hero-clickable-card"
              onClick={() => setLightbox({ type: 'banner' })}
              role="button"
              tabIndex={0}
              onKeyDown={(e) => {
                if (e.key === 'Enter' || e.key === ' ') {
                  e.preventDefault();
                  setLightbox({ type: 'banner' });
                }
              }}
              title="Click to view full photo"
              aria-label="View full banner photo"
            >
              <div className="hero-card-main">
                <img
                  src={bannerSrc}
                  alt="Right Club for Education Banner"
                  className="hero-main-img"
                  loading="eager"
                  decoding="async"
                  fetchPriority="high"
                  onError={handleImageError}
                />
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Full-view Lightbox Modal for Hero Banner & VIP Guest Photos */}
      {lightbox && typeof document !== 'undefined' && createPortal(
        <div
          className="hero-banner-lightbox-overlay"
          onClick={() => setLightbox(null)}
          role="dialog"
          aria-modal="true"
          aria-label="Full size photo preview"
        >
          <div
            className="hero-banner-lightbox-card"
            onClick={(e) => e.stopPropagation()}
          >
            <button
              type="button"
              className="hero-lightbox-close-btn"
              onClick={() => setLightbox(null)}
              aria-label="Close full view"
            >
              <X size={22} />
            </button>

            {lightbox.type === 'vip' && vipPhotos.length > 1 && (
              <>
                <button
                  type="button"
                  className="hero-lightbox-nav-btn prev"
                  onClick={() => handleStepVipLightbox(-1)}
                  aria-label="Previous VIP guest photo"
                >
                  <ChevronLeft size={24} />
                </button>
                <button
                  type="button"
                  className="hero-lightbox-nav-btn next"
                  onClick={() => handleStepVipLightbox(1)}
                  aria-label="Next VIP guest photo"
                >
                  <ChevronRight size={24} />
                </button>
                <div className="hero-lightbox-counter">
                  {lightbox.index + 1} / {vipPhotos.length}
                </div>
              </>
            )}

            <img
              src={lightboxImageSrc}
              alt={lightbox.type === 'vip' ? `RCE VIP Guest Photo ${lightbox.index + 1}` : 'RCE Official Banner Full View'}
              className="hero-banner-full-img"
              onError={(e) => {
                (e.currentTarget as HTMLImageElement).src = defaultHeroBanner;
              }}
            />
          </div>
        </div>,
        document.body
      )}
    </section>
  );
};

export default Hero;

