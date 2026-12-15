import React, { useState, useEffect } from 'react';
import { createPortal } from 'react-dom';
import { Camera, MapPin, X, ZoomIn } from 'lucide-react';
import type { GalleryItem } from '../services/api';
import { getSafeImageUrl } from '../services/api';

interface GallerySectionProps {
  items?: GalleryItem[];
}

export const GallerySection: React.FC<GallerySectionProps> = ({ items = [] }) => {
  const [activeTab, setActiveTab] = useState('All');
  const [lightboxImg, setLightboxImg] = useState<GalleryItem | null>(null);

  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape' && lightboxImg) {
        setLightboxImg(null);
      }
    };
    if (lightboxImg) {
      document.body.style.overflow = 'hidden';
      window.addEventListener('keydown', handleKeyDown);
    } else {
      document.body.style.overflow = '';
    }
    return () => {
      document.body.style.overflow = '';
      window.removeEventListener('keydown', handleKeyDown);
    };
  }, [lightboxImg]);

  // Extract unique categories directly from backend items
  const uniqueCats = Array.from(new Set(items.map((i) => i.category))).filter(Boolean);
  const categories = ['All', ...uniqueCats];

  const filtered =
    activeTab === 'All'
      ? items
      : items.filter((item) => item.category === activeTab);

  return (
    <section id="gallery" className="gallery-section">
      <div className="container">
        <div className="gallery-header text-center">
          <span className="section-tag gold">
            <Camera size={14} color="#1d4ed8" />
            Impact Gallery
          </span>
          <h2 className="section-title">
            Moments That <span className="text-gradient">Define Our Journey</span>
          </h2>
          <p className="section-subtitle">
            Highlights from our school drives, student events, and community initiatives.
          </p>

          {categories.length > 1 && (
            <div className="category-filter-bar">
              {categories.map((cat) => (
                <button
                  key={cat}
                  type="button"
                  onClick={() => setActiveTab(cat)}
                  className={`filter-pill ${activeTab === cat ? 'active' : ''}`}
                >
                  {cat}
                </button>
              ))}
            </div>
          )}
        </div>

        {items.length === 0 ? (
          <div className="text-center py-12 text-slate-500">
            <p>No photos added yet. Use the Admin Portal to upload gallery photos.</p>
          </div>
        ) : (
          <div className="gallery-grid">
            {filtered.map((item) => (
              <div
                key={item.id}
                className="gallery-item card-hover"
                onClick={() => setLightboxImg(item)}
                role="button"
                tabIndex={0}
                aria-label={`View photo ${item.title}`}
              >
                <img
                  src={getSafeImageUrl(item.image, '/hero-banner.jpeg')}
                  alt={item.title}
                  className="gallery-img"
                  referrerPolicy="no-referrer"
                />
                <div className="gallery-overlay">
                  <span className="gallery-zoom-icon">
                    <ZoomIn size={20} />
                  </span>
                  <div className="gallery-item-meta">
                    <span className="gallery-item-cat">{item.category}</span>
                    <h4 className="gallery-item-title">{item.title}</h4>
                    <span className="gallery-item-loc">{item.location} &bull; {item.year}</span>
                  </div>
                </div>
              </div>
            ))}
          </div>
        )}

        {/* Gallery Lightbox Modal (Portal for proper viewport centering) */}
        {lightboxImg &&
          typeof document !== 'undefined' &&
          createPortal(
            <div
              className="modal-overlay gallery-dossier-overlay"
              onClick={() => setLightboxImg(null)}
              role="dialog"
              aria-modal="true"
              aria-label={lightboxImg.title}
            >
              <div
                className="lightbox-box gallery-dossier-box"
                onClick={(e) => e.stopPropagation()}
              >
                <div className="lightbox-media">
                  <button
                    type="button"
                    className="lightbox-close"
                    onClick={() => setLightboxImg(null)}
                    aria-label="Close photo view"
                  >
                    <X size={20} />
                  </button>
                  <img
                    src={getSafeImageUrl(lightboxImg.image, '/hero-banner.jpeg')}
                    alt={lightboxImg.title}
                    className="lightbox-img"
                  />
                </div>
                <div className="lightbox-caption">
                  {lightboxImg.category && (
                    <span className="section-tag gold">{lightboxImg.category}</span>
                  )}
                  <h3>{lightboxImg.title}</h3>
                  {(lightboxImg.location || lightboxImg.year) && (
                    <p className="lightbox-meta-row">
                      <MapPin size={14} className="text-blue-600 flex-shrink-0" />
                      <span>
                        {[lightboxImg.location, lightboxImg.year].filter(Boolean).join(' • ')}
                      </span>
                    </p>
                  )}
                </div>
              </div>
            </div>,
            document.body
          )}
      </div>
    </section>
  );
};
